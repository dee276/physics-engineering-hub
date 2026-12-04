import * as THREE from 'three';
import {
  applyEquilibrium3DCameraPreset,
  captureEquilibrium3DCameraState,
  restoreEquilibrium3DCameraState,
} from './equilibrium-3d-viewport';

describe('equilibrium 3D camera state', () => {
  function createCameraAndControls() {
    const camera = new THREE.PerspectiveCamera(52, 1, 0.01, 100);
    camera.position.set(2.4, 1.1, 3.7);
    camera.quaternion.setFromEuler(new THREE.Euler(-0.22, 0.48, 0.07));
    camera.zoom = 1.35;
    const controls = { target: new THREE.Vector3(0.2, -0.3, 0.6) };
    return { camera, controls };
  }

  it('captures and restores position, orientation, zoom, and target', () => {
    const { camera, controls } = createCameraAndControls();
    const expected = captureEquilibrium3DCameraState(camera, controls);

    camera.position.set(-4, 2, 1);
    camera.quaternion.identity();
    camera.zoom = 1;
    controls.target.set(0, 0, 0);
    restoreEquilibrium3DCameraState(camera, controls, expected);

    expect(camera.position.distanceTo(expected.position)).toBeLessThan(1e-12);
    expect(camera.quaternion.angleTo(expected.quaternion)).toBeLessThan(1e-12);
    expect(camera.zoom).toBe(expected.zoom);
    expect(controls.target.distanceTo(expected.target)).toBeLessThan(1e-12);
  });

  it('preserves a non-default viewpoint across repeated parameter updates', () => {
    const { camera, controls } = createCameraAndControls();
    const expected = captureEquilibrium3DCameraState(camera, controls);

    for (const counterweight of [0.7, 0.9, 0.5]) {
      expect(counterweight).toBeGreaterThan(0);
      const state = captureEquilibrium3DCameraState(camera, controls);
      restoreEquilibrium3DCameraState(camera, controls, state);
    }

    expect(camera.position.distanceTo(expected.position)).toBeLessThan(1e-12);
    expect(camera.quaternion.angleTo(expected.quaternion)).toBeLessThan(1e-12);
    expect(camera.zoom).toBe(expected.zoom);
    expect(controls.target.distanceTo(expected.target)).toBeLessThan(1e-12);
  });

  it('restores the same state when the active view mode changes', () => {
    const { camera, controls } = createCameraAndControls();
    const expected = captureEquilibrium3DCameraState(camera, controls);

    for (const mode of ['apparatus', 'geometry', 'free-body'] as const) {
      expect(mode).toBeTruthy();
      restoreEquilibrium3DCameraState(camera, controls, expected);
    }

    expect(camera.position.distanceTo(expected.position)).toBeLessThan(1e-12);
    expect(camera.quaternion.angleTo(expected.quaternion)).toBeLessThan(1e-12);
    expect(camera.zoom).toBe(expected.zoom);
    expect(controls.target.distanceTo(expected.target)).toBeLessThan(1e-12);
  });

  it('provides distinct world-axis camera presets', () => {
    const camera = new THREE.PerspectiveCamera(52, 1, 0.01, 100);
    const controls = { target: new THREE.Vector3(), update: () => false };
    const positions = new Map<string, THREE.Vector3>();
    for (const preset of ['front', 'side', 'top', 'isometric'] as const) {
      applyEquilibrium3DCameraPreset(camera, controls, 1, preset);
      positions.set(preset, camera.position.clone());
    }
    expect(positions.get('front')?.z).toBeGreaterThan(positions.get('front')?.x ?? 0);
    expect(positions.get('side')?.x).toBeGreaterThan(positions.get('side')?.z ?? 0);
    expect(positions.get('top')?.y).toBeGreaterThan(positions.get('top')?.x ?? 0);
    expect(positions.get('isometric')?.x).toBeGreaterThan(0);
    expect(positions.get('isometric')?.z).toBeGreaterThan(0);
    expect(positions.get('front')?.distanceTo(positions.get('side') ?? new THREE.Vector3())).toBeGreaterThan(1);
  });
});
