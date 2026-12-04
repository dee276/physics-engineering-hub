import { Router } from '@angular/router';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Experiment } from '../../models/experiment.model';

@Component({
  selector: 'app-virtual-lab',
  imports: [],
  templateUrl: './virtual-lab.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './virtual-lab.scss',
})
export class VirtualLab {
  constructor(private router: Router) {}

  launchExperiment(id: string): void {
    if (id === 'static-equilibrium-2d') {
      this.router.navigate(['/virtual-lab/equilibrium-2d']);
    }
    if (id === 'static-equilibrium-3d') {
      this.router.navigate(['/virtual-lab/equilibrium-3d']);
    }
  }
  readonly experiments: Experiment[] = [
    {
      id: 'static-equilibrium-2d',
      title: '2D Static Equilibrium',
      description: 'Forces, cable tensions and equilibrium.',
      course: 'ING150',
      dimension: '2D',
      category: 'statics',
      status: 'available',
    },
    {
      id: 'static-equilibrium-3d',
      title: '3D Static Equilibrium',
      description: 'Spatial forces and moments.',
      course: 'ING150',
      dimension: '3D',
      category: 'statics',
      status: 'available',
    },
    {
      id: 'friction',
      title: 'Friction & Inclined Planes',
      description: 'Static and kinetic friction.',
      course: 'ING150',
      dimension: '2D',
      category: 'statics',
      status: 'planned',
    },
    {
      id: 'kinematics',
      title: 'Particle Kinematics',
      description: 'Position, velocity and acceleration.',
      course: 'ING150',
      dimension: '2D',
      category: 'dynamics',
      status: 'planned',
    },
  ];
}
