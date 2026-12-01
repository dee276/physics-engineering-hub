export interface MeasurementSetup {
  a: number;
  r: number;
  mass: number;
  gravity: number;
  includeHangers: boolean;
}

export type HeightMeasurements = Record<string, number | null>;

export function measurementStorageKey(setup: MeasurementSetup): string {
  return [
    'physics-hub:equilibrium-2d',
    setup.a,
    setup.r,
    setup.mass,
    setup.gravity,
    setup.includeHangers ? 'hangers' : 'no-hangers',
  ].join(':');
}

function getBrowserStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export class MeasurementStore {
  constructor(private readonly storage: Storage | null = getBrowserStorage()) {}

  load(key: string): HeightMeasurements {
    if (!this.storage) {
      return {};
    }

    try {
      const raw = this.storage.getItem(key);
      if (!raw) {
        return {};
      }

      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {};
      }

      return Object.fromEntries(
        Object.entries(parsed).map(([counterweight, value]) => [
          counterweight,
          typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null,
        ]),
      );
    } catch {
      return {};
    }
  }

  save(key: string, measurements: HeightMeasurements): boolean {
    if (!this.storage) {
      return false;
    }

    try {
      this.storage.setItem(key, JSON.stringify(measurements));
      return true;
    } catch {
      return false;
    }
  }

  clear(key: string): boolean {
    if (!this.storage) {
      return false;
    }

    try {
      this.storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
}
