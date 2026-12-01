import { Vector3 } from '../math/vector3';
import { constantAcceleration, equilibrium2D, newtonsSecondLaw, resultant } from './calculations';

describe('problem-solving calculations', () => {
  const forces = [
    { label: 'T', point: new Vector3(0, 0, 0), force: new Vector3(5, 0, 0) },
    { label: 'R', point: new Vector3(0, 0, 0), force: new Vector3(-5, 0, 0) },
  ];

  it('calculates resultants and 2D equilibrium', () => {
    expect(resultant(forces)).toEqual(new Vector3(0, 0, 0));
    expect(equilibrium2D(forces)).toBeTrue();
  });

  it('calculates constant acceleration and Newton force', () => {
    expect(constantAcceleration(2, 3, 4)).toEqual({ finalVelocity: 14, displacement: 32 });
    expect(newtonsSecondLaw(2, new Vector3(1, -2, 0))).toEqual(new Vector3(2, -4, 0));
  });

  it('rejects invalid dynamics inputs', () => {
    expect(() => constantAcceleration(0, 1, -1)).toThrow();
    expect(() => newtonsSecondLaw(0, new Vector3(1, 0, 0))).toThrow();
  });
});
