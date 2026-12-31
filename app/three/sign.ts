import { createSignPlate } from '~/three/models';
import { approach, mountStage } from '~/three/stage';
import type { StageOptions } from '~/three/stage';

const CAMERA_DISTANCE = 6;
const SIGN_SIZE = 3.3;
const SWAY_ANGLE = 0.42;
const SWAY_SPEED = 0.9;
const DRAG_SPEED = 0.012;

/** One sign that sways slowly and can be spun with a finger. */
export function mountSign (host: HTMLElement, svg: string, options: Pick<StageOptions, 'isDark'>, onReady: () => void) {
  return mountStage(host, stage => {
    const { canvas, camera, scene, reducedMotion } = stage;
    let isLoaded = false;
    let lastX: number | null = null;
    let drag = 0;

    const plate = createSignPlate(stage, svg, SIGN_SIZE, () => {
      isLoaded = true;
      onReady();
    });
    scene.add(plate);
    camera.position.z = CAMERA_DISTANCE;

    function endDrag () {
      lastX = null;
      drag = Math.atan2(Math.sin(drag), Math.cos(drag));
    }

    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', event => {
      lastX = event.clientX;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (lastX !== null) {
        drag += (event.clientX - lastX) * DRAG_SPEED;
        lastX = event.clientX;
      }
    });
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    return {
      update (delta: number, time: number) {
        if (lastX === null) {
          drag = approach(drag, 0, 2.5, delta);
        }

        plate.rotation.y = drag + (reducedMotion ? 0 : Math.sin(time * SWAY_SPEED) * SWAY_ANGLE);

        return isLoaded;
      }
    };
  }, { ...options, fov: 34 });
}
