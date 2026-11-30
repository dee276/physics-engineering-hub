export class Vector3 {
  constructor(
    public readonly x: number,
    public readonly y: number,
    public readonly z: number,
  ) {}

  add(v: Vector3): Vector3 {
    return new Vector3(this.x + v.x, this.y + v.y, this.z + v.z);
  }

  subtract(v: Vector3): Vector3 {
    return new Vector3(this.x - v.x, this.y - v.y, this.z - v.z);
  }

  scale(k: number): Vector3 {
    return new Vector3(this.x * k, this.y * k, this.z * k);
  }

  magnitude(): number {
    return Math.hypot(this.x, this.y, this.z);
  }

  normalize(): Vector3 {
    const magnitude = this.magnitude();

    if (magnitude === 0) {
      throw new Error('Cannot normalize a zero vector');
    }

    return this.scale(1 / magnitude);
  }

  dot(v: Vector3): number {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }

  cross(v: Vector3): Vector3 {
    return new Vector3(
      this.y * v.z - this.z * v.y,
      this.z * v.x - this.x * v.z,
      this.x * v.y - this.y * v.x,
    );
  }

  static between(a: Vector3, b: Vector3): Vector3 {
    return b.subtract(a);
  }
}
