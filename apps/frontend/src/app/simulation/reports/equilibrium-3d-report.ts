import { Equilibrium3DInput, Equilibrium3DResult } from '../mechanics/statics/equilibrium-3d';

export interface Equilibrium3DReport {
  version: 'equilibrium-3d-v1';
  experiment: '3d-static-equilibrium';
  units: { length: 'm'; mass: 'kg'; force: 'N'; moment: 'N·m' };
  setup: Equilibrium3DInput;
  assumptions: readonly string[];
  results: readonly {
    counterweightKg: number;
    status: Equilibrium3DResult['status'];
    heightM: number | null;
    branches: number;
    residualNm: number | null;
    measuredHeightM: number | null;
  }[];
}

export function createEquilibrium3DReport(
  setup: Equilibrium3DInput,
  results: readonly { counterweight: number; result: Equilibrium3DResult }[],
  measurements: Record<number, number | null>,
): Equilibrium3DReport {
  return {
    version: 'equilibrium-3d-v1',
    experiment: '3d-static-equilibrium',
    units: { length: 'm', mass: 'kg', force: 'N', moment: 'N·m' },
    setup,
    assumptions: [
      'The protocol geometry is represented by two sphere constraints for B.',
      'The pulley and cables are idealized, and the rule center distance is user-editable.',
      'Hanger inclusion is recorded independently for the load and counterweight.',
      'Measured heights are user observations; no uncertainty or instrument resolution is inferred.',
    ],
    results: results.map(({ counterweight, result }) => ({
      counterweightKg: counterweight,
      status: result.status,
      heightM: result.nominal?.height ?? null,
      branches: result.branches.length,
      residualNm: result.nominal?.residual ?? null,
      measuredHeightM: measurements[counterweight] ?? null,
    })),
  };
}

export function exportEquilibrium3DReportCsv(report: Equilibrium3DReport): string {
  const header = [
    'counterweight_kg',
    'status',
    'theoretical_height_m',
    'branch_count',
    'moment_residual_nm',
    'measured_height_m',
  ];
  const rows = report.results.map((result) =>
    [
      result.counterweightKg,
      result.status,
      result.heightM,
      result.branches,
      result.residualNm,
      result.measuredHeightM,
    ]
      .map((value) => value ?? '')
      .join(','),
  );
  return [header.join(','), ...rows].join('\n');
}

export function createTiNspireEquilibrium3DCasText(
  input: Equilibrium3DInput,
  guess = { x: 0.4, y: -0.5, z: 0.45, d: 1, tba: 10 },
): string {
  return `Define eq1:=x^2+y^2+z^2-${input.ob ** 2}\nDefine eq2:=(x-${input.a.x})^2+(y-${input.a.y})^2+(z-${input.a.z})^2-${input.ba ** 2}\nDefine eq3:=x^2+y^2+(z-${input.dPoint.z})^2-d^2\nDefine eq4:=My(x,y,z,d,tba)\nDefine eq5:=Mz(x,y,z,d,tba)\nsolve(eq1 and eq2 and eq3 and eq4 and eq5,{x=${guess.x},y=${guess.y},z=${guess.z},d=${guess.d},tba=${guess.tba}})\n\n# Syntax is unverified on actual TI-Nspire hardware. My and Mz must be expanded from the documented vector equations.`;
}
