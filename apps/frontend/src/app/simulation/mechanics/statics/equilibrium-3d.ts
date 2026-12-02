import { Vector3 } from '../../math/vector3';

export interface Equilibrium3DInput {
  a: Vector3;
  dPoint: Vector3;
  ob: number;
  ba: number;
  oc: number;
  loadMass: number;
  ruleMass: number;
  counterweight: number;
  gravity: number;
  ruleCenterDistance: number;
}

export interface Equilibrium3DForces {
  fba: Vector3;
  fbd: Vector3;
  fc: Vector3;
  fg: Vector3;
}

export interface Equilibrium3DBranch {
  theta: number;
  b: Vector3;
  c: Vector3;
  g: Vector3;
  d: number;
  tba: number;
  forces: Equilibrium3DForces;
  moment: Vector3;
  reaction: Vector3;
  residual: number;
  height: number;
}

export interface Equilibrium3DResult {
  status:
    'solved' | 'no-solution' | 'invalid-input' | 'numerical-failure' | 'sampled-search-failure';
  branches: readonly Equilibrium3DBranch[];
  nominal: Equilibrium3DBranch | null;
  message: string;
}

type GeometryStatus = 'valid' | 'no-solution' | 'degenerate';

const EPSILON = 1e-8;
const ANGLE_STEPS = 720;
const ROOT_TOLERANCE = 1e-10;

function validate(input: Equilibrium3DInput): string | null {
  const finite = [
    input.a.x,
    input.a.y,
    input.a.z,
    input.dPoint.x,
    input.dPoint.y,
    input.dPoint.z,
    input.ob,
    input.ba,
    input.oc,
    input.loadMass,
    input.ruleMass,
    input.counterweight,
    input.gravity,
    input.ruleCenterDistance,
  ].every(Number.isFinite);

  if (!finite) return 'All geometry and physical parameters must be finite.';
  if (input.ob <= 0 || input.ba <= 0 || input.oc <= 0)
    return 'Cable and position lengths must be positive.';
  if (input.oc > input.ob) return 'OC cannot be greater than OB for this apparatus.';
  if (
    input.loadMass <= 0 ||
    input.ruleMass <= 0 ||
    input.counterweight <= 0 ||
    input.gravity <= 0
  ) {
    return 'Masses and gravity must be positive.';
  }
  if (input.ruleCenterDistance <= 0 || input.ruleCenterDistance > input.ob) {
    return 'Rule center distance must be between zero and OB.';
  }
  return null;
}

function geometryStatus(input: Equilibrium3DInput): GeometryStatus {
  const aLength = input.a.magnitude();
  const difference = Math.abs(input.ob - input.ba);
  const sum = input.ob + input.ba;
  if (aLength > sum + EPSILON || aLength < difference - EPSILON) return 'no-solution';
  if (
    aLength <= EPSILON ||
    Math.abs(aLength - sum) <= EPSILON ||
    Math.abs(aLength - difference) <= EPSILON
  ) {
    return 'degenerate';
  }
  return 'valid';
}

function orthonormalBasis(axis: Vector3): [Vector3, Vector3] {
  const reference = Math.abs(axis.z) < 0.9 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0);
  const first = axis.cross(reference).normalize();
  return [axis.cross(first).normalize(), first];
}

function circlePoint(input: Equilibrium3DInput, theta: number): Vector3 | null {
  const aLength = input.a.magnitude();
  if (aLength <= EPSILON) return null;

  const axis = input.a.normalize();
  const centerDistance =
    (input.ob * input.ob - input.ba * input.ba + aLength * aLength) / (2 * aLength);
  const radiusSquared = input.ob * input.ob - centerDistance * centerDistance;
  if (radiusSquared <= EPSILON) return null;

  const [first, second] = orthonormalBasis(axis);
  const radius = Math.sqrt(radiusSquared);
  return axis
    .scale(centerDistance)
    .add(first.scale(radius * Math.cos(theta)))
    .add(second.scale(radius * Math.sin(theta)));
}

function tensionProjection(
  fixedMoment: Vector3,
  momentPerTba: Vector3,
): { tba: number; residual: Vector3 } | null {
  const denominator = momentPerTba.dot(momentPerTba);
  if (denominator <= EPSILON) return null;
  const tba = -fixedMoment.dot(momentPerTba) / denominator;
  return { tba, residual: fixedMoment.add(momentPerTba.scale(tba)) };
}

function signedCrossResidual(
  fixedMoment: Vector3,
  momentPerTba: Vector3,
  b: Vector3,
): number | null {
  const bMagnitude = b.magnitude();
  if (bMagnitude <= EPSILON) return null;
  const cross = fixedMoment.cross(momentPerTba);
  const signedScalar = cross.dot(b.scale(1 / bMagnitude));
  return Number.isFinite(signedScalar) ? signedScalar : null;
}

function forceBreakdown(
  input: Equilibrium3DInput,
  b: Vector3,
  tba: number,
): { forces: Equilibrium3DForces; moment: Vector3; c: Vector3; g: Vector3; d: number } | null {
  const baDirection = input.a.subtract(b).normalize();
  const dVector = input.dPoint.subtract(b);
  const d = dVector.magnitude();
  if (d <= EPSILON) return null;

  const fba = baDirection.scale(tba);
  const fbd = dVector.normalize().scale(input.counterweight * input.gravity);
  const fc = new Vector3(0, -input.loadMass * input.gravity, 0);
  const fg = new Vector3(0, -input.ruleMass * input.gravity, 0);
  const c = b.scale(input.oc / input.ob);
  const g = b.scale(input.ruleCenterDistance / input.ob);
  const moment = b.cross(fba.add(fbd)).add(c.cross(fc)).add(g.cross(fg));

  return { forces: { fba, fbd, fc, fg }, moment, c, g, d };
}

