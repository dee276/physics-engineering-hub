import { Vector3 } from '../../math/vector3';
import { Equilibrium3DInput, solveEquilibrium3D } from './equilibrium-3d';

const nominal = (counterweight: number): Equilibrium3DInput => ({
  a: new Vector3(0.8, 0.05, 0.24),
  dPoint: new Vector3(0, 0, 1),
  ob: 0.8,
  ba: 0.6,
  oc: 0.5,
  loadMass: 0.5,
  ruleMass: 0.125,
  counterweight,
  gravity: 9.81,
  ruleCenterDistance: 0.4,
});

// Independent reference values generated from a separate sphere-intersection and
// scalar moment-root calculation. They are intentionally not read from the solver.
const referenceBranches = new Map([
  [0.5, { b: [0.4326567377, -0.2022031392, 0.6418115282], d: 0.5969731514, tba: 5.2072290459 }],
  [0.7, { b: [0.4208132594, -0.13393296, 0.6670668355], d: 0.5530518322, tba: 7.2459753499 }],
  [0.9, { b: [0.4156558466, -0.0971734596, 0.6765999822], d: 0.5355371467, tba: 9.3122395431 }],
]);

describe('3D static equilibrium solver', () => {
  it('solves the independently specified nominal geometries', () => {
    for (const counterweight of [0.5, 0.7, 0.9]) {
      const result = solveEquilibrium3D(nominal(counterweight));
      const reference = referenceBranches.get(counterweight);
      const branch = result.nominal;

      expect(result.status).toBe('solved');
      expect(branch).not.toBeNull();
      if (!branch || !reference) throw new Error('Expected independent nominal reference branch.');
      expect(result.branches.length).toBeGreaterThan(0);
      expect(branch.b.y).toBeLessThan(0);
      expect(branch.d).toBeGreaterThan(0);
      expect(branch.tba).toBeGreaterThan(0);
      expect(branch.b.x).toBeCloseTo(reference.b[0], 6);
      expect(branch.b.y).toBeCloseTo(reference.b[1], 6);
      expect(branch.b.z).toBeCloseTo(reference.b[2], 6);
      expect(branch.d).toBeCloseTo(reference.d, 6);
      expect(branch.tba).toBeCloseTo(reference.tba, 6);
      expect(branch.b.magnitude()).toBeCloseTo(nominal(counterweight).ob, 10);
      expect(branch.b.subtract(nominal(counterweight).a).magnitude()).toBeCloseTo(
        nominal(counterweight).ba,
        10,
      );
      expect(branch.d).toBeCloseTo(
        branch.b.subtract(nominal(counterweight).dPoint).magnitude(),
        10,
      );
      const forceBalance = branch.forces.fba
        .add(branch.forces.fbd)
        .add(branch.forces.fc)
        .add(branch.forces.fg)
        .add(branch.reaction);
      expect(forceBalance.x).toBeCloseTo(0, 9);
      expect(forceBalance.y).toBeCloseTo(0, 9);
      expect(forceBalance.z).toBeCloseTo(0, 9);
      expect(branch.moment.x).toBeCloseTo(0, 9);
      expect(branch.moment.y).toBeCloseTo(0, 9);
      expect(branch.moment.z).toBeCloseTo(0, 9);
      expect(branch.reaction.magnitude()).toBeGreaterThan(0);
    }
  });

  it('reports all admissible branches instead of silently selecting a root', () => {
    const result = solveEquilibrium3D(nominal(0.7));
    const positions = result.branches
      .map((branch) => [branch.b.x, branch.b.y, branch.b.z].join(','))
      .join('|');

    expect(result.message).toContain('branch');
    expect(new Set(positions.split('|')).size).toBe(result.branches.length);
  });

  it('distinguishes invalid input from a valid no-solution case', () => {
    const invalid = solveEquilibrium3D({ ...nominal(0.5), ob: 0 });
    expect(invalid.status).toBe('invalid-input');

    const noSolution = solveEquilibrium3D({ ...nominal(0.5), a: new Vector3(0.1, 0, 0) });
    expect(noSolution.status).toBe('no-solution');
    expect(solveEquilibrium3D({ ...nominal(0.5), oc: 0.81 }).status).toBe('invalid-input');
  });

  it('does not label a finite sampled-search miss as a proven no-solution', () => {
    const result = solveEquilibrium3D({ ...nominal(0.5), counterweight: 5 });

    expect(result.status).toBe('sampled-search-failure');
    expect(result.message).toContain('not a proof of no solution');
  });

  it('classifies tangent sphere geometry as degenerate', () => {
    const tangent = solveEquilibrium3D({ ...nominal(0.5), a: new Vector3(1.4, 0, 0) });

    expect(tangent.status).toBe('numerical-failure');
    expect(tangent.message).toContain('tangent');
  });
});
