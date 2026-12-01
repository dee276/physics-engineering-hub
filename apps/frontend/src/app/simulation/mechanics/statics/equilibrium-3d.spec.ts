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

describe('3D static equilibrium solver', () => {
  it('solves the independently specified nominal geometries', () => {
    for (const counterweight of [0.5, 0.7, 0.9]) {
      const result = solveEquilibrium3D(nominal(counterweight));

      expect(result.status).toBe('solved');
      expect(result.branches.length).toBeGreaterThan(0);
      expect(result.nominal?.b.y).toBeLessThan(0);
      expect(result.nominal?.d).toBeGreaterThan(0);
      expect(result.nominal?.tba).toBeGreaterThan(0);
      expect(result.nominal?.moment.magnitude()).toBeLessThan(1e-6);
      expect(result.nominal?.reaction.magnitude()).toBeGreaterThan(0);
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

  it('classifies tangent sphere geometry as degenerate', () => {
    const tangent = solveEquilibrium3D({ ...nominal(0.5), a: new Vector3(1.4, 0, 0) });

    expect(tangent.status).toBe('numerical-failure');
    expect(tangent.message).toContain('tangent');
  });
});
