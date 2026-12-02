import { exportLocalReportCatalogCsv, readLocalReportCatalog } from './local-report-catalog';

describe('local report catalog', () => {
  it('reads only versioned local lab records in deterministic order', () => {
    const storage = {
      length: 3,
      key: (index: number) =>
        ['other', 'physics-hub:equilibrium-3d:v1:z', 'physics-hub:equilibrium-2d:a'][index] ?? null,
      getItem: (key: string) => (key === 'other' ? '{}' : '{"0.5":0.2}'),
    } as Storage;
    const reports = readLocalReportCatalog(storage);
    expect(reports.map((report) => report.experiment)).toEqual([
      'equilibrium-2d',
      'equilibrium-3d',
    ]);
  });

  it('exports only stored observations with stable CSV metadata', () => {
    const csv = exportLocalReportCatalogCsv([
      {
        key: 'physics-hub:equilibrium-2d:v1:sample',
        experiment: 'equilibrium-2d',
        measurements: { '0.5': 20.2, '0.7': null },
      },
    ]);

    expect(csv).toBe(
      'experiment,storage_key,measurement,observed_value\n' +
        'equilibrium-2d,physics-hub:equilibrium-2d:v1:sample,0.5,20.2\n' +
        'equilibrium-2d,physics-hub:equilibrium-2d:v1:sample,0.7,\n',
    );
  });
});
