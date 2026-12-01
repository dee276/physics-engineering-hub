import { equilibrium3DStorageKey, Equilibrium3DMeasurementStore } from './equilibrium-3d-store';

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length(): number {
    return this.values.size;
  }
  clear(): void {
    this.values.clear();
  }
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

describe('Equilibrium3DMeasurementStore', () => {
  const setup = {
    aX: 0.8,
    aY: 0.05,
    aZ: 0.24,
    dX: 0,
    dY: 0,
    dZ: 1,
    ob: 0.8,
    ba: 0.6,
    oc: 0.5,
    ruleCenterDistance: 0.4,
    loadMass: 0.5,
    ruleMass: 0.125,
    gravity: 9.81,
    loadHanger: false,
    counterweightHanger: false,
  };

  it('versions and separates setup keys', () => {
    expect(equilibrium3DStorageKey(setup)).toContain('physics-hub:equilibrium-3d:v1');
    expect(equilibrium3DStorageKey(setup)).not.toBe(
      equilibrium3DStorageKey({ ...setup, ba: 0.61 }),
    );
  });

  it('round-trips measurements and handles unavailable storage', () => {
    const storage = new MemoryStorage();
    const store = new Equilibrium3DMeasurementStore(storage);
    const key = equilibrium3DStorageKey(setup);
    store.save(key, { '0.5': 0.31, '0.7': null });
    expect(store.load(key)).toEqual({ '0.5': 0.31, '0.7': null });
    expect(new Equilibrium3DMeasurementStore(null).load(key)).toEqual({});
  });
});
