import { Component, ChangeDetectionStrategy } from '@angular/core';
import { createTiNspireEquilibrium3DCasText } from '../../simulation/reports/equilibrium-3d-report';
import { Vector3 } from '../../simulation/math/vector3';

@Component({
  selector: 'app-ti-nspire',
  imports: [],
  templateUrl: './ti-nspire.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ti-nspire.scss',
})
export class TiNspire {
  copied = false;
  copyStatus = '';
  readonly casText = createTiNspireEquilibrium3DCasText({
    a: new Vector3(0.8, 0.05, 0.24),
    dPoint: new Vector3(0, 0, 1),
    ob: 0.8,
    ba: 0.6,
    oc: 0.5,
    loadMass: 0.5,
    ruleMass: 0.125,
    counterweight: 0.5,
    gravity: 9.81,
    ruleCenterDistance: 0.4,
  });
  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.casText);
      this.copied = true;
      this.copyStatus = 'CAS text copied to the clipboard.';
    } catch {
      this.copied = false;
      this.copyStatus = 'Clipboard unavailable. Select and copy the CAS text manually.';
    }
  }
}
