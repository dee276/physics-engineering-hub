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
export type Equilibrium3DCameraPreset = 'front' | 'side' | 'top' | 'isometric';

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

export function applyEquilibrium3DCameraPreset(
  camera: THREE.PerspectiveCamera,
  controls: Pick<OrbitControls, 'target' | 'update'>,
  extent: number,
  preset: Equilibrium3DCameraPreset,
): void {
  const target = new THREE.Vector3(0, -extent * 0.2, 0);
  const distance = extent * 2.4;
  const positions: Record<Equilibrium3DCameraPreset, THREE.Vector3> = {
    front: new THREE.Vector3(0, target.y, distance),
    side: new THREE.Vector3(distance, target.y, 0),
    top: new THREE.Vector3(0, target.y + distance, 0.001),
    isometric: new THREE.Vector3(extent * 1.8, extent * 1.45, extent * 2.0),
  };
  camera.position.copy(positions[preset]);
  controls.target.copy(target);
  camera.zoom = 1;
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  controls.update();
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

  private addRing(position: THREE.Vector3, axis: THREE.Vector3, radius: number, tube: number, color: number): void {
    const normal = axis.clone().normalize();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, tube, 12, 32),
      new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.72 }),
    );
    ring.position.copy(position);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    this.group.add(ring);
  }

  private addPulley(position: THREE.Vector3, incoming: THREE.Vector3, outgoing: THREE.Vector3): void {
    const inDirection = incoming.clone().normalize();
    const outDirection = outgoing.clone().normalize();
    const normal = inDirection.clone().cross(outDirection);
    if (normal.lengthSq() < 1e-8) normal.set(0, 0, 1);
    normal.normalize();
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.045, 32),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.76, roughness: 0.25 }),
    );
    wheel.position.copy(position);
    wheel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    this.group.add(wheel);
    this.addRing(position, normal, 0.088, 0.014, 0x1e293b);
    const axleStart = position.clone().addScaledVector(normal, -0.055);
    const axleEnd = position.clone().addScaledVector(normal, 0.055);
    this.addCylinderBetween(axleStart, axleEnd, 0.014, 0x475569);
  }

  private addHangingMass(position: Vector3, color: number): void {
    const center = this.toThree(position);
    const top = center.clone().add(new THREE.Vector3(0, 0.065, 0));
    const hook = center.clone().add(new THREE.Vector3(0, 0.12, 0));
    this.addCylinderBetween(top, hook, 0.01, 0xcbd5e1);
    this.addRing(hook, new THREE.Vector3(0, 1, 0), 0.025, 0.007, 0xcbd5e1);
    this.addMass(position, color);
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.073, 0.073, 0.012, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.55, roughness: 0.3 }),
    );
    collar.position.copy(center).add(new THREE.Vector3(0, 0.05, 0));
    this.group.add(collar);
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

  private addLabel(text: string, position: Vector3, color = '#f8fafc', scale = 0.28): void {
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
    sprite.scale.set(scale, scale * 0.25, 1);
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

  private addArrow(origin: Vector3, value: Vector3, color: number, scale = 0.09): void {
    const length = value.magnitude();
    if (length <= 1e-8) return;
    this.group.add(new THREE.ArrowHelper(
      this.toThree(value.normalize()),
      this.toThree(origin),
      Math.min(Math.max(length * scale, 0.18), 0.85),
      color,
      0.13,
      0.07,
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
    const rodStart = this.toThree(origin);
    const rodEnd = this.toThree(b);
    const rodDirection = rodEnd.clone().sub(rodStart).normalize();
    const vertical = new THREE.Vector3(0, 1, 0);
    this.addBoxBetween(rodStart, rodEnd, 0.075, 0.026, 0xb8c4d2);
    this.addCylinderBetween(rodStart.clone().add(new THREE.Vector3(0, 0.026, 0)), rodEnd.clone().add(new THREE.Vector3(0, 0.026, 0)), 0.008, 0x475569);
    this.addCylinderBetween(rodStart.clone().add(new THREE.Vector3(0, -0.026, 0)), rodEnd.clone().add(new THREE.Vector3(0, -0.026, 0)), 0.008, 0x475569);
    this.addGraduations(origin, b);
    this.addCylinderBetween(rodStart, new THREE.Vector3(0, -0.12, 0), 0.018, 0x64748b);
    this.addRing(rodStart, rodDirection, 0.065, 0.012, 0xf8fafc);
    this.addPoint(origin, 0xf8fafc, 0.035);
    const socketBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.15, 0.035, 6),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.35 }),
    );
    socketBase.position.set(0, -0.14, 0);
    this.group.add(socketBase);
    const aThree = this.toThree(a);
    const dThree = this.toThree(d);
    const frameHeight = 0.22;
    this.addBoxBetween(aThree, aThree.clone().addScaledVector(vertical, frameHeight), 0.04, 0.04, 0x475569);
    this.addBoxBetween(dThree, dThree.clone().addScaledVector(vertical, frameHeight), 0.04, 0.04, 0x475569);
    this.addBoxBetween(aThree.clone().addScaledVector(vertical, frameHeight), dThree.clone().addScaledVector(vertical, frameHeight), 0.04, 0.04, 0x475569);
    for (const support of [aThree, dThree]) {
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.025, 0.11),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.62, roughness: 0.34 }),
      );
      plate.position.copy(support).addScaledVector(vertical, frameHeight + 0.015);
      this.group.add(plate);
    }
    this.addRing(aThree, this.toThree(b).sub(aThree), 0.046, 0.01, 0x60a5fa);
    this.addRing(dThree, this.toThree(b).sub(dThree), 0.046, 0.01, 0x4ade80);
    this.addPoint(b, 0xfbbf24, 0.028);
    this.addPoint(c, 0x38bdf8, 0.024);
    this.addPoint(g, 0xa78bfa, 0.022);
    this.addCable(b, a, 0x38bdf8);
    this.addCable(b, d, 0x4ade80);
    this.addCable(c, new Vector3(c.x, c.y - 0.2, c.z), 0xf87171);
    this.addCable(d, new Vector3(d.x, d.y - 0.24, d.z), 0x4ade80);
    this.addHangingMass(new Vector3(c.x, c.y - 0.27, c.z), 0xf87171);
    this.addHangingMass(new Vector3(d.x, d.y - 0.31, d.z), 0xa78bfa);
    this.addCylinderBetween(dThree, dThree.clone().addScaledVector(vertical, 0.16), 0.018, 0x4ade80);
    this.addPulley(dThree, this.toThree(b).sub(dThree), new THREE.Vector3(0, -1, 0));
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
    this.addLabel(`h = ${height.toFixed(3)} m`, new Vector3(branch.b.x + 0.23, branch.b.y / 2, branch.b.z + 0.06), '#fbbf24', 0.25);
    this.addLabel(`OB = ${branch.b.magnitude().toFixed(3)} m`, new Vector3(branch.b.x / 2, branch.b.y / 2 + 0.16, branch.b.z / 2 + 0.08), '#e2e8f0', 0.25);
    this.addLabel(`AB = ${a.subtract(branch.b).magnitude().toFixed(3)} m`, new Vector3((a.x + branch.b.x) / 2, (a.y + branch.b.y) / 2 - 0.16, (a.z + branch.b.z) / 2 - 0.08), '#38bdf8', 0.25);
  }

  private addFreeBody(branch: Equilibrium3DBranch): void {
    const origin = new Vector3(0, 0, 0);
    this.addBoxBetween(this.toThree(origin), this.toThree(branch.b), 0.065, 0.024, 0xb8c4d2);
    this.addPoint(origin, 0xf8fafc, 0.05);
    this.addPoint(branch.b, 0xfbbf24, 0.06);
    this.addPoint(branch.c, 0x38bdf8, 0.04);
    this.addPoint(branch.g, 0xa78bfa, 0.04);
    this.addCable(origin, branch.b, 0x94a3b8, true);

    const addForce = (label: string, application: Vector3, force: Vector3, color: number, offset: Vector3) => {
      this.addArrow(application, force, color);
      const tip = this.toThree(application).add(this.toThree(force).normalize().multiplyScalar(Math.min(Math.max(force.magnitude() * 0.09, 0.18), 0.85)));
      this.addLabel(`${label} ${force.magnitude().toFixed(2)} N`, new Vector3(tip.x + offset.x, tip.y + offset.y, tip.z + offset.z), `#${color.toString(16).padStart(6, '0')}`, 0.34);
    };
    addForce('FBA', branch.b, branch.forces.fba, 0x38bdf8, new Vector3(0.04, 0.08, 0));
    addForce('FBD', branch.b, branch.forces.fbd, 0x4ade80, new Vector3(-0.04, -0.08, 0));
    addForce('FC', branch.c, branch.forces.fc, 0xf87171, new Vector3(0.08, 0.04, 0));
    addForce('FG', branch.g, branch.forces.fg, 0xa78bfa, new Vector3(-0.08, -0.04, 0));
    const reactionComponents = [
      ['ROx', new Vector3(branch.reaction.x, 0, 0), 0xf87171, new Vector3(0.12, 0.02, 0)],
      ['ROy', new Vector3(0, branch.reaction.y, 0), 0x4ade80, new Vector3(0.02, 0.1, 0)],
      ['ROz', new Vector3(0, 0, branch.reaction.z), 0x60a5fa, new Vector3(-0.12, 0.02, 0)],
    ] as const;
    for (const [label, component, color, offset] of reactionComponents) addForce(label, origin, component, color, offset);
    this.addLabel('Rigid rod OB', new Vector3(branch.b.x / 2, branch.b.y / 2 + 0.16, branch.b.z / 2), '#f8fafc', 0.3);
    this.addLabel('O', new Vector3(0.08, 0.08, 0), '#f8fafc', 0.3);
    this.addLabel('B', new Vector3(branch.b.x + 0.08, branch.b.y + 0.08, branch.b.z), '#fbbf24', 0.3);
    this.addLabel('C', new Vector3(branch.c.x + 0.08, branch.c.y + 0.08, branch.c.z), '#38bdf8', 0.3);
    this.addLabel('G', new Vector3(branch.g.x - 0.08, branch.g.y - 0.08, branch.g.z), '#c4b5fd', 0.3);
    this.addLabel('Force scale: 0.09 m/N', new Vector3(0, -0.3, 0), '#cbd5e1', 0.24);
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
    this.setCameraPreset('isometric');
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
    const bounds = new THREE.Box3().setFromObject(this.group);
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    const target = this.controls.target.clone();
    const direction = this.camera.position.clone().sub(target);
    if (direction.lengthSq() < 1e-10) direction.set(1, 0.8, 1);
    direction.normalize();
    const distance = Math.max(sphere.radius, extent * 0.5) / Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2) * 1.18;
    this.camera.position.copy(target).add(direction.multiplyScalar(distance));
    this.camera.zoom = 1;
    this.camera.lookAt(this.controls.target);
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.hasInitialFit = true;
  }

  setCameraPreset(preset: Equilibrium3DCameraPreset): void {
    if (!this.camera || !this.controls || !this.branch) return;
    const points = [new Vector3(0, 0, 0), this.aPoint, this.branch.b, this.branch.c, this.branch.g, this.dPoint];
    const extent = Math.max(...points.map((point) => point.magnitude()), 1);
    applyEquilibrium3DCameraPreset(this.camera, this.controls, extent, preset);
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
