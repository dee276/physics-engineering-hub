import { Vector3 } from '../../math/vector3';

export interface Equilibrium2DInput {
  a: number;
  r: number;
  mass: number;
  counterweight: number;
  gravity: number;
}

export interface Equilibrium2DResult {
  x: number;
  h: number;
  alpha: number;
  theta: number;
  leftTension: number;
  rightTension: number;
  weight: number;
  residual: Vector3;
}

export function solveEquilibrium2D(input: Equilibrium2DInput): Equilibrium2DResult {
  const { a, r, mass, counterweight, gravity } = input;

  if (
    !Object.values(input).every(Number.isFinite) ||
    r <= 0 ||
    a <= r ||
    mass <= 0 ||
    counterweight <= 0 ||
    gravity <= 0
  ) {
    throw new Error('Invalid laboratory parameters');
  }

  const leftTension = counterweight * gravity;
  const weight = mass * gravity;

  function geometry(theta: number) {
    const h = r * Math.sin(theta);
    const x = a - r * Math.cos(theta);
    const alpha = Math.atan2(h, x);

    const rightTension = (leftTension * Math.cos(alpha)) / Math.cos(theta);

    return {
      x,
      h,
      alpha,
      rightTension,
    };
  }

  function residual(theta: number): number {
    const result = geometry(theta);

    return (
      leftTension * Math.sin(result.alpha) + rightVertical(result.rightTension, theta) - weight
    );
  }

  function rightVertical(tension: number, theta: number): number {
    return tension * Math.sin(theta);
  }

  // Bisection method
  let low = 0;
  let high = Math.PI / 2 - 1e-8;

  if (residual(high) <= 0) {
    throw new Error('No equilibrium found');
  }

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const error = residual(mid);

    if (Math.abs(error) < 1e-10) {
      low = mid;
      high = mid;
      break;
    }

    if (error > 0) {
      high = mid;
    } else {
      low = mid;
    }
  }

  const theta = (low + high) / 2;
  const result = geometry(theta);

  const leftForce = new Vector3(
    -leftTension * Math.cos(result.alpha),
    0,
    leftTension * Math.sin(result.alpha),
  );

  const rightForce = new Vector3(
    result.rightTension * Math.cos(theta),
    0,
    result.rightTension * Math.sin(theta),
  );

  const weightForce = new Vector3(0, 0, -weight);

  return {
    ...result,
    theta,
    leftTension,
    weight,
    residual: leftForce.add(rightForce).add(weightForce),
  };
}
