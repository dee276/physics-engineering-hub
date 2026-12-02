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
  const metadata = [
    `# experiment,${report.experiment}`,
    '# units,length=m,mass=kg,force=N,moment=N·m',
    `# setup,a=${report.setup.a.x};${report.setup.a.y};${report.setup.a.z},d=${report.setup.dPoint.x};${report.setup.dPoint.y};${report.setup.dPoint.z},ob_m=${report.setup.ob},ba_m=${report.setup.ba},oc_m=${report.setup.oc},rule_center_m=${report.setup.ruleCenterDistance}`,
    `# assumptions,${report.assumptions.join(' | ')}`,
  ];
  return [...metadata, header.join(','), ...rows].join('\n');
}

export function createTiNspireEquilibrium3DCasText(
  input: Equilibrium3DInput,
  guess = { x: 0.4, y: -0.5, z: 0.45, d: 1, tba: 10 },
): string {
  const k = input.oc / input.ob;
  const q = input.ruleCenterDistance / input.ob;
  const a = input.a;
  const d = input.dPoint;
  return `Define eq1:=x^2+y^2+z^2-${input.ob ** 2}
Define eq2:=(x-${a.x})^2+(y-${a.y})^2+(z-${a.z})^2-${input.ba ** 2}
Define eq3:=(x-${d.x})^2+(y-${d.y})^2+(z-${d.z})^2-d^2
Define fBAX:=tba*(${a.x}-x)/${input.ba}
Define fBAY:=tba*(${a.y}-y)/${input.ba}
Define fBAZ:=tba*(${a.z}-z)/${input.ba}
Define fBDX:=${input.counterweight * input.gravity}*(${d.x}-x)/d
Define fBDY:=${input.counterweight * input.gravity}*(${d.y}-y)/d
Define fBDZ:=${input.counterweight * input.gravity}*(${d.z}-z)/d
Define eq4:=z*(fBAX+fBDX)-x*(fBAZ+fBDZ)
Define eq5:=x*(fBAY+fBDY)-y*(fBAX+fBDX)-${k * input.loadMass * input.gravity}*x-${q * input.ruleMass * input.gravity}*x
solve(eq1 and eq2 and eq3 and eq4 and eq5,{x=${guess.x},y=${guess.y},z=${guess.z},d=${guess.d},tba=${guess.tba}})

# The vector moment convention is M=B×(FBA+FBD)+C×FC+G×FG.
# This text and TI-Nspire device syntax are unverified on actual hardware; no direct connection is claimed.`;
}
