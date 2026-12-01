import { Equilibrium2d } from './features/virtual-lab/equilibrium-2d/equilibrium-2d';
import { Equilibrium3D } from './features/virtual-lab/equilibrium-3d/equilibrium-3d';
import { Routes } from '@angular/router';

import { Dashboard } from './features/dashboard/dashboard';
import { VirtualLab } from './features/virtual-lab/virtual-lab';
import { ProblemSolver } from './features/problem-solver/problem-solver';
import { Sandbox } from './features/sandbox/sandbox';
import { Concepts } from './features/concepts/concepts';
import { Training } from './features/training/training';
import { Reports } from './features/reports/reports';
import { TiNspire } from './features/ti-nspire/ti-nspire';
import { Settings } from './features/settings/settings';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'virtual-lab', component: VirtualLab },
  { path: 'problem-solver', component: ProblemSolver },
  { path: 'sandbox', component: Sandbox },
  { path: 'concepts', component: Concepts },
  { path: 'training', component: Training },
  { path: 'reports', component: Reports },
  { path: 'ti-nspire', component: TiNspire },
  { path: 'settings', component: Settings },
  { path: 'virtual-lab/equilibrium-2d', component: Equilibrium2d },
  { path: 'virtual-lab/equilibrium-3d', component: Equilibrium3D },
  { path: '**', redirectTo: '' },
];
