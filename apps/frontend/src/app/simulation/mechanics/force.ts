import { Vector3 } from '../math/vector3';

export class Force {
  constructor(
    public readonly applicationPoint: Vector3,
    public readonly components: Vector3,
  ) {}

  static fromPoints(a: Vector3, b: Vector3, magnitude: number): Force {
    if (!Number.isFinite(magnitude) || magnitude < 0) {
      throw new Error('Invalid force magnitude');
    }

    const direction = Vector3.between(a, b).normalize();

    return new Force(a, direction.scale(magnitude));
  }

  magnitude(): number {
    return this.components.magnitude();
  }

  momentAbout(point: Vector3): Vector3 {
    const r = Vector3.between(point, this.applicationPoint);

    return r.cross(this.components);
  }
}
