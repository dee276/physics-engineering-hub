import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

export interface DiagramForce {
  label: string;
  fx: number;
  fy: number;
  color: string;
}

@Component({
  selector: 'app-free-body-diagram',
  imports: [],
  templateUrl: './free-body-diagram.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './free-body-diagram.scss',
})
export class FreeBodyDiagram {
  @Input() forces: DiagramForce[] = [];

  readonly originX = 300;
  readonly originY = 200;

  magnitude(force: DiagramForce): number {
    return Math.hypot(force.fx, force.fy);
  }

  get scale(): number {
    const maxForce = Math.max(1, ...this.forces.map((f) => this.magnitude(f)));

    return 145 / maxForce;
  }

  endX(force: DiagramForce): number {
    return this.originX + force.fx * this.scale;
  }

  endY(force: DiagramForce): number {
    return this.originY - force.fy * this.scale;
  }

  get sumFx(): number {
    return this.forces.reduce((sum, f) => sum + f.fx, 0);
  }

  get sumFy(): number {
    return this.forces.reduce((sum, f) => sum + f.fy, 0);
  }

  get residual(): number {
    return Math.hypot(this.sumFx, this.sumFy);
  }

  get isEquilibrium(): boolean {
    return this.forces.length > 0 && this.residual < 1e-6;
  }

  format(value: number): string {
    return Math.abs(value) < 1e-6 ? '0.000' : value.toFixed(3);
  }
}
