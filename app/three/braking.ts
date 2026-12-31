import { InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry } from 'three';
import { addTree } from '~/three/board';
import { CAR_PAINT, createCar, createCow } from '~/three/models';
import { approach, mountStage } from '~/three/stage';
import { DECELERATION } from '~/utils/braking';
import type { Stage, StageOptions } from '~/three/stage';
import type { BrakingInput, BrakingResult, Surface } from '~/utils/braking';

const LANE_X = 2.1;
/** From the middle of the car to its bumper, in metres. */
const BUMPER = 2.12;
const ROAD_LENGTH = 700;
const DASH_GAP = 8;
const MIN_SPEED = 0.25;
const MAX_RUN_UP = 24;
const REACTION_COLOR = '#f0b400';
const BRAKING_COLOR = '#d5232b';
const ROAD_COLORS: Record<'light' | 'dark', Record<Surface, string>> = {
  light: { dry: '#8f8f8f', wet: '#5e6368', ice: '#dfe9ee' },
  dark: { dry: '#4a4a4a', wet: '#2b2f33', ice: '#8d999f' }
};

/** One unit is one metre, and the car drives towards -z. */
export function mountBraking (host: HTMLElement, options: Pick<StageOptions, 'isDark'>) {
  return mountStage(host, stage => {
    const { addMesh, camera, material, palette, reducedMotion, scene, sun } = stage;
    const road = material(ROAD_COLORS[stage.isDark ? 'dark' : 'light'].dry, { roughness: 0.85 });
    const car = createCar(stage, CAR_PAINT.blue);
    const cow = createCow(stage);
    const reactionTrace = createTrace(stage, REACTION_COLOR);
    const brakingTrace = createTrace(stage, BRAKING_COLOR);
    let distance = 0;
    let cameraZ = 0;
    let cowEscape = 0;
    let isEscaping = false;
    let run: ((delta: number) => boolean) | null = null;

    const ground = addMesh(new PlaneGeometry(400, ROAD_LENGTH).rotateX(-Math.PI / 2), material(palette.ground));
    ground.position.set(0, -0.05, -ROAD_LENGTH / 3);
    addMesh(new PlaneGeometry(8.4, ROAD_LENGTH).rotateX(-Math.PI / 2), road).position.z = -ROAD_LENGTH / 3;
    addDashes(stage);

    for (let z = 20; z > -260; z -= 20) {
      addTree(stage, 9, z, 3);
      addTree(stage, -9, z - 10, 3);
    }

    cow.rotation.y = -Math.PI / 2;
    car.group.position.set(LANE_X, 0.02, 0);
    scene.add(car.group, cow);

    function reset () {
      run = null;
      isEscaping = false;
      cowEscape = 0;
      car.group.position.z = 0;
      car.setBraking(false);
      cow.position.set(LANE_X, 0, -distance - BUMPER);
      drawTraces(0, 0);
    }

    function drawTraces (reaction: number, braking: number) {
      reactionTrace.position.z = -BUMPER;
      reactionTrace.scale.z = Math.max(0.001, reaction);
      brakingTrace.position.z = -BUMPER - reaction;
      brakingTrace.scale.z = Math.max(0.001, braking);
    }

    return {
      setup (input: BrakingInput) {
        distance = input.distance;
        road.color.set(ROAD_COLORS[stage.isDark ? 'dark' : 'light'][input.surface]);
        road.roughness = { dry: 0.95, wet: 0.35, ice: 0.15 }[input.surface];
        reset();
      },

      start (input: BrakingInput, result: BrakingResult, onStop: () => void) {
        const velocity = input.speed / 3.6;
        const deceleration = DECELERATION[input.surface];
        const { reactionDistance } = result;
        const end = Math.min(result.total, input.distance);

        reset();

        function stop () {
          drawTraces(Math.min(reactionDistance, end), Math.max(0, end - reactionDistance));
          isEscaping = result.impactSpeed > 0;
          onStop();
        }

        if (reducedMotion) {
          car.group.position.z = -end;
          stop();
          return;
        }

        let position = -Math.min(MAX_RUN_UP, velocity * 0.9);

        run = delta => {
          const isBraking = position >= reactionDistance;
          const speed = isBraking
            ? Math.sqrt(Math.max(0, velocity ** 2 - 2 * deceleration * (position - reactionDistance)))
            : velocity;
          const next = Math.min(end, position + Math.max(speed, MIN_SPEED) * delta);

          car.roll(next - position);
          car.setBraking(isBraking);
          car.group.position.z = -next;
          position = next;
          drawTraces(Math.min(Math.max(0, position), reactionDistance), Math.max(0, position - reactionDistance));

          if (position < end - 0.01) {
            return false;
          }

          stop();

          return true;
        };
      },

      resize (aspect: number) {
        camera.fov = aspect < 1.2 ? 52 : 40;
      },

      update (delta: number) {
        const previousZ = cameraZ;
        const wasRunning = run !== null;

        if (run?.(delta)) {
          run = null;
        }

        if (isEscaping && cowEscape < 1) {
          cowEscape = Math.min(1, cowEscape + delta * 1.6);
          cow.position.x = LANE_X + cowEscape * 5;
          cow.position.y = Math.sin(cowEscape * Math.PI) * 1.8;
        }

        cameraZ = approach(cameraZ, car.group.position.z, wasRunning ? 6 : 4, delta);
        camera.position.set(-9.5, 7.6, cameraZ + 13);
        camera.lookAt(1.5, 0.6, cameraZ - 12);
        sun.target.position.set(0, 0, cameraZ - 10);
        sun.position.set(-24, 40, cameraZ + 8);

        return wasRunning || cameraZ !== previousZ || cowEscape < 1;
      }
    };
  }, { ...options, shadowSize: 34 });
}

function createTrace (stage: Stage, color: string) {
  const geometry = new PlaneGeometry(2.3, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5);
  const trace = stage.addMesh(geometry, new MeshBasicMaterial({ color }));
  trace.position.set(LANE_X, 0.05, 0);
  trace.castShadow = false;

  return trace;
}

function addDashes (stage: Stage) {
  const count = Math.floor(ROAD_LENGTH / DASH_GAP);
  const dashes = new InstancedMesh(new PlaneGeometry(0.16, 3).rotateX(-Math.PI / 2), stage.flatMaterial(stage.palette.line), count);
  const placeholder = new Object3D();

  for (let i = 0; i < count; i++) {
    placeholder.position.set(0, 0.02, 60 - i * DASH_GAP);
    placeholder.updateMatrix();
    dashes.setMatrixAt(i, placeholder.matrix);
  }

  dashes.frustumCulled = false;
  stage.scene.add(dashes);
}
