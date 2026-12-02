import { MeasurementStore, measurementStorageKey } from './measurement-store';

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

describe('MeasurementStore', () => {
  const setup = { a: 1.05, r: 0.6, mass: 0.5, gravity: 9.81, includeHangers: false };

  it('keys measurements by apparatus setup', () => {
    expect(measurementStorageKey(setup)).not.toBe(measurementStorageKey({ ...setup, r: 0.7 }));
  });

  it('round-trips valid measurements and discards invalid values', () => {
    const store = new MeasurementStore(new MemoryStorage());
    const key = measurementStorageKey(setup);

    store.save(key, { '0.5': 12.3, '0.7': null, '0.9': -2 });

    expect(store.load(key)).toEqual({ '0.5': 12.3, '0.7': null, '0.9': null });
  });

  it('fails gracefully when storage is unavailable', () => {
    const store = new MeasurementStore(null);

    expect(store.load('missing')).toEqual({});
    expect(store.save('missing', { '0.5': 1 })).toBeFalse();
    expect(store.clear('missing')).toBeFalse();
  });
});
