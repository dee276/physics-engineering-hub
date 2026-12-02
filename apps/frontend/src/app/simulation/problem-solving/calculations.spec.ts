import { Vector3 } from '../math/vector3';
import {
  constantAcceleration,
  equilibrium2D,
  momentResultant,
  newtonsSecondLaw,
  resultant,
} from './calculations';

describe('problem-solving calculations', () => {
  const forces = [
    { label: 'T', point: new Vector3(0, 0, 0), force: new Vector3(5, 0, 0) },
    { label: 'R', point: new Vector3(0, 0, 0), force: new Vector3(-5, 0, 0) },
  ];

  it('calculates resultants and 2D equilibrium', () => {
    expect(resultant(forces)).toEqual(new Vector3(0, 0, 0));
    expect(equilibrium2D(forces)).toBeTrue();
  });

  it('does not treat a single nonzero force as equilibrium', () => {
    const force = [
      { label: 'Applied force', point: new Vector3(0, 0, 0), force: new Vector3(10, 0, 0) },
    ];

    expect(resultant(force)).toEqual(new Vector3(10, 0, 0));
    expect(momentResultant(force, new Vector3(0, 0, 0))).toEqual(new Vector3(0, 0, 0));
    expect(equilibrium2D(force)).toBeFalse();
  });

  it('detects a pure moment even when the net force is zero', () => {
    const couple = [
      { label: 'Upper force', point: new Vector3(0, 1, 0), force: new Vector3(10, 0, 0) },
      { label: 'Lower force', point: new Vector3(0, -1, 0), force: new Vector3(-10, 0, 0) },
    ];

    expect(resultant(couple)).toEqual(new Vector3(0, 0, 0));
    expect(momentResultant(couple, new Vector3(0, 0, 0))).toEqual(new Vector3(0, 0, -20));
    expect(equilibrium2D(couple)).toBeFalse();
  });

  it('accepts a balanced force system with zero resultant and moment', () => {
    const balanced = [
      { label: 'Right force', point: new Vector3(0, 0, 0), force: new Vector3(10, 0, 0) },
      { label: 'Left force', point: new Vector3(0, 0, 0), force: new Vector3(-10, 0, 0) },
    ];

    expect(equilibrium2D(balanced)).toBeTrue();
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
