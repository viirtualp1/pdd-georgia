import {
  BoxGeometry,
  CanvasTexture,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  SRGBColorSpace
} from 'three';
import { approach } from '~/three/stage';
import type { Stage } from '~/three/stage';
import type { CarColor } from '~/utils/junction';
import type { OfficerPose } from '~/utils/officer';

export interface Car {
  group: Group;
  body: Group;
  roll: (distance: number) => void;
  setBraking: (isBraking: boolean) => void;
  /** side: -1 left, 1 right, 0 off. */
  setBlinker: (side: number, isLit: boolean) => void;
}

export interface Officer {
  group: Group;
  setPose: (pose: OfficerPose, isInstant?: boolean) => void;
  update: (delta: number) => boolean;
}

interface ArmAngles {
  x: number;
  z: number;
}

export const CAR_PAINT: Record<CarColor, string> = {
  red: '#d5232b',
  blue: '#1f5fb4',
  yellow: '#f0b400',
  white: '#fafafa'
};

const TEXTURE_SIZE = 512;
const SIGN_LAYERS = 6;
const SIGN_THICKNESS = 0.06;
const TAIL_LIGHT = '#8c1717';
const BRAKE_LIGHT = '#ff2a1f';
const BLINKER = '#ffa51f';
const WHEEL_RADIUS = 0.42;
const POSES: Record<OfficerPose, { right: ArmAngles; left: ArmAngles }> = {
  up: { right: { x: 0, z: -Math.PI * 0.985 }, left: { x: 0, z: 0.08 } },
  side: { right: { x: 0, z: -Math.PI / 2 }, left: { x: 0, z: Math.PI / 2 } },
  forward: { right: { x: -Math.PI / 2, z: 0 }, left: { x: 0, z: 0.08 } }
};

export function createCar (stage: Stage, color: string): Car {
  const { addMesh, material, flatMaterial, palette } = stage;
  const group = new Group();
  const body = new Group();
  const paint = material(color, { roughness: 0.35, metalness: 0.1 });
  const glass = material('#1a1a1a', { roughness: 0.2, metalness: 0.2 });
  const tailLight = new MeshBasicMaterial({ color: TAIL_LIGHT });
  const wheels: Group[] = [];
  const blinkers: { side: number; material: MeshBasicMaterial }[] = [];

  group.add(body);
  addMesh(extrudeProfile([[-2.05, 0.42], [2.05, 0.42], [2.1, 0.8], [1.85, 1.06], [0.95, 1.14], [-1.75, 1.14], [-2.08, 0.98]], 1.86), paint, body);
  addMesh(extrudeProfile([[-1.72, 1.1], [1.02, 1.1], [0.28, 1.72], [-1.12, 1.72]], 1.56), glass, body);
  addMesh(new BoxGeometry(1.42, 0.09, 1.3), paint, body).position.set(0, 1.78, 0.42);

  for (const side of [-1, 1]) {
    addMesh(new BoxGeometry(0.42, 0.18, 0.1), flatMaterial('#ffffff'), body).position.set(side * 0.62, 0.84, -2.12);
    addMesh(new BoxGeometry(0.4, 0.2, 0.1), tailLight, body).position.set(side * 0.66, 0.88, 2.12);

    for (const z of [-2.02, 2.02]) {
      const blinker = new MeshBasicMaterial({ color: BLINKER, transparent: true, opacity: 0 });
      addMesh(new BoxGeometry(0.2, 0.2, 0.32), blinker, body).position.set(side * 0.92, 0.86, z);
      blinkers.push({ side, material: blinker });
    }

    for (const z of [-1.28, 1.3]) {
      const wheel = new Group();
      wheel.position.set(side * 0.86, WHEEL_RADIUS, z);
      addMesh(new CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.3, 20).rotateZ(Math.PI / 2), material('#1a1a1a'), wheel);
      addMesh(new CylinderGeometry(0.2, 0.2, 0.32, 6).rotateZ(Math.PI / 2), material(palette.metal), wheel);
      body.add(wheel);
      wheels.push(wheel);
    }
  }

  return {
    group,
    body,
    roll (distance) {
      for (const wheel of wheels) {
        wheel.rotation.x -= distance / WHEEL_RADIUS;
      }
    },
    setBraking (isBraking) {
      tailLight.color.set(isBraking ? BRAKE_LIGHT : TAIL_LIGHT);
    },
    setBlinker (side, isLit) {
      for (const blinker of blinkers) {
        blinker.material.opacity = isLit && blinker.side === side ? 1 : 0;
      }
    }
  };
}

