import { HeightMeasurements } from './measurement-store';

export interface Equilibrium3DMeasurementSetup {
  aX: number;
  aY: number;
  aZ: number;
  dX: number;
  dY: number;
  dZ: number;
  ob: number;
  ba: number;
  oc: number;
  ruleCenterDistance: number;
  loadMass: number;
  ruleMass: number;
  gravity: number;
  loadHanger: boolean;
  counterweightHanger: boolean;
}

export function equilibrium3DStorageKey(setup: Equilibrium3DMeasurementSetup): string {
  return [
    'physics-hub:equilibrium-3d:v1',
    setup.aX,
    setup.aY,
    setup.aZ,
    setup.dX,
    setup.dY,
    setup.dZ,
    setup.ob,
    setup.ba,
    setup.oc,
    setup.ruleCenterDistance,
    setup.loadMass,
    setup.ruleMass,
    setup.gravity,
    setup.loadHanger ? 'load-hanger' : 'no-load-hanger',
    setup.counterweightHanger ? 'counterweight-hanger' : 'no-counterweight-hanger',
  ].join(':');
}

export class Equilibrium3DMeasurementStore {
  constructor(
    private readonly storage: Storage | null = Equilibrium3DMeasurementStore.browserStorage(),
  ) {}

  private static browserStorage(): Storage | null {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
      return null;
    }
  }

  load(key: string): HeightMeasurements {
    if (!this.storage) return {};
    try {
      const parsed: unknown = JSON.parse(this.storage.getItem(key) ?? '{}');
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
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
    if (!this.storage) return false;
    try {
      this.storage.setItem(key, JSON.stringify(measurements));
      return true;
    } catch {
      return false;
    }
  }

  clear(key: string): boolean {
    if (!this.storage) return false;
    try {
      this.storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
}
