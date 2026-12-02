import { Vector3 } from '../math/vector3';
import { createEquilibrium2DReport, exportEquilibrium2DReportCsv } from './equilibrium-2d-report';

describe('equilibrium report helpers', () => {
  it('creates a deterministic typed report without inventing measurements', () => {
    const report = createEquilibrium2DReport(
      { a: 1.05, r: 0.6, mass: 0.5, gravity: 9.81, includeHangers: false },
      [
        {
          counterweight: 0.5,
          x: 0.6,
          h: 0.2,
          alpha: 0.3,
          theta: 0.4,
          leftTension: 5,
          rightTension: 6,
          weight: 5,
          residual: new Vector3(0, 0, 0),
        },
      ],
      { 0.5: null },
    );

    expect(report.rows[0].measuredHeightCm).toBeNull();
    expect(report.assumptions.join(' ')).toContain('original lab protocol');
  });

  it('exports stable CSV with a fixed header and row order', () => {
    const report = createEquilibrium2DReport(
      { a: 1.05, r: 0.6, mass: 0.5, gravity: 9.81, includeHangers: false },
      [],
      {},
    );

    expect(exportEquilibrium2DReportCsv(report)).toBe(
      '# experiment,equilibrium-2d\n' +
        '# units,length=m,display_length=cm,mass=kg,force=N\n' +
        '# parameters,a_m=1.05,r_m=0.6,mass_kg=0.5,gravity_m_s2=9.81,include_hangers=false\n' +
        '# assumptions,The solver models an idealized three-force equilibrium. | The hanger convention is provisional and requires the original lab protocol. | Measured values are user-entered observations; no uncertainty is inferred.\n' +
        'counterweight_g,theoretical_height_cm,measured_height_cm,absolute_error_cm,relative_error_percent,residual_n',
    );
  });
});
