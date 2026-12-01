import { readLocalReportCatalog } from './local-report-catalog';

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
});
