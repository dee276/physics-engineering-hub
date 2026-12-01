import { Vector3 } from './vector3';

describe('Vector3', () => {
  it('supports immutable vector arithmetic', () => {
    const original = new Vector3(1, 2, 3);

    expect(original.add(new Vector3(2, -1, 4))).toEqual(new Vector3(3, 1, 7));
    expect(original.subtract(new Vector3(2, -1, 4))).toEqual(new Vector3(-1, 3, -1));
    expect(original.scale(2)).toEqual(new Vector3(2, 4, 6));
    expect(original).toEqual(new Vector3(1, 2, 3));
  });

  it('calculates magnitude, dot product, and cross product', () => {
    const x = new Vector3(1, 0, 0);
    const y = new Vector3(0, 1, 0);

    expect(new Vector3(3, 4, 12).magnitude()).toBe(13);
    expect(x.dot(y)).toBe(0);
    expect(x.cross(y)).toEqual(new Vector3(0, 0, 1));
  });

  it('rejects normalization of a zero vector', () => {
    expect(() => new Vector3(0, 0, 0).normalize()).toThrowError('Cannot normalize a zero vector');
  });
});
