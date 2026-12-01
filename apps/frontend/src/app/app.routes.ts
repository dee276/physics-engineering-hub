import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard').then(({ Dashboard }) => Dashboard),
  },
  {
    path: 'virtual-lab',
    loadComponent: () =>
      import('./features/virtual-lab/virtual-lab').then(({ VirtualLab }) => VirtualLab),
  },
  {
    path: 'problem-solver',
    loadComponent: () =>
      import('./features/problem-solver/problem-solver').then(({ ProblemSolver }) => ProblemSolver),
  },
  {
    path: 'sandbox',
    loadComponent: () => import('./features/sandbox/sandbox').then(({ Sandbox }) => Sandbox),
  },
  {
    path: 'concepts',
    loadComponent: () => import('./features/concepts/concepts').then(({ Concepts }) => Concepts),
  },
  {
    path: 'training',
    loadComponent: () => import('./features/training/training').then(({ Training }) => Training),
  },
  {
    path: 'reports',
    loadComponent: () => import('./features/reports/reports').then(({ Reports }) => Reports),
  },
  {
    path: 'ti-nspire',
    loadComponent: () => import('./features/ti-nspire/ti-nspire').then(({ TiNspire }) => TiNspire),
  },
  {
    path: 'settings',
    loadComponent: () => import('./features/settings/settings').then(({ Settings }) => Settings),
  },
  {
    path: 'virtual-lab/equilibrium-2d',
    loadComponent: () =>
      import('./features/virtual-lab/equilibrium-2d/equilibrium-2d').then(
        ({ Equilibrium2d }) => Equilibrium2d,
      ),
  },
  {
    path: 'virtual-lab/equilibrium-3d',
    loadComponent: () =>
      import('./features/virtual-lab/equilibrium-3d/equilibrium-3d').then(
        ({ Equilibrium3D }) => Equilibrium3D,
      ),
  },
  { path: '**', redirectTo: '' },
];
