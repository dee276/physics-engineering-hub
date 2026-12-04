import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PhysicsModule {
  title: string;
  description: string;
  route: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  readonly modules: PhysicsModule[] = [
    {
      title: 'Virtual Laboratory',
      description: 'Conduct interactive physics experiments.',
      route: '/virtual-lab',
    },
    {
      title: 'Problem Solver',
      description: 'Solve engineering problems step by step.',
      route: '/problem-solver',
    },
    {
      title: 'Physics Sandbox',
      description: 'Build and simulate physical systems.',
      route: '/sandbox',
    },
    {
      title: 'Concept Visualizer',
      description: 'Visualize mathematical and physical concepts.',
      route: '/concepts',
    },
    {
      title: 'Training Center',
      description: 'Practice and develop your physics skills.',
      route: '/training',
    },
    {
      title: 'TI-Nspire Integration',
      description: 'Copy an unverified CAS scaffold for scientific workflows.',
      route: '/ti-nspire',
    },
    {
      title: 'Reports',
      description: 'Review locally stored observations without inventing measurements.',
      route: '/reports',
    },
  ];
}
