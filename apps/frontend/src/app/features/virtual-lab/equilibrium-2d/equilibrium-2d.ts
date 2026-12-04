import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FreeBodyDiagram, DiagramForce } from '../../../shared/free-body-diagram/free-body-diagram';
import { solveEquilibrium2D } from '../../../simulation/mechanics/statics/equilibrium-2d';
import {
  absoluteError,
  relativeError,
  percentageChange,
} from '../../../simulation/analysis/experimental-analysis';
import {
  MeasurementStore,
  measurementStorageKey,
} from '../../../simulation/measurements/measurement-store';
import {
  createEquilibrium2DReport,
  exportEquilibrium2DReportCsv,
} from '../../../simulation/reports/equilibrium-2d-report';

@Component({
  selector: 'app-equilibrium-two-d',
  imports: [FormsModule, FreeBodyDiagram],
  templateUrl: './equilibrium-2d.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './equilibrium-2d.scss',
})
export class Equilibrium2d {
  viewMode: 'apparatus' | 'geometry' | 'free-body' = 'apparatus';
  a = 1.05;
  r = 0.6;

  mass = 0.5;
  counterweight = 0.5;

  gravity = 9.81;
  includeHangers = false;

  readonly counterweights = [0.5, 0.7, 0.9];
  private readonly measurementStore = new MeasurementStore();
  private activeMeasurementKey = '';

  // Experimental measurements in centimeters
  measurements: Record<number, number | null> = {
    0.5: null,
    0.7: null,
    0.9: null,
  };

  readonly sensitivityParameters = [
    { key: 'a', label: 'Support distance' },
    { key: 'r', label: 'Right cable length' },
    { key: 'mass', label: 'Suspended mass' },
    { key: 'counterweight', label: 'Counterweight' },
  ] as const;

  sensitivityParameter: 'a' | 'r' | 'mass' | 'counterweight' = 'r';

  constructor() {
    this.loadMeasurements();
  }

  get inputError(): string | null {
    if (![this.a, this.r, this.mass, this.counterweight, this.gravity].every(Number.isFinite)) {
      return 'All laboratory parameters must be finite numbers.';
    }
    if (this.a <= this.r) {
      return 'Support distance a must be greater than cable length r.';
    }
    if (this.r <= 0 || this.mass <= 0 || this.counterweight <= 0 || this.gravity <= 0) {
      return 'Cable length, masses, and gravity must be greater than zero.';
    }
    return null;
  }

  get measurementContextKey(): string {
    return measurementStorageKey({
      a: this.a,
      r: this.r,
      mass: this.mass,
      gravity: this.gravity,
      includeHangers: this.includeHangers,
    });
  }

  setParameter(parameter: 'a' | 'r' | 'mass' | 'counterweight', value: unknown): void {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      return;
    }

