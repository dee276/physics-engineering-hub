import { absoluteError, percentageChange, relativeError } from './experimental-analysis';

describe('experimental analysis helpers', () => {
  it('calculates absolute and percentage errors', () => {
    expect(absoluteError(10.5, 10)).toBeCloseTo(0.5);
    expect(relativeError(10.5, 10)).toBeCloseTo(5);
  });

  it('returns null when a percentage denominator is zero', () => {
    expect(relativeError(2, 0)).toBeNull();
    expect(percentageChange(0, 2)).toBeNull();
  });

  it('calculates signed percentage change', () => {
    expect(percentageChange(10, 12)).toBeCloseTo(20);
    expect(percentageChange(10, 8)).toBeCloseTo(-20);
  });
});