/** A sign plate with real thickness and a bare metal back. */
export function createSignPlate (stage: Stage, svg: string, size: number, onLoad?: () => void) {
  const group = new Group();
  const geometry = new PlaneGeometry(size, size);
  const { face, silhouette } = createSignTextures(svg, stage.palette.metal, onLoad);
  const options = { transparent: true, alphaTest: 0.5 };
  // Its own glow keeps the white parts white when the plate turns away from the sun.
  const front = new MeshStandardMaterial({ ...options, map: face, roughness: 0.45, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 0.45 });
  const metal = new MeshStandardMaterial({ ...options, map: silhouette, roughness: 0.4, metalness: 0.3 });

  for (let i = 0; i < SIGN_LAYERS; i++) {
    const isFront = i === SIGN_LAYERS - 1;
    const layer = stage.addMesh(geometry, isFront ? front : metal, group);
    layer.position.z = size * SIGN_THICKNESS * (i / (SIGN_LAYERS - 1) - 0.5);

    if (i === 0) {
      layer.rotation.y = Math.PI;
    }
  }

  return group;
}

export function createSignPost (stage: Stage, svg: string, size: number, height: number, plate?: string) {
  const group = new Group();
  const pole = stage.addMesh(new CylinderGeometry(0.07, 0.07, height + size * 0.8, 10), stage.material(stage.palette.metal), group);
  pole.position.set(0, (height + size * 0.8) / 2, -0.12);

  const sign = createSignPlate(stage, svg, size);
  sign.position.y = height + size / 2;
  group.add(sign);

  if (plate) {
    const small = createSignPlate(stage, plate, size * 0.7);
    small.position.y = height - size * 0.32;
    group.add(small);
  }

  return group;
}

export function createOfficer (stage: Stage): Officer {
  const { addMesh, material, flatMaterial, reducedMotion } = stage;
  const group = new Group();
  const uniform = material('#262626');
  const vest = material('#c8dc1e');
  const skin = material('#d9b49a');
  const white = material('#ffffff');

  for (const x of [-0.2, 0.2]) {
    addMesh(new CylinderGeometry(0.17, 0.15, 1.5, 12), uniform, group).position.set(x, 0.78, 0);
    addMesh(new BoxGeometry(0.28, 0.16, 0.5), material('#111111'), group).position.set(x, 0.08, 0.08);
  }

  const torso = addMesh(new CylinderGeometry(0.5, 0.4, 1.15, 16), vest, group);
  torso.position.y = 2.02;
  torso.scale.z = 0.62;

  const stripe = addMesh(new CylinderGeometry(0.475, 0.475, 0.13, 16), flatMaterial('#ffffff'), group);
  stripe.position.y = 1.95;
  stripe.scale.z = 0.64;

  addMesh(new CylinderGeometry(0.13, 0.13, 0.25, 10), skin, group).position.y = 2.68;
  addMesh(new SphereGeometry(0.28, 20, 16), skin, group).position.y = 2.98;
  addMesh(new CylinderGeometry(0.36, 0.29, 0.2, 20), uniform, group).position.y = 3.2;
  addMesh(new BoxGeometry(0.4, 0.05, 0.22), material('#111111'), group).position.set(0, 3.12, 0.3);

  for (const x of [-0.1, 0.1]) {
    addMesh(new SphereGeometry(0.035, 8, 6), material('#111111'), group).position.set(x, 3, 0.265);
  }

  // He faces +z, so his right hand is on the -x side.
  const right = createArm(-0.56);
  const left = createArm(0.56);
  let target = POSES.side;

  for (let i = 0; i < 4; i++) {
    addMesh(new CylinderGeometry(0.055, 0.055, 0.22, 10), i % 2 ? material('#111111') : white, right).position.y = -1.28 - i * 0.22;
  }

  function createArm (x: number) {
    const arm = new Group();
    arm.position.set(x, 2.47, 0);
    addMesh(new CylinderGeometry(0.13, 0.11, 1.05, 12), vest, arm).position.y = -0.5;
    addMesh(new SphereGeometry(0.13, 12, 10), white, arm).position.y = -1.1;
    group.add(arm);

    return arm;
  }

  function moveArm (arm: Group, angles: ArmAngles, delta: number) {
    const x = reducedMotion ? angles.x : approach(arm.rotation.x, angles.x, 7, delta);
    const z = reducedMotion ? angles.z : approach(arm.rotation.z, angles.z, 7, delta);
    const hasMoved = x !== arm.rotation.x || z !== arm.rotation.z;
    arm.rotation.set(x, 0, z);

    return hasMoved;
  }

  return {
    group,
    setPose (pose, isInstant) {
      target = POSES[pose];

      if (isInstant) {
        right.rotation.set(target.right.x, 0, target.right.z);
        left.rotation.set(target.left.x, 0, target.left.z);
      }
    },
    update (delta) {
      const rightMoved = moveArm(right, target.right, delta);
      const leftMoved = moveArm(left, target.left, delta);

      return rightMoved || leftMoved;
    }
  };
}

