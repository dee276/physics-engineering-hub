import { Force } from '../mechanics/force';
import { Vector3 } from '../math/vector3';

export interface ForceInput {
  point: Vector3;
  force: Vector3;
  label: string;
}

export function resultant(forces: readonly ForceInput[]): Vector3 {
  return forces.reduce((sum, item) => sum.add(item.force), new Vector3(0, 0, 0));
}

export function momentResultant(forces: readonly ForceInput[], about: Vector3): Vector3 {
  return forces.reduce(
    (sum, item) => sum.add(new Force(item.point, item.force).momentAbout(about)),
    new Vector3(0, 0, 0),
  );
}

export function equilibrium2D(
  forces: readonly ForceInput[],
  tolerance = 1e-6,
  about = new Vector3(0, 0, 0),
): boolean {
  const r = resultant(forces);
  const moment = momentResultant(forces, about);
  return Math.hypot(r.x, r.y) <= tolerance && Math.abs(moment.z) <= tolerance;
}

export interface ConstantAccelerationResult {
  finalVelocity: number;
  displacement: number;
}

export function constantAcceleration(
  initialVelocity: number,
  acceleration: number,
  time: number,
): ConstantAccelerationResult {
  if (![initialVelocity, acceleration, time].every(Number.isFinite) || time < 0) {
    throw new Error(
      'Initial velocity, acceleration, and time must be finite; time cannot be negative.',
    );
  }
  return {
    finalVelocity: initialVelocity + acceleration * time,
    displacement: initialVelocity * time + 0.5 * acceleration * time * time,
  };
}

export function newtonsSecondLaw(mass: number, acceleration: Vector3): Vector3 {
  if (!Number.isFinite(mass) || mass <= 0) throw new Error('Mass must be positive and finite.');
  return acceleration.scale(mass);
}
