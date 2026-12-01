import { Component } from '@angular/core';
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

@Component({
  selector: 'app-problem-solver',
  imports: [FormsModule, RouterLink],
  templateUrl: './problem-solver.html',
  styleUrl: './problem-solver.scss',
})
export class ProblemSolver {
  fx = 10;
  fy = 0;
  pointX = 0;
  pointY = 0;
  aboutX = 0;
  aboutY = 0;
  initialVelocity = 0;
  acceleration = 9.81;
  time = 1;
  mass = 1;
  readonly examples = ['A horizontal force pair', 'Constant acceleration', "Newton's second law"];

  get forceInputs(): ForceInput[] {
    return [
      {
        label: 'Applied force',
        point: new Vector3(this.pointX, this.pointY, 0),
        force: new Vector3(this.fx, this.fy, 0),
      },
      {
        label: 'Balancing force',
        point: new Vector3(this.pointX, this.pointY, 0),
        force: new Vector3(-this.fx, -this.fy, 0),
      },
    ];
  }
  get resultant(): Vector3 {
    return resultant(this.forceInputs);
  }
  get moment(): Vector3 {
    return momentResultant(this.forceInputs, new Vector3(this.aboutX, this.aboutY, 0));
  }
  get isEquilibrium(): boolean {
    return equilibrium2D(this.forceInputs);
  }
  get dynamics() {
    return constantAcceleration(this.initialVelocity, this.acceleration, this.time);
  }
  get newtonForce(): Vector3 {
    return newtonsSecondLaw(this.mass, new Vector3(this.acceleration, 0, 0));
  }
}
