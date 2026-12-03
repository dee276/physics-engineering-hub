import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Equilibrium3DBranch } from '../../../simulation/mechanics/statics/equilibrium-3d';
import { Vector3 } from '../../../simulation/math/vector3';

export type Equilibrium3DViewMode = 'apparatus' | 'geometry' | 'free-body';

export interface Equilibrium3DCameraState {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  zoom: number;
  target: THREE.Vector3;
}

export function captureEquilibrium3DCameraState(
  camera: THREE.PerspectiveCamera,
  controls: Pick<OrbitControls, 'target'>,
): Equilibrium3DCameraState {
  return {
    position: camera.position.clone(),
    quaternion: camera.quaternion.clone(),
    zoom: camera.zoom,
    target: controls.target.clone(),
  };
}

export function restoreEquilibrium3DCameraState(
  camera: THREE.PerspectiveCamera,
  controls: Pick<OrbitControls, 'target'>,
  state: Equilibrium3DCameraState,
): void {
  camera.position.copy(state.position);
  camera.quaternion.copy(state.quaternion);
  camera.zoom = state.zoom;
  controls.target.copy(state.target);
  camera.updateProjectionMatrix();
}

@Component({
  selector: 'app-equilibrium-3d-viewport',
  imports: [],
  template: '<div #viewport class="viewport" role="img" aria-label="3D equilibrium apparatus"></div>',
  styleUrl: './equilibrium-3d-viewport.scss',
})
export class Equilibrium3DViewport implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('viewport') private viewport!: ElementRef<HTMLDivElement>;
  @Input() branch: Equilibrium3DBranch | null = null;
  @Input() aPoint = new Vector3(0.8, 0.05, 0.24);
  @Input() dPoint = new Vector3(0, 0, 1);
  @Input() mode: Equilibrium3DViewMode = 'apparatus';

  private readonly group = new THREE.Group();
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private resizeObserver!: ResizeObserver;
  private hasInitialFit = false;

  ngAfterViewInit(): void {
    const container = this.viewport.nativeElement;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1120);
    this.camera = new THREE.PerspectiveCamera(52, 1, 0.01, 100);
    this.camera.up.set(0, 1, 0);
    this.camera.position.set(1.8, 1.8, 2.3);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, -0.15, 0);
    // Keep OrbitControls state deterministic so scene rebuilds cannot replay a stale
    // damping delta after restoring a user-selected camera viewpoint.
    this.controls.enableDamping = false;
    this.scene.add(new THREE.HemisphereLight(0xc7d2fe, 0x111827, 2.2));
    const light = new THREE.DirectionalLight(0xffffff, 2.6);
    light.position.set(2, 4, 3);
    this.scene.add(light, this.group, new THREE.AxesHelper(1.2));
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.renderBranch();
    this.renderer.setAnimationLoop(() => {
      this.controls.update();
      this.updateCameraStateAttribute();
      this.renderer.render(this.scene, this.camera);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['branch'] || changes['aPoint'] || changes['dPoint'] || changes['mode']) && this.scene) {
      this.renderBranch();
    }
  }

  private resize(): void {
    if (!this.renderer || !this.camera) return;
    const element = this.viewport.nativeElement;
    const width = Math.max(element.clientWidth, 1);
    const height = Math.max(element.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private updateCameraStateAttribute(): void {
    const values = [
      this.camera.position.x,
      this.camera.position.y,
      this.camera.position.z,
      this.camera.quaternion.x,
      this.camera.quaternion.y,
      this.camera.quaternion.z,
      this.camera.quaternion.w,
      this.camera.zoom,
      this.controls.target.x,
      this.controls.target.y,
      this.controls.target.z,
    ];
    this.viewport.nativeElement.dataset['cameraState'] = values.map((value) => value.toFixed(6)).join(',');
  }

  private toThree(vector: Vector3): THREE.Vector3 {
    return new THREE.Vector3(vector.x, vector.y, vector.z);
  }

  private addPoint(position: Vector3, color: number, radius = 0.045): void {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 20, 14),
      new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.15 }),
    );
    mesh.position.copy(this.toThree(position));
    this.group.add(mesh);
  }

  private addCylinderBetween(from: THREE.Vector3, to: THREE.Vector3, radius: number, color: number): void {
    const direction = to.clone().sub(from);
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, direction.length(), 16),
      new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.35 }),
    );
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    this.group.add(mesh);
  }

  private addBoxBetween(from: THREE.Vector3, to: THREE.Vector3, width: number, depth: number, color: number): void {
    const direction = to.clone().sub(from);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, direction.length(), depth),
      new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.62 }),
    );
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    this.group.add(mesh);
  }

  private addCable(from: Vector3, to: Vector3, color: number, dashed = false): void {
    const geometry = new THREE.BufferGeometry().setFromPoints([this.toThree(from), this.toThree(to)]);
    const material = dashed
      ? new THREE.LineDashedMaterial({ color, dashSize: 0.035, gapSize: 0.02 })
      : new THREE.LineBasicMaterial({ color });
    const line = new THREE.Line(geometry, material);
    if (dashed) line.computeLineDistances();
    this.group.add(line);
  }

  private addLabel(text: string, position: Vector3, color = '#f8fafc'): void {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.font = 'bold 28px sans-serif';
    context.fillStyle = color;
    context.textAlign = 'center';
    context.fillText(text, 128, 40);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthTest: false,
    }));
    sprite.position.copy(this.toThree(position));
    sprite.scale.set(0.28, 0.07, 1);
    this.group.add(sprite);
  }

  private addGraduations(from: Vector3, to: Vector3): void {
    const start = this.toThree(from);
    const endpoint = this.toThree(to);
    const direction = endpoint.clone().sub(start).normalize();
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    for (let index = 1; index < 10; index += 1) {
      const mark = new THREE.Mesh(
        new THREE.BoxGeometry(index % 5 === 0 ? 0.052 : 0.032, 0.006, 0.004),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc }),
      );
      mark.position.copy(start).add(direction.clone().multiplyScalar(endpoint.distanceTo(start) * index / 10));
      mark.quaternion.copy(rotation);
      this.group.add(mark);
    }
  }

  private addMass(position: Vector3, color: number): void {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.11, 24),
      new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.25 }),
    );
    mesh.position.copy(this.toThree(position));
    this.group.add(mesh);
    this.addCylinderBetween(
      this.toThree(new Vector3(position.x, position.y + 0.055, position.z)),
      this.toThree(new Vector3(position.x, position.y + 0.075, position.z)),
      0.012,
      color,
    );
  }

  private addArrow(origin: Vector3, value: Vector3, color: number): void {
    const length = value.magnitude();
    if (length <= 1e-8) return;
    this.group.add(new THREE.ArrowHelper(
      this.toThree(value.normalize()),
      this.toThree(origin),
      Math.min(length * 0.035, 0.9),
      color,
      0.1,
      0.055,
    ));
  }

  private clearModel(): void {
    this.group.traverse((object) => {
      const renderable = object as THREE.Mesh | THREE.Line | THREE.Sprite;
      if ('geometry' in renderable && renderable.geometry) renderable.geometry.dispose();
      if ('material' in renderable && renderable.material) {
        const materials = Array.isArray(renderable.material) ? renderable.material : [renderable.material];
        for (const material of materials) {
          if ('map' in material && material.map) (material.map as THREE.Texture).dispose();
          material.dispose();
        }
      }
    });
    this.group.clear();
  }

  private addApparatus(origin: Vector3, a: Vector3, d: Vector3, branch: Equilibrium3DBranch): void {
    const b = branch.b;
    const c = branch.c;
    const g = branch.g;
    this.addBoxBetween(this.toThree(origin), this.toThree(b), 0.07, 0.018, 0xb8c4d2);
    this.addGraduations(origin, b);
    this.addPoint(origin, 0xf8fafc, 0.032);
    this.addPoint(b, 0xfbbf24, 0.028);
    this.addPoint(a, 0x60a5fa, 0.026);
    this.addPoint(d, 0x4ade80, 0.026);
    this.addPoint(c, 0x38bdf8, 0.024);
    this.addPoint(g, 0xa78bfa, 0.022);
    this.addCylinderBetween(this.toThree(origin), this.toThree(new Vector3(0, -0.12, 0)), 0.018, 0x64748b);
    this.addBoxBetween(this.toThree(new Vector3(a.x, a.y, a.z)), this.toThree(new Vector3(a.x, a.y + 0.22, a.z)), 0.035, 0.035, 0x475569);
    this.addBoxBetween(this.toThree(new Vector3(d.x, d.y, d.z)), this.toThree(new Vector3(d.x, d.y + 0.22, d.z)), 0.035, 0.035, 0x475569);
    this.addBoxBetween(this.toThree(new Vector3(a.x, a.y + 0.22, a.z)), this.toThree(new Vector3(d.x, d.y + 0.22, d.z)), 0.035, 0.035, 0x475569);
    this.addCable(b, a, 0x38bdf8);
    this.addCable(b, d, 0x4ade80);
    this.addCable(c, new Vector3(c.x, c.y - 0.2, c.z), 0xf87171);
    this.addCable(d, new Vector3(d.x, d.y - 0.24, d.z), 0x4ade80);
    this.addMass(new Vector3(c.x, c.y - 0.27, c.z), 0xf87171);
    this.addMass(new Vector3(d.x, d.y - 0.31, d.z), 0xa78bfa);
    this.addCylinderBetween(this.toThree(d), this.toThree(new Vector3(d.x, d.y + 0.16, d.z)), 0.018, 0x4ade80);
    const pulley = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 }),
    );
    pulley.position.copy(this.toThree(d));
    this.group.add(pulley);
    const groove = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.012, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.25 }),
    );
    groove.position.copy(this.toThree(d));
    this.group.add(groove);
    for (const [position, color, label] of [
      [origin, '#f8fafc', 'O'], [a, '#60a5fa', 'A'], [b, '#fbbf24', 'B'],
      [c, '#38bdf8', 'C'], [d, '#4ade80', 'D'], [g, '#c4b5fd', 'G'],
    ] as const) this.addLabel(label, new Vector3(position.x, position.y + 0.09, position.z), color);
    this.addLabel('X', new Vector3(1.28, 0, 0), '#f87171');
    this.addLabel('Y ↑', new Vector3(0, 1.28, 0), '#4ade80');
    this.addLabel('Z', new Vector3(0, 0, 1.28), '#60a5fa');
  }

  private addGeometry(origin: Vector3, a: Vector3, d: Vector3, branch: Equilibrium3DBranch): void {
    this.addApparatus(origin, a, d, branch);
    const height = Math.abs(branch.b.y);
    this.addCable(new Vector3(branch.b.x, 0, branch.b.z), branch.b, 0xfbbf24, true);
    this.addCable(new Vector3(0, 0, 0), new Vector3(branch.b.x, 0, branch.b.z), 0xfbbf24, true);
    this.addLabel(`h = ${height.toFixed(3)} m`, new Vector3(branch.b.x + 0.16, branch.b.y / 2, branch.b.z), '#fbbf24');
    this.addLabel(`OB = ${branch.b.magnitude().toFixed(3)} m`, new Vector3(branch.b.x / 2, branch.b.y / 2 + 0.1, branch.b.z / 2), '#e2e8f0');
    this.addLabel(`AB = ${a.subtract(branch.b).magnitude().toFixed(3)} m`, new Vector3((a.x + branch.b.x) / 2, (a.y + branch.b.y) / 2 + 0.1, (a.z + branch.b.z) / 2), '#38bdf8');
  }

  private addFreeBody(branch: Equilibrium3DBranch): void {
    const origin = new Vector3(0, 0, 0);
    this.addPoint(branch.b, 0xfbbf24, 0.075);
    this.addArrow(branch.b, branch.forces.fba, 0x38bdf8);
    this.addArrow(branch.b, branch.forces.fbd, 0x4ade80);
    this.addArrow(branch.c, branch.forces.fc, 0xf87171);
    this.addArrow(branch.g, branch.forces.fg, 0xa78bfa);
    this.addArrow(origin, branch.reaction, 0xf8fafc);
    this.addLabel('FBA', new Vector3(branch.b.x + 0.1, branch.b.y + 0.1, branch.b.z), '#38bdf8');
    this.addLabel('FBD', new Vector3(branch.b.x - 0.1, branch.b.y + 0.1, branch.b.z), '#4ade80');
    this.addLabel('FC / FG', new Vector3(branch.c.x, branch.c.y - 0.1, branch.c.z), '#f87171');
    this.addLabel('RO', new Vector3(branch.reaction.x * 0.12, branch.reaction.y * 0.12 + 0.08, branch.reaction.z * 0.12), '#f8fafc');
  }

  private renderBranch(): void {
    const cameraState = this.hasInitialFit
      ? captureEquilibrium3DCameraState(this.camera, this.controls)
      : null;
    this.clearModel();
    if (!this.branch) {
      this.hasInitialFit = true;
      if (cameraState) restoreEquilibrium3DCameraState(this.camera, this.controls, cameraState);
      return;
    }
    const origin = new Vector3(0, 0, 0);
    if (this.mode === 'free-body') this.addFreeBody(this.branch);
    else if (this.mode === 'geometry') this.addGeometry(origin, this.aPoint, this.dPoint, this.branch);
    else this.addApparatus(origin, this.aPoint, this.dPoint, this.branch);
    if (cameraState) {
      restoreEquilibrium3DCameraState(this.camera, this.controls, cameraState);
    } else {
      this.fitToView();
    }
    this.hasInitialFit = true;
  }

  resetCamera(): void {
    this.fitToView();
  }

  fitToView(): void {
    if (!this.camera || !this.controls || !this.branch) return;
    const points = [
      new Vector3(0, 0, 0),
      this.aPoint,
      this.branch.b,
      this.branch.c,
      this.branch.g,
      this.dPoint,
    ];
    const extent = Math.max(...points.map((point) => point.magnitude()), 1);
    this.controls.target.set(0, -extent * 0.2, 0);
    this.camera.position.set(extent * 1.8, extent * 1.45, extent * 2.0);
    this.camera.zoom = 1;
    this.camera.lookAt(this.controls.target);
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.hasInitialFit = true;
  }

  exportPng(filename = 'equilibrium-3d-figure.png'): void {
    if (!this.renderer) return;
    this.renderer.render(this.scene, this.camera);
    const link = document.createElement('a');
    link.download = filename;
    link.href = this.renderer.domElement.toDataURL('image/png');
    link.click();
  }

  ngOnDestroy(): void {
    this.renderer?.setAnimationLoop(null);
    this.controls?.dispose();
    this.resizeObserver?.disconnect();
    this.clearModel();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}
