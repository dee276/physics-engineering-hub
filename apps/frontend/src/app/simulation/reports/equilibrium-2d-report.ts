import { Equilibrium2DResult } from '../mechanics/statics/equilibrium-2d';

export interface Equilibrium2DReportParameters {
  a: number;
  r: number;
  mass: number;
  gravity: number;
  includeHangers: boolean;
}

export interface Equilibrium2DReportRow {
  counterweightG: number;
  theoreticalHeightCm: number;
  measuredHeightCm: number | null;
  absoluteErrorCm: number | null;
  relativeErrorPercent: number | null;
  residualN: number;
}

export interface Equilibrium2DReport {
  experiment: 'equilibrium-2d';
  units: { length: 'm'; displayLength: 'cm'; mass: 'kg'; force: 'N' };
  parameters: Equilibrium2DReportParameters;
  assumptions: readonly string[];
  rows: readonly Equilibrium2DReportRow[];
}

export function createEquilibrium2DReport(
  parameters: Equilibrium2DReportParameters,
  results: readonly (Equilibrium2DResult & { counterweight: number })[],
  measurements: Record<number, number | null>,
): Equilibrium2DReport {
  return {
    experiment: 'equilibrium-2d',
    units: { length: 'm', displayLength: 'cm', mass: 'kg', force: 'N' },
    parameters: { ...parameters },
    assumptions: [
      'The solver models an idealized three-force equilibrium.',
      'The hanger convention is provisional and requires the original lab protocol.',
      'Measured values are user-entered observations; no uncertainty is inferred.',
    ],
    rows: results.map((result) => {
      const measured = measurements[result.counterweight] ?? null;
      const absolute = measured === null ? null : Math.abs(measured - result.h * 100);

      return {
        counterweightG: result.counterweight * 1000,
        theoreticalHeightCm: result.h * 100,
        measuredHeightCm: measured,
        absoluteErrorCm: absolute,
        relativeErrorPercent:
          measured === null || result.h === 0 ? null : (absolute! / (result.h * 100)) * 100,
        residualN: result.residual.magnitude(),
      };
    }),
  };
}

export function exportEquilibrium2DReportCsv(report: Equilibrium2DReport): string {
  const header = [
    'counterweight_g',
    'theoretical_height_cm',
    'measured_height_cm',
    'absolute_error_cm',
    'relative_error_percent',
    'residual_n',
  ];
  const rows = report.rows.map((row) =>
    [
      row.counterweightG,
      row.theoreticalHeightCm,
      row.measuredHeightCm,
      row.absoluteErrorCm,
      row.relativeErrorPercent,
      row.residualN,
    ]
      .map((value) => value ?? '')
      .join(','),
  );

  const metadata = [
    `# experiment,${report.experiment}`,
    '# units,length=m,display_length=cm,mass=kg,force=N',
    `# parameters,a_m=${report.parameters.a},r_m=${report.parameters.r},mass_kg=${report.parameters.mass},gravity_m_s2=${report.parameters.gravity},include_hangers=${report.parameters.includeHangers}`,
    `# assumptions,${report.assumptions.join(' | ')}`,
  ];
  return [...metadata, header.join(','), ...rows].join('\n');
}
