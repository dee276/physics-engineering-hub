export function absoluteError(measured: number, theoretical: number): number {
  return Math.abs(measured - theoretical);
}

export function relativeError(measured: number, theoretical: number): number | null {
  if (theoretical === 0) {
    return null;
  }

  return (absoluteError(measured, theoretical) / Math.abs(theoretical)) * 100;
}

export function percentageChange(initial: number, final: number): number | null {
  if (initial === 0) {
    return null;
  }

  return ((final - initial) / initial) * 100;
}