    this[parameter] = numericValue;
    this.loadMeasurements();
  }

  setHangers(include: boolean): void {
    this.includeHangers = include;
    this.loadMeasurements();
  }

  setMeasurement(counterweight: number, value: unknown): void {
    const numericValue = value === '' || value === null ? null : Number(value);
    this.measurements[counterweight] =
      numericValue === null || (Number.isFinite(numericValue) && numericValue >= 0)
        ? numericValue
        : null;
    this.measurementStore.save(this.activeMeasurementKey, this.measurements);
  }

  private loadMeasurements(): void {
    this.activeMeasurementKey = this.measurementContextKey;
    this.measurements = {
      0.5: null,
      0.7: null,
      0.9: null,
      ...this.measurementStore.load(this.activeMeasurementKey),
    };
  }

  get experimentalResults() {
    return this.results.map((row) => {
      const measured = this.measurements[row.counterweight];
      const theoretical = row.h * 100;

      const valid = measured !== null && Number.isFinite(measured) && measured >= 0;

      return {
        counterweight: row.counterweight,
        theoretical,
        measured,
        absoluteError: valid ? absoluteError(measured!, theoretical) : null,
        relativeError: valid ? relativeError(measured!, theoretical) : null,
      };
    });
  }

  clearMeasurements(): void {
    this.measurements = {
      0.5: null,
      0.7: null,
      0.9: null,
    };
    this.measurementStore.clear(this.activeMeasurementKey);
  }

  get report() {
    return createEquilibrium2DReport(
      {
        a: this.a,
        r: this.r,
        mass: this.mass,
        gravity: this.gravity,
        includeHangers: this.includeHangers,
      },
      this.results,
      this.measurements,
    );
  }

  exportCsv(): string {
    return exportEquilibrium2DReportCsv(this.report);
  }

  downloadCsv(): void {
    const blob = new Blob([this.exportCsv()], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'equilibrium-2d-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  downloadFigure(): void {
    const svg =
      this.viewMode === 'free-body'
        ? document.querySelector<SVGSVGElement>('app-free-body-diagram svg')
        : document.querySelector<SVGSVGElement>('.figure-export-target');
    if (!svg) return;
    const copy = svg.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    const source = new XMLSerializer().serializeToString(copy);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1240;
      canvas.height = 1160;
      const context = canvas.getContext('2d');
      if (!context) return;
      context.fillStyle = '#f8fafc';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const link = document.createElement('a');
        link.download = `equilibrium-2d-${this.viewMode}.png`;
        const pngUrl = URL.createObjectURL(blob);
        link.href = pngUrl;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(pngUrl), 10_000);
      }, 'image/png');
    };
    image.onerror = () => undefined;
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  }

  get sensitivityResults() {
    const nominal = {
      a: this.a,
      r: this.r,
      mass: this.mass,
      counterweight: this.counterweight,
      gravity: this.gravity,
    };

    const reference = this.current.h;

    return [-5, 0, 5].map((variation) => {
      const modified = {
        ...nominal,
        [this.sensitivityParameter]: nominal[this.sensitivityParameter] * (1 + variation / 100),
      };

      modified.mass += this.hangerMass;
      modified.counterweight += this.hangerMass;

      // Reject invalid cable geometry
      if (modified.a <= modified.r) {
        return {
          variation,
          height: null,
          change: null,
        };
      }

      const result = solveEquilibrium2D(modified);

      return {
        variation,
        height: result.h * 100,
        change: percentageChange(reference, result.h),
      };
    });
  }

  get forces(): DiagramForce[] {
    const result = this.current;

    return [
      {
        label: 'T₁',
        fx: -result.leftTension * Math.cos(result.alpha),
        fy: result.leftTension * Math.sin(result.alpha),
        color: '#38bdf8',
      },
      {
        label: 'T₂',
        fx: result.rightTension * Math.cos(result.theta),
        fy: result.rightTension * Math.sin(result.theta),
        color: '#4ade80',
      },
      {
        label: 'W',
        fx: 0,
        fy: -result.weight,
        color: '#f87171',
      },
    ];
  }

  get hangerMass(): number {
    return this.includeHangers ? 0.05 : 0;
  }

  solve(counterweight: number) {
    return solveEquilibrium2D({
      a: this.a,
      r: this.r,
      mass: this.mass + this.hangerMass,
      counterweight: counterweight + this.hangerMass,
      gravity: this.gravity,
    });
  }

  get current() {
    return this.solve(this.counterweight);
  }

  get results() {
    return this.counterweights.map((mc) => ({
      counterweight: mc,
      ...this.solve(mc),
    }));
  }

  degrees(radians: number): number {
    return (radians * 180) / Math.PI;
  }

  // SVG coordinate system
  readonly leftX = 80;
  readonly rightX = 520;
  readonly supportY = 80;

  get scale(): number {
    return (this.rightX - this.leftX) / this.a;
  }

  get ringX(): number {
    return this.leftX + this.current.x * this.scale;
  }

  get ringY(): number {
    return this.supportY + this.current.h * this.scale;
  }

  reset(): void {
    this.a = 1.05;
    this.r = 0.6;
    this.mass = 0.5;
    this.counterweight = 0.5;
    this.includeHangers = false;
    this.clearMeasurements();
    this.sensitivityParameter = 'r';
  }
}
