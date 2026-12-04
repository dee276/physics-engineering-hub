import { Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Vector3 } from '../../../simulation/math/vector3';
import {
  Equilibrium3DInput,
  Equilibrium3DResult,
  solveEquilibrium3D,
} from '../../../simulation/mechanics/statics/equilibrium-3d';
import {
  createEquilibrium3DReport,
  createTiNspireEquilibrium3DCasText,
  exportEquilibrium3DReportCsv,
} from '../../../simulation/reports/equilibrium-3d-report';
import {
  equilibrium3DStorageKey,
  Equilibrium3DMeasurementStore,
} from '../../../simulation/measurements/equilibrium-3d-store';
import {
  Equilibrium3DCameraPreset,
  Equilibrium3DViewMode,
  Equilibrium3DViewport,
} from './equilibrium-3d-viewport';

type SensitivityParameter = 'ba' | 'oc' | 'ruleCenterDistance';

@Component({
  selector: 'app-equilibrium-three-d',
  imports: [FormsModule, Equilibrium3DViewport],
  templateUrl: './equilibrium-3d.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './equilibrium-3d.scss',
})
export class Equilibrium3D {
  @ViewChild(Equilibrium3DViewport) private viewport?: Equilibrium3DViewport;
  viewMode: Equilibrium3DViewMode = 'apparatus';
  ax = 0.8;
  ay = 0.05;
  az = 0.24;
  dx = 0;
  dy = 0;
  dz = 1;
  ob = 0.8;
  ba = 0.6;
  oc = 0.5;
  ruleCenterDistance = 0.4;
  loadMass = 0.5;
  ruleMass = 0.125;
  gravity = 9.81;
  loadHanger = false;
  counterweightHanger = false;
  counterweight = 0.5;
  readonly counterweights = [0.5, 0.7, 0.9];
  sensitivityParameter: SensitivityParameter = 'ba';
  selectedBranchIndex = 0;
  measurements: Record<number, number | null> = { 0.5: null, 0.7: null, 0.9: null };
  private readonly store = new Equilibrium3DMeasurementStore();
  private activeKey = '';

  constructor() {
    this.loadMeasurements();
  }

  get input(): Equilibrium3DInput {
    return {
      a: new Vector3(this.ax, this.ay, this.az),
      dPoint: new Vector3(this.dx, this.dy, this.dz),
      ob: this.ob,
      ba: this.ba,
      oc: this.oc,
      loadMass: this.loadMass + (this.loadHanger ? 0.05 : 0),
      ruleMass: this.ruleMass,
      counterweight: this.counterweight + (this.counterweightHanger ? 0.05 : 0),
      gravity: this.gravity,
      ruleCenterDistance: this.ruleCenterDistance,
    };
  }

  solve(counterweight = this.counterweight): Equilibrium3DResult {
    const original = this.counterweight;
    this.counterweight = counterweight;
    const result = solveEquilibrium3D(this.input);
    this.counterweight = original;
    return result;
  }

  get current(): Equilibrium3DResult {
    return this.solve();
  }
  get branch() {
    const result = this.current;
    return result.branches[this.selectedBranchIndex] ?? result.nominal;
  }

  selectBranch(index: number): void {
    this.selectedBranchIndex = Math.max(0, Math.floor(index));
  }
  get inputError(): string | null {
    return this.current.status === 'invalid-input' ? this.current.message : null;
  }

  get setupKey(): string {
    return equilibrium3DStorageKey({
      aX: this.ax,
      aY: this.ay,
      aZ: this.az,
      dX: this.dx,
      dY: this.dy,
      dZ: this.dz,
      ob: this.ob,
      ba: this.ba,
      oc: this.oc,
      ruleCenterDistance: this.ruleCenterDistance,
      loadMass: this.loadMass,
      ruleMass: this.ruleMass,
      gravity: this.gravity,
      loadHanger: this.loadHanger,
      counterweightHanger: this.counterweightHanger,
    });
  }

  private loadMeasurements(): void {
    this.activeKey = this.setupKey;
    this.measurements = { 0.5: null, 0.7: null, 0.9: null, ...this.store.load(this.activeKey) };
  }

  refreshSetup(): void {
    this.loadMeasurements();
  }

  setMeasurement(counterweight: number, value: unknown): void {
    const numeric = value === '' || value === null ? null : Number(value);
    this.measurements[counterweight] =
      numeric === null || (Number.isFinite(numeric) && numeric >= 0) ? numeric : null;
    this.store.save(this.activeKey, this.measurements);
  }

  clearMeasurements(): void {
    this.measurements = { 0.5: null, 0.7: null, 0.9: null };
    this.store.clear(this.activeKey);
  }

  get rows() {
    return this.counterweights.map((counterweight) => {
      const result = this.solve(counterweight);
      const measured = this.measurements[counterweight] ?? null;
      const theoretical = result.nominal?.height ?? null;
      return {
        counterweight,
        result,
        measured,
        theoretical,
        absoluteError:
          measured !== null && theoretical !== null ? Math.abs(measured - theoretical) : null,
        relativeError:
          measured !== null && theoretical
            ? (Math.abs(measured - theoretical) / theoretical) * 100
            : null,
      };
    });
  }

  get sensitivityResults() {
    const baseline = this.input;
    const reference = this.current.nominal?.height ?? null;
    return [-5, 0, 5].map((variation) => {
      const modified = {
        ...baseline,
        [this.sensitivityParameter]: baseline[this.sensitivityParameter] * (1 + variation / 100),
      };
      const result = solveEquilibrium3D(modified);
      const height = result.nominal?.height ?? null;
      return {
        variation,
        height,
        change: reference && height !== null ? ((height - reference) / reference) * 100 : null,
        status: result.status,
      };
    });
  }

  get report() {
    return createEquilibrium3DReport(
      this.input,
      this.rows.map((row) => ({ counterweight: row.counterweight, result: row.result })),
      this.measurements,
    );
  }

  downloadCsv(): void {
    const blob = new Blob([exportEquilibrium3DReportCsv(this.report)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'equilibrium-3d-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  downloadFigure(): void {
    this.viewport?.exportPng(`equilibrium-3d-${this.viewMode}.png`);
  }

  resetCamera(): void {
    this.viewport?.resetCamera();
  }

  fitCamera(): void {
    this.viewport?.fitToView();
  }

  setCameraPreset(preset: Equilibrium3DCameraPreset): void {
    this.viewport?.setCameraPreset(preset);
  }

  get casText(): string {
    return createTiNspireEquilibrium3DCasText(this.input);
  }

  reset(): void {
    this.ax = 0.8;
    this.ay = 0.05;
    this.az = 0.24;
    this.dx = 0;
    this.dy = 0;
    this.dz = 1;
    this.ob = 0.8;
    this.ba = 0.6;
    this.oc = 0.5;
    this.ruleCenterDistance = 0.4;
    this.loadMass = 0.5;
    this.ruleMass = 0.125;
    this.gravity = 9.81;
    this.loadHanger = false;
    this.counterweightHanger = false;
    this.counterweight = 0.5;
    this.sensitivityParameter = 'ba';
    this.selectedBranchIndex = 0;
    this.viewMode = 'apparatus';
    this.clearMeasurements();
    this.loadMeasurements();
  }
}
