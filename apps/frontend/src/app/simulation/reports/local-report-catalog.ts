export interface LocalReportCatalogEntry {
  key: string;
  experiment: 'equilibrium-2d' | 'equilibrium-3d';
  measurements: Record<string, number | null>;
}

export function readLocalReportCatalog(storage: Storage | null): LocalReportCatalogEntry[] {
  if (!storage) return [];
  const entries: LocalReportCatalogEntry[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key?.startsWith('physics-hub:equilibrium-')) continue;
    try {
      const value: unknown = JSON.parse(storage.getItem(key) ?? '{}');
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      entries.push({
        key,
        experiment: key.includes('equilibrium-3d') ? 'equilibrium-3d' : 'equilibrium-2d',
        measurements: Object.fromEntries(
          Object.entries(value).map(([measurement, measured]) => [
            measurement,
            typeof measured === 'number' && Number.isFinite(measured) ? measured : null,
          ]),
        ),
      });
    } catch {
      /* Ignore corrupt local records. */
    }
  }
  return entries.sort((left, right) => left.key.localeCompare(right.key));
}

export function exportLocalReportCatalogCsv(reports: readonly LocalReportCatalogEntry[]): string {
  const escape = (value: string | number | null): string => {
    const text = value === null ? '' : String(value);
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  const rows = ['experiment,storage_key,measurement,observed_value'];
  for (const report of reports) {
    for (const [measurement, value] of Object.entries(report.measurements)) {
      rows.push(
        [report.experiment, report.key, measurement, value].map((item) => escape(item)).join(','),
      );
    }
  }
  return `${rows.join('\n')}\n`;
}