function residualAtTheta(input: Equilibrium3DInput, theta: number): number | null {
  const b = circlePoint(input, theta);
  if (!b || b.y >= -EPSILON) return null;

  const unitBreakdown = forceBreakdown(input, b, 1);
  const fixedBreakdown = forceBreakdown(input, b, 0);
  if (!unitBreakdown || !fixedBreakdown) return null;
  const projection = tensionProjection(
    fixedBreakdown.moment,
    unitBreakdown.moment.subtract(fixedBreakdown.moment),
  );
  if (!projection || projection.tba <= EPSILON || !Number.isFinite(projection.tba)) return null;
  return signedCrossResidual(
    fixedBreakdown.moment,
    unitBreakdown.moment.subtract(fixedBreakdown.moment),
    b,
  );
}

function bisectRoot(input: Equilibrium3DInput, low: number, high: number): number | null {
  let lowValue = residualAtTheta(input, low);
  let highValue = residualAtTheta(input, high);
  if (lowValue === null || highValue === null || lowValue * highValue > 0) return null;

  for (let iteration = 0; iteration < 80; iteration += 1) {
    const middle = (low + high) / 2;
    const middleValue = residualAtTheta(input, middle);
    if (middleValue === null) return null;
    if (Math.abs(middleValue) < ROOT_TOLERANCE) return middle;
    if (lowValue * middleValue <= 0) {
      high = middle;
      highValue = middleValue;
    } else {
      low = middle;
      lowValue = middleValue;
    }
  }

  return (low + high) / 2;
}

function branchAt(input: Equilibrium3DInput, theta: number): Equilibrium3DBranch | null {
  const b = circlePoint(input, theta);
  if (!b || b.y >= -EPSILON) return null;

  const unit = forceBreakdown(input, b, 1);
  const fixed = forceBreakdown(input, b, 0);
  if (!unit || !fixed) return null;
  const momentPerTba = unit.moment.subtract(fixed.moment);
  const projection = tensionProjection(fixed.moment, momentPerTba);
  if (!projection) return null;
  const tba = projection.tba;
  const solved = forceBreakdown(input, b, tba);
  if (!solved || tba <= EPSILON || solved.d <= EPSILON) return null;

  const reaction = solved.forces.fba
    .add(solved.forces.fbd)
    .add(solved.forces.fc)
    .add(solved.forces.fg)
    .scale(-1);
  const residual = solved.moment.magnitude();
  if (!Number.isFinite(residual) || residual > 1e-6) return null;

  return {
    theta,
    b,
    c: solved.c,
    g: solved.g,
    d: solved.d,
    tba,
    forces: solved.forces,
    moment: solved.moment,
    reaction,
    residual,
    height: Math.abs(b.y),
  };
}

function uniqueBranches(branches: Equilibrium3DBranch[]): Equilibrium3DBranch[] {
  return branches.filter(
    (branch, index) =>
      branches.findIndex((candidate) => candidate.b.subtract(branch.b).magnitude() < 1e-6) ===
      index,
  );
}

export function solveEquilibrium3D(input: Equilibrium3DInput): Equilibrium3DResult {
  const validationError = validate(input);
  if (validationError) {
    return { status: 'invalid-input', branches: [], nominal: null, message: validationError };
  }

  const geometry = geometryStatus(input);
  if (geometry === 'no-solution') {
    return {
      status: 'no-solution',
      branches: [],
      nominal: null,
      message: 'The support spheres are disjoint; no point B satisfies both cable lengths.',
    };
  }
  if (geometry === 'degenerate') {
    return {
      status: 'numerical-failure',
      branches: [],
      nominal: null,
      message:
        'The support spheres are tangent or coincident; the equilibrium circle is degenerate.',
    };
  }

  const samples: { theta: number; value: number | null }[] = [];
  for (let index = 0; index <= ANGLE_STEPS; index += 1) {
    const theta = (index / ANGLE_STEPS) * Math.PI * 2;
    samples.push({ theta, value: residualAtTheta(input, theta) });
  }

  const roots: number[] = [];
  for (let index = 0; index < samples.length - 1; index += 1) {
    const current = samples[index];
    const next = samples[index + 1];
    if (current.value === null || next.value === null) continue;
    if (Math.abs(current.value) < ROOT_TOLERANCE) roots.push(current.theta);
    if (current.value * next.value < 0) {
      const root = bisectRoot(input, current.theta, next.theta);
      if (root !== null) roots.push(root);
    }
  }

  const branches = uniqueBranches(
    roots.map((theta) => branchAt(input, theta)).filter(Boolean) as Equilibrium3DBranch[],
  );
  if (branches.length === 0) {
    const hasGeometry = samples.some((sample) => sample.value !== null);
    return {
      status: hasGeometry ? 'sampled-search-failure' : 'numerical-failure',
      branches: [],
      nominal: null,
      message: hasGeometry
        ? 'No sampled sign change produced an admissible positive-tension branch. Tangential roots can be missed by this finite angular search; this is not a proof of no solution.'
        : 'The geometry could not be parameterized or evaluated reliably.',
    };
  }

  return {
    status: 'solved',
    branches,
    nominal: branches[0],
    message: `Found ${branches.length} admissible equilibrium branch${branches.length === 1 ? '' : 'es'}.`,
  };
}
