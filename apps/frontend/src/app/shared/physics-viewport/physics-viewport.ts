import { Force } from '../../simulation/mechanics/force';
import { Vector3 } from '../../simulation/math/vector3';
import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  OnChanges,
  Input,
  NgZone,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';

import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

@Component({
  selector: 'app-physics-viewport',
  imports: [],
  templateUrl: './physics-viewport.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './physics-viewport.scss',
})
export class PhysicsViewport implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('viewport')
  private viewport!: ElementRef<HTMLDivElement>;

  @Input() pointA = new Vector3(0, 0, 0);
  @Input() pointB = new Vector3(3, 2, 2);
  @Input() forceMagnitude = 100;

  private dynamicGroup = new THREE.Group();

  private readonly forceScale = 0.025;

  private readonly zone = inject(NgZone);

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private resizeObserver!: ResizeObserver;

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.initializeScene();
      this.createReferenceObjects();
      this.animate();
    });
  }

  private initializeScene(): void {
    const container = this.viewport.nativeElement;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1120);

    // Camera
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);

    this.camera.up.set(0, 0, 1);
    this.camera.position.set(5, -7, 5);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    container.appendChild(this.renderer.domElement);

    // Camera controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);

    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 0, 0.5);
    this.controls.update();

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.5);

    const directional = new THREE.DirectionalLight(0xffffff, 2);

    directional.position.set(5, -3, 8);

    this.scene.add(ambient, directional);

    // Responsive viewport
    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });

    this.resizeObserver.observe(container);

    this.resize();
  }

  private createReferenceObjects(): void {
    const axes = new THREE.AxesHelper(5);
    this.scene.add(axes);

    const grid = new THREE.GridHelper(10, 20, 0x475569, 0x26354a);

    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.01;

    this.scene.add(grid);
    this.scene.add(this.dynamicGroup);

    this.updatePhysicsObjects();
  }
  private resize(): void {
    const container = this.viewport.nativeElement;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  private animate(): void {
    this.renderer.setAnimationLoop(() => {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    });
  }
  private toThree(v: Vector3): THREE.Vector3 {
    return new THREE.Vector3(v.x, v.y, v.z);
  }

  private addPoint(position: Vector3, color: number = 0xffffff): void {
    const geometry = new THREE.SphereGeometry(0.08, 24, 24);

    const material = new THREE.MeshBasicMaterial({
      color,
    });

    const point = new THREE.Mesh(geometry, material);

    point.position.copy(this.toThree(position));

    this.dynamicGroup.add(point);
  }

  private addVector(origin: Vector3, vector: Vector3, color: number = 0xfbbf24): void {
    const length = vector.magnitude();

    if (length === 0) {
      return;
    }

    const direction = this.toThree(vector.normalize());

    const arrow = new THREE.ArrowHelper(
      direction,
      this.toThree(origin),
      length,
      color,
      Math.min(0.3, length * 0.25),
      Math.min(0.15, length * 0.12),
    );

    this.dynamicGroup.add(arrow);
  }

  private addProjection(start: Vector3, end: Vector3, color: number): void {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      this.toThree(start),
      this.toThree(end),
    ]);

    const material = new THREE.LineDashedMaterial({
      color,
      dashSize: 0.15,
      gapSize: 0.08,
    });

    const line = new THREE.Line(geometry, material);

    line.computeLineDistances();

    this.dynamicGroup.add(line);
  }

  ngOnDestroy(): void {
    this.renderer?.setAnimationLoop(null);
    this.resizeObserver?.disconnect();
    this.controls?.dispose();

    this.clearDynamicObjects();
    this.scene?.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material) ? object.material : [object.material];

        materials.forEach((material) => material.dispose());
      }
    });

    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }

  ngOnChanges(): void {
    if (this.scene) {
      this.updatePhysicsObjects();
    }
  }

  private clearDynamicObjects(): void {
    this.dynamicGroup.traverse((object) => {
      if (object instanceof THREE.ArrowHelper) {
        object.dispose();
      } else if (
        (object instanceof THREE.Mesh || object instanceof THREE.Line) &&
        !(object.parent instanceof THREE.ArrowHelper)
      ) {
        object.geometry.dispose();

        const materials = Array.isArray(object.material) ? object.material : [object.material];

        materials.forEach((m) => m.dispose());
      }
    });

    this.dynamicGroup.clear();
  }

  private updatePhysicsObjects(): void {
    this.clearDynamicObjects();

    const a = this.pointA;
    const b = this.pointB;

    const ab = Vector3.between(a, b);

    this.addPoint(a);
    this.addPoint(b);

    // Cable direction
    this.addProjection(a, b, 0x94a3b8);

    // Position vector OA
    this.addVector(new Vector3(0, 0, 0), a, 0xa78bfa);

    if (ab.magnitude() === 0) {
      return;
    }

    // Applied force
    const force = Force.fromPoints(a, b, this.forceMagnitude);

    this.addVector(a, force.components.scale(this.forceScale), 0xfbbf24);
  }
}
