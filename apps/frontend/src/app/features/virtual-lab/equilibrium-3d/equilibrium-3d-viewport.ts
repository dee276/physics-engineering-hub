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

@Component({
  selector: 'app-equilibrium-3d-viewport',
  imports: [],
  template: '<div #viewport class="viewport"></div>',
  styleUrl: './equilibrium-3d-viewport.scss',
})
export class Equilibrium3DViewport implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('viewport') private viewport!: ElementRef<HTMLDivElement>;
  @Input() branch: Equilibrium3DBranch | null = null;
  @Input() aPoint = new Vector3(0.8, 0.05, 0.24);
  @Input() dPoint = new Vector3(0, 0, 1);

  private readonly group = new THREE.Group();
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private resizeObserver!: ResizeObserver;

  ngAfterViewInit(): void {
    const container = this.viewport.nativeElement;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1120);
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.01, 100);
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(1.8, -2.2, 1.6);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 0.3);
    this.controls.enableDamping = true;
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.8));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(2, -3, 5);
    this.scene.add(light, this.group, new THREE.AxesHelper(1.5));
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.renderBranch();
    this.renderer.setAnimationLoop(() => {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['branch'] || changes['aPoint'] || changes['dPoint']) && this.scene) {
      this.renderBranch();
    }
  }

  private resize(): void {
    const element = this.viewport.nativeElement;
    const width = Math.max(element.clientWidth, 1);
    const height = Math.max(element.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private toThree(vector: Vector3): THREE.Vector3 {
    return new THREE.Vector3(vector.x, vector.y, vector.z);
  }

  private point(position: Vector3, color: number): void {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 12),
      new THREE.MeshStandardMaterial({ color }),
    );
    mesh.position.copy(this.toThree(position));
    this.group.add(mesh);
  }

  private cable(from: Vector3, to: Vector3, color: number): void {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      this.toThree(from),
      this.toThree(to),
    ]);
    this.group.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color })));
  }

  private force(origin: Vector3, value: Vector3, color: number): void {
    const length = value.magnitude();
    if (length <= 1e-8) return;
    this.group.add(
      new THREE.ArrowHelper(
        this.toThree(value.normalize()),
        this.toThree(origin),
        Math.min(length * 0.03, 1.1),
        color,
        0.12,
        0.06,
      ),
    );
  }

  private renderBranch(): void {
    this.group.clear();
    if (!this.branch) return;
    const origin = new Vector3(0, 0, 0);
    const a = this.aPoint;
    const d = this.dPoint;
    this.point(origin, 0xffffff);
    this.point(a, 0x60a5fa);
    this.point(this.branch.b, 0xfbbf24);
    this.point(this.branch.c, 0x38bdf8);
    this.point(this.branch.g, 0xa78bfa);
    this.point(d, 0x4ade80);
    this.cable(this.branch.b, a, 0x38bdf8);
    this.cable(this.branch.b, d, 0x4ade80);
    this.cable(origin, this.branch.b, 0x94a3b8);
    this.force(this.branch.b, this.branch.forces.fba, 0xfbbf24);
    this.force(this.branch.b, this.branch.forces.fbd, 0x4ade80);
    this.force(this.branch.c, this.branch.forces.fc, 0xf87171);
    this.force(this.branch.g, this.branch.forces.fg, 0xa78bfa);
    this.force(origin, this.branch.reaction, 0xffffff);
    const points = [origin, a, this.branch.b, this.branch.c, this.branch.g, d];
    const extent = Math.max(...points.map((point) => point.magnitude()), 1);
    this.controls.target.set(0, 0, extent * 0.35);
    this.camera.position.set(extent * 2.2, -extent * 2.6, extent * 1.9);
    this.controls.update();
  }

  ngOnDestroy(): void {
    this.renderer?.setAnimationLoop(null);
    this.controls?.dispose();
    this.resizeObserver?.disconnect();
    this.group.clear();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}
