import type { Vector3 } from 'three';
import { BoxGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry } from 'three';
import { rotateToArm } from '~/utils/junction';
import type { Stage } from '~/three/stage';

export interface OrbitOptions {
  azimuth: number;
  elevation: number;
  radius: number;
  target: Vector3;
  onDragEnd?: () => void;
}

export interface Orbit {
  azimuth: number;
  /** Multiplies the radius, for narrow screens. */
  zoom: number;
  isDragging: boolean;
  wasDragged: () => boolean;
  /** Returns false when the camera is already there. */
  place: () => boolean;
}

const ROAD_WIDTH = 6.8;
const DRAG_SPEED = 0.008;
const DRAG_THRESHOLD = 8;
const MIN_ELEVATION = 0.2;
const MAX_ELEVATION = 1.4;

/** The square model both junction scenes stand on: ground, two roads and their markings. */
export function addBoard (stage: Stage, size: number) {
  const { addMesh, material, palette } = stage;

  addMesh(new BoxGeometry(size, 0.6, size), material(palette.ground)).position.y = -0.33;
  addMesh(new BoxGeometry(size, 0.5, size), material(palette.base)).position.y = -0.88;
  addMesh(new BoxGeometry(ROAD_WIDTH, 0.06, size), material(palette.road)).position.y = -0.02;
  addMesh(new BoxGeometry(size, 0.06, ROAD_WIDTH), material(palette.road)).position.y = -0.016;

  for (let arm = 0; arm < 4; arm++) {
    for (let z = 5.6; z < size / 2 - 0.6; z += 2) {
      addMark(stage, 0.16, 1.1, [0, z], arm);
    }
  }
}

export function addMark (stage: Stage, width: number, length: number, position: [number, number], arm: number) {
  const mark = stage.addMesh(new PlaneGeometry(width, length).rotateX(-Math.PI / 2), stage.flatMaterial(stage.palette.line));
  const [x, z] = rotateToArm(position, arm);
  mark.position.set(x, 0.03, z);
  mark.rotation.y = arm * Math.PI / 2;
  mark.castShadow = false;
}

export function addHouse (stage: Stage, x: number, z: number, width: number, height: number, depth: number) {
  stage.addMesh(new BoxGeometry(width, height, depth), stage.material(stage.palette.block)).position.set(x, height / 2, z);
}

export function addTree (stage: Stage, x: number, z: number, height: number) {
  const { addMesh, material, palette } = stage;

  addMesh(new CylinderGeometry(height * 0.05, height * 0.05, height * 0.5, 8), material(palette.metal)).position.set(x, height * 0.25, z);
  addMesh(new SphereGeometry(height * 0.34, 24, 16), material(palette.block)).position.set(x, height * 0.72, z);
}

/** Lets a finger or the mouse walk the camera around the board. */
export function createOrbit (stage: Stage, options: OrbitOptions): Orbit {
  const { canvas, camera } = stage;
  let elevation = options.elevation;
  let travelled = 0;
  let placedAt = '';
  let last: { x: number; y: number } | null = null;

  const orbit: Orbit = {
    azimuth: options.azimuth,
    zoom: 1,
    isDragging: false,
    wasDragged: () => travelled > DRAG_THRESHOLD,
    place () {
      const radius = options.radius * orbit.zoom;
      const { target } = options;
      const place = `${orbit.azimuth}:${elevation}:${radius}`;

      if (place === placedAt) {
        return false;
      }

      placedAt = place;
      camera.position.set(
        target.x + radius * Math.sin(orbit.azimuth) * Math.cos(elevation),
        target.y + radius * Math.sin(elevation),
        target.z + radius * Math.cos(orbit.azimuth) * Math.cos(elevation)
      );
      camera.lookAt(target);

      return true;
    }
  };

  function endDrag () {
    if (last) {
      last = null;
      orbit.isDragging = false;
      options.onDragEnd?.();
    }
  }

  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', event => {
    last = { x: event.clientX, y: event.clientY };
    travelled = 0;
    orbit.isDragging = true;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!last) {
      return;
    }

    const x = event.clientX - last.x;
    const y = event.clientY - last.y;
    travelled += Math.abs(x) + Math.abs(y);
    orbit.azimuth -= x * DRAG_SPEED;

    if (event.pointerType === 'mouse') {
      elevation = Math.min(MAX_ELEVATION, Math.max(MIN_ELEVATION, elevation + y * DRAG_SPEED / 2));
    }

    last = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  return orbit;
}
