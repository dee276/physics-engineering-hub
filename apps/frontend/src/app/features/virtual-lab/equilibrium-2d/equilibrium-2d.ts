import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FreeBodyDiagram, DiagramForce } from '../../../shared/free-body-diagram/free-body-diagram';
import { solveEquilibrium2D } from '../../../simulation/mechanics/statics/equilibrium-2d';
import {
  absoluteError,
  relativeError,
  percentageChange,
} from '../../../simulation/analysis/experimental-analysis';

@Component({
  selector: 'app-equilibrium-two-d',
  imports: [FormsModule, FreeBodyDiagram],
  templateUrl: './equilibrium-2d.html',
  styleUrl: './equilibrium-2d.scss',
})
export class Equilibrium2d {
  a = 1.05;
  r = 0.6;

  mass = 0.5;
  counterweight = 0.5;

  gravity = 9.81;
  includeHangers = false;

  readonly counterweights = [0.5, 0.7, 0.9];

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
