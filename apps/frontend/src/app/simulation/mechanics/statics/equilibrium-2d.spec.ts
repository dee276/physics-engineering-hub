import { solveEquilibrium2D } from './equilibrium-2d';

describe('2D Static Equilibrium', () => {
  const nominal = {
    a: 1.05,
    r: 0.6,
    mass: 0.5,
    counterweight: 0.5,
    gravity: 9.81,
  };

  it('should satisfy force equilibrium', () => {
    for (const counterweight of [0.5, 0.7, 0.9]) {
      const result = solveEquilibrium2D({
        ...nominal,
        counterweight,
      });

      expect(result.residual.magnitude()).toBeLessThan(1e-6);
    }
  });

  it('should preserve the right cable length', () => {
    const result = solveEquilibrium2D(nominal);

    const length = Math.hypot(nominal.a - result.x, result.h);

    expect(length).toBeCloseTo(nominal.r, 8);
  });

  it('should produce a positive physical height', () => {
    const result = solveEquilibrium2D(nominal);

    expect(result.h).toBeGreaterThan(0);
    expect(result.h).toBeLessThan(nominal.r);
  });

  it('should reduce height when counterweight increases', () => {
    const first = solveEquilibrium2D(nominal);

    const second = solveEquilibrium2D({
      ...nominal,
      counterweight: 0.9,
    });

    expect(second.h).toBeLessThan(first.h);
  });

  it('preserves the ING150 nominal full-precision height baselines', () => {
    const expectedHeights = new Map([
      [0.5, 0.30183717134610527],
      [0.7, 0.20192203025321934],
      [0.9, 0.15152613949253813],
    ]);

    for (const [counterweight, expected] of expectedHeights) {
      const result = solveEquilibrium2D({ ...nominal, counterweight });

      expect(result.h).toBeCloseTo(expected, 12);
      expect((result.h * 100).toFixed(3)).toBe(
        counterweight === 0.5 ? '30.184' : counterweight === 0.7 ? '20.192' : '15.153',
      );
    }
  });

  it('preserves the alternate support-distance baseline', () => {
    const result = solveEquilibrium2D({ ...nominal, a: 1.1025 });

    expect(result.h).toBeCloseTo(0.310054947174107, 12);
    expect((result.h * 100).toFixed(3)).toBe('31.005');
  });

  it('should reject invalid geometry', () => {
    expect(() =>
      solveEquilibrium2D({
        ...nominal,
        a: 0.4,
      }),
    ).toThrow();
  });

  it('should reject non-finite and non-positive physical inputs', () => {
    for (const field of ['r', 'mass', 'counterweight', 'gravity'] as const) {
      expect(() => solveEquilibrium2D({ ...nominal, [field]: 0 })).toThrow();
      expect(() => solveEquilibrium2D({ ...nominal, [field]: Number.NaN })).toThrow();
    }

    expect(() => solveEquilibrium2D({ ...nominal, a: Number.POSITIVE_INFINITY })).toThrow();
  });

  it('should reproduce a symmetric equilibrium', () => {
    const result = solveEquilibrium2D({
      ...nominal,
      a: Math.sqrt(3) * nominal.r,
    });

    expect(result.h).toBeCloseTo(0.3, 8);
    expect(result.alpha).toBeCloseTo(Math.PI / 6, 8);
    expect(result.theta).toBeCloseTo(Math.PI / 6, 8);
    expect(result.rightTension).toBeCloseTo(4.905, 8);
  });
});