export function createCow (stage: Stage) {
  const { addMesh, material } = stage;
  const group = new Group();
  const white = material('#fafafa');
  const black = material('#262626');
  const nose = material('#d9a79c');

  addMesh(new BoxGeometry(1.1, 1.05, 2.1), white, group).position.set(0, 1.35, 0);
  addMesh(new BoxGeometry(1.14, 0.6, 0.8), black, group).position.set(0, 1.55, 0.45);
  addMesh(new BoxGeometry(1.13, 0.5, 0.5), black, group).position.set(0.01, 1.2, -0.6);
  addMesh(new BoxGeometry(0.62, 0.66, 0.72), black, group).position.set(0, 1.9, 1.4);
  addMesh(new BoxGeometry(0.56, 0.34, 0.2), nose, group).position.set(0, 1.75, 1.83);

  for (const side of [-1, 1]) {
    addMesh(new BoxGeometry(0.3, 0.16, 0.1), black, group).position.set(side * 0.42, 2.02, 1.25);
    addMesh(new ConeGeometry(0.07, 0.32, 8), white, group).position.set(side * 0.25, 2.36, 1.25);

    for (const z of [-0.8, 0.8]) {
      addMesh(new BoxGeometry(0.24, 0.85, 0.24), white, group).position.set(side * 0.36, 0.42, z);
    }
  }

  return group;
}

/** Side view of a car body turned into a solid that looks towards -z. */
function extrudeProfile (points: [number, number][], width: number) {
  const bevel = 0.09;
  const shape = new Shape();

  points.forEach(([x, y], i) => {
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  });

  return new ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3
  }).translate(0, 0, -(width / 2 - bevel)).rotateY(Math.PI / 2);
}

function createSignTextures (svg: string, metal: string, onLoad?: () => void) {
  const face = createCanvas();
  const silhouette = createCanvas();
  const image = new Image();

  image.onload = () => {
    face.context.drawImage(image, 0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
    silhouette.context.drawImage(image, 0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
    silhouette.context.globalCompositeOperation = 'source-in';
    silhouette.context.fillStyle = metal;
    silhouette.context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
    face.texture.needsUpdate = true;
    silhouette.texture.needsUpdate = true;
    onLoad?.();
  };

  // An SVG loaded as an image needs its own size, namespace and font.
  const standalone = svg
    .replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${TEXTURE_SIZE}" height="${TEXTURE_SIZE}"`)
    .replaceAll('font-family="inherit"', 'font-family="Arial, sans-serif"');
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(standalone)}`;

  return { face: face.texture, silhouette: silhouette.texture };
}

function createCanvas () {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_SIZE;
  canvas.height = TEXTURE_SIZE;

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;

  return { context: canvas.getContext('2d')!, texture };
}
