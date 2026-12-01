import { Vector3 } from '../math/vector3';
import { solveEquilibrium3D } from '../mechanics/statics/equilibrium-3d';
import {
  createEquilibrium3DReport,
  createTiNspireEquilibrium3DCasText,
  exportEquilibrium3DReportCsv,
} from './equilibrium-3d-report';

describe('equilibrium 3D reports', () => {
  const setup = {
    a: new Vector3(0.8, 0.05, 0.24),
    dPoint: new Vector3(0, 0, 1),
    ob: 0.8,
    ba: 0.6,
    oc: 0.5,
    loadMass: 0.5,
    ruleMass: 0.125,
    counterweight: 0.5,
    gravity: 9.81,
    ruleCenterDistance: 0.4,
  };

  it('exports setup, assumptions, branches, and user measurements deterministically', () => {
    const result = solveEquilibrium3D(setup);
    const report = createEquilibrium3DReport(setup, [{ counterweight: 0.5, result }], {
      0.5: null,
    });
    expect(report.version).toBe('equilibrium-3d-v1');
    expect(report.results[0].measuredHeightM).toBeNull();
    expect(exportEquilibrium3DReportCsv(report)).toContain('counterweight_kg,status');
  });

  it('provides five-equation CAS scaffolding with initial guesses', () => {
    const text = createTiNspireEquilibrium3DCasText(setup);
    expect(text).toContain('eq1');
    expect(text).toContain('eq5');
    expect(text).toContain('fBAX');
    expect(text).toContain('solve(eq1 and eq2 and eq3 and eq4 and eq5');
    expect(text).toContain('x=0.4');
    expect(text).toContain('unverified');
  });
});
