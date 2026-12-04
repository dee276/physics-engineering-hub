import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ForceInput,
  constantAcceleration,
  equilibrium2D,
  momentResultant,
  newtonsSecondLaw,
  resultant,
} from '../../simulation/problem-solving/calculations';
import { Vector3 } from '../../simulation/math/vector3';

interface EditableForce {
  label: string;
  fx: number;
  fy: number;
  pointX: number;
  pointY: number;
}

@Component({
  selector: 'app-problem-solver',
  imports: [FormsModule, RouterLink],
  templateUrl: './problem-solver.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './problem-solver.scss',
})
export class ProblemSolver {
  forces: EditableForce[] = [{ label: 'Applied force', fx: 10, fy: 0, pointX: 0, pointY: 0 }];
  aboutX = 0;
  aboutY = 0;
  initialVelocity = 0;
  acceleration = 9.81;
  time = 1;
  mass = 1;
  readonly examples = ['A horizontal force pair', 'Constant acceleration', "Newton's second law"];

  get forceInputs(): ForceInput[] {
    return this.forces.map((item) => ({
      label: item.label,
      point: new Vector3(item.pointX, item.pointY, 0),
      force: new Vector3(item.fx, item.fy, 0),
    }));
  }
  get resultant(): Vector3 {
    return resultant(this.forceInputs);
  }
  get moment(): Vector3 {
    return momentResultant(this.forceInputs, new Vector3(this.aboutX, this.aboutY, 0));
  }
  get isEquilibrium(): boolean {
    return equilibrium2D(this.forceInputs, 1e-6, new Vector3(this.aboutX, this.aboutY, 0));
  }

  addForce(): void {
    this.forces = [
      ...this.forces,
      { label: `Force ${this.forces.length + 1}`, fx: 0, fy: 0, pointX: 0, pointY: 0 },
    ];
  }

  removeForce(index: number): void {
    if (this.forces.length <= 1) return;
    this.forces = this.forces.filter((_, current) => current !== index);
  }

  resetForces(): void {
    this.forces = [{ label: 'Applied force', fx: 10, fy: 0, pointX: 0, pointY: 0 }];
  }

  forceEquation(axis: 'x' | 'y'): string {
    const terms = this.forces.map((item) => item[axis === 'x' ? 'fx' : 'fy'].toFixed(3));
    return `${terms.join(' + ')} = ${(axis === 'x' ? this.resultant.x : this.resultant.y).toFixed(3)}`;
  }

  diagramPoint(item: ForceInput): { x: number; y: number } {
    return { x: 160 + item.point.x * 30, y: 110 - item.point.y * 30 };
  }

  diagramEndpoint(item: ForceInput): { x: number; y: number } {
    const point = this.diagramPoint(item);
    return { x: point.x + item.force.x * 4, y: point.y - item.force.y * 4 };
  }
  get dynamics() {
    return constantAcceleration(this.initialVelocity, this.acceleration, this.time);
  }
  get newtonForce(): Vector3 {
    return newtonsSecondLaw(this.mass, new Vector3(this.acceleration, 0, 0));
  }
}
