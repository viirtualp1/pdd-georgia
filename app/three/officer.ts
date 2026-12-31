import { CylinderGeometry, Vector3 } from 'three';
import { addBoard, addMark, addTree, createOrbit } from '~/three/board';
import { CAR_PAINT, createCar, createOfficer } from '~/three/models';
import { approach, mountStage } from '~/three/stage';
import type { StageOptions } from '~/three/stage';
import type { OfficerPose, OfficerSide } from '~/utils/officer';

interface OfficerOptions extends Pick<StageOptions, 'isDark'> {
  pose: OfficerPose;
  side: OfficerSide;
  onSideChange: (side: OfficerSide) => void;
}

const QUARTER = Math.PI / 2;
const SIDES: OfficerSide[] = ['chest', 'left', 'back', 'right'];
const CAR_X = 1.7;
const CAR_Z = 8.4;

/** An officer in the middle of a junction. The viewer's car follows the camera around him. */
export function mountOfficer (host: HTMLElement, options: OfficerOptions) {
  return mountStage(host, stage => {
    const { addMesh, material, palette, scene, reducedMotion } = stage;
    const officer = createOfficer(stage);
    const car = createCar(stage, CAR_PAINT.blue);
    let targetAngle: number | null = null;
    let currentSide = options.side;

    const orbit = createOrbit(stage, {
      azimuth: SIDES.indexOf(options.side) * QUARTER,
      elevation: 0.28,
      radius: 18,
      target: new Vector3(0, 2.9, 0),
      onDragEnd () {
        targetAngle = nearestQuarter(orbit.azimuth) * QUARTER;
      }
    });

    addBoard(stage, 24);
    addMesh(new CylinderGeometry(1.2, 1.2, 0.28, 40), material(palette.block)).position.y = 0.13;

    for (let arm = 0; arm < 4; arm++) {
      addMark(stage, 2.9, 0.3, [1.75, 4.3], arm);
    }

    for (const x of [-8, 8]) {
      for (const z of [-8, 8]) {
        addTree(stage, x, z, 2.4);
      }
    }

    officer.group.scale.setScalar(1.75);
    officer.group.position.y = 0.27;
    officer.setPose(options.pose, true);
    scene.add(officer.group, car.group);
    placeCar(1);

    function placeCar (share: number) {
      const angle = nearestQuarter(orbit.azimuth) * QUARTER;
      const x = CAR_X * Math.cos(angle) + CAR_Z * Math.sin(angle);
      const z = -CAR_X * Math.sin(angle) + CAR_Z * Math.cos(angle);
      const place = new Vector3(x, 0.04, z);
      const turn = angle - car.group.rotation.y;

      if (car.group.position.distanceTo(place) < 0.002) {
        return false;
      }

      car.group.position.lerp(place, share);
      car.group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * share;

      return true;
    }

    return {
      setPose: officer.setPose,

      turn (steps: number) {
        targetAngle = (nearestQuarter(targetAngle ?? orbit.azimuth) + steps) * QUARTER;
      },

      face (side: OfficerSide) {
        const angle = SIDES.indexOf(side) * QUARTER;
        const fullTurns = Math.round((orbit.azimuth - angle) / (2 * Math.PI));
        targetAngle = angle + fullTurns * 2 * Math.PI;
      },

      resize (aspect: number) {
        orbit.zoom = Math.max(1, 1.05 / aspect);
      },

      update (delta: number) {
        if (targetAngle !== null && !orbit.isDragging) {
          orbit.azimuth = reducedMotion ? targetAngle : approach(orbit.azimuth, targetAngle, 6, delta);
        }

        const hasPosed = officer.update(delta);
        const hasDriven = placeCar(reducedMotion ? 1 : 1 - Math.exp(-delta * 7));
        const hasOrbited = orbit.place();

        const side = SIDES[((nearestQuarter(orbit.azimuth) % 4) + 4) % 4]!;

        if (side !== currentSide) {
          currentSide = side;
          options.onSideChange(side);
        }

        return hasPosed || hasDriven || hasOrbited;
      }
    };
  }, { isDark: options.isDark });
}

function nearestQuarter (angle: number) {
  return Math.round(angle / QUARTER);
}
