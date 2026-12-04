import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PhysicsViewport } from '../../shared/physics-viewport/physics-viewport';

import { Vector3 } from '../../simulation/math/vector3';

import { Force } from '../../simulation/mechanics/force';

@Component({
  selector: 'app-sandbox',
  imports: [PhysicsViewport, FormsModule],
  templateUrl: './sandbox.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './sandbox.scss',
})
export class Sandbox {
  pointA = new Vector3(0, 0, 0);
  pointB = new Vector3(3, 2, 2);

  forceMagnitude = 100;

  readonly axes = ['x', 'y', 'z'] as const;

  updatePoint(point: 'A' | 'B', axis: 'x' | 'y' | 'z', value: number): void {
    if (!Number.isFinite(value)) {
      return;
    }

    const current = point === 'A' ? this.pointA : this.pointB;

    const updated = new Vector3(
      axis === 'x' ? value : current.x,
      axis === 'y' ? value : current.y,
      axis === 'z' ? value : current.z,
    );

    if (point === 'A') {
      this.pointA = updated;
    } else {
      this.pointB = updated;
    }
  }

  get vectorAB(): Vector3 {
    return Vector3.between(this.pointA, this.pointB);
  }

  get unitVector(): Vector3 | null {
    return this.vectorAB.magnitude() > 0 ? this.vectorAB.normalize() : null;
  }

  get force(): Force | null {
    if (this.vectorAB.magnitude() === 0) {
      return null;
    }

    return Force.fromPoints(this.pointA, this.pointB, this.forceMagnitude);
  }

  get moment(): Vector3 | null {
    return this.force?.momentAbout(new Vector3(0, 0, 0)) ?? null;
  }

  format(v: Vector3 | null): string {
    if (!v) {
      return 'Undefined';
    }

    return `(${v.x.toFixed(3)},
             ${v.y.toFixed(3)},
             ${v.z.toFixed(3)})`;
  }

  reset(): void {
    this.pointA = new Vector3(0, 0, 0);
    this.pointB = new Vector3(3, 2, 2);
    this.forceMagnitude = 100;
  }
}
