import { Force } from './force';
import { Vector3 } from '../math/vector3';

describe('Force', () => {
  it('creates a force in the direction from A to B', () => {
    const force = Force.fromPoints(new Vector3(1, 2, 3), new Vector3(3, 2, 3), 10);

    expect(force.applicationPoint).toEqual(new Vector3(1, 2, 3));
    expect(force.components).toEqual(new Vector3(10, 0, 0));
    expect(force.magnitude()).toBe(10);
  });

  it('calculates the moment about an arbitrary point', () => {
    const force = new Force(new Vector3(2, 0, 0), new Vector3(0, 5, 0));

    expect(force.momentAbout(new Vector3(0, 0, 0))).toEqual(new Vector3(0, 0, 10));
  });

  it('rejects invalid magnitudes and coincident points', () => {
    expect(() => Force.fromPoints(new Vector3(0, 0, 0), new Vector3(1, 0, 0), -1)).toThrow();
    expect(() => Force.fromPoints(new Vector3(0, 0, 0), new Vector3(0, 0, 0), 1)).toThrow();
  });
});
