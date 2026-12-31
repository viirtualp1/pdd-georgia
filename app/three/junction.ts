import {
  BoxGeometry,
  CircleGeometry,
  Group,
  MeshBasicMaterial,
  Raycaster,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3
} from 'three';
import { addBoard, addHouse, addMark, addTree, createOrbit } from '~/three/board';
import { CAR_PAINT, createCar, createSignPost } from '~/three/models';
import { mountStage } from '~/three/stage';
import { curve, line, rotateToArm } from '~/utils/junction';
import type { Car } from '~/three/models';
import type { Stage, StageOptions } from '~/three/stage';
import type { Junction, JunctionCar, Point } from '~/utils/junction';

interface Pose {
  x: number;
  z: number;
  heading: number;
}

interface Route {
  length: number;
  at: (distance: number) => Pose;
}

interface RoadUser {
  car: Car;
  route: Route;
  trail: Group;
  blinkerSide: number;
  travelled: number;
  isBusy: boolean;
  hasLeft: boolean;
}

interface JunctionOptions extends Pick<StageOptions, 'isDark'> {
  signs: { main: string; yield: string };
  onSelect: (index: number) => void;
}

/** Runs every frame until it returns true. */
type Job = (delta: number) => boolean;

const BOARD_SIZE = 31;
const CAR_LENGTH = 3.6;
const TOP_SPEED = 13;
const ACCELERATION = 16;
const APPROACH_SECONDS = 0.75;
const PAUSE_SECONDS = 0.7;
const RETURN_SECONDS = 0.9;
const BLINK_PERIOD = 0.9;
const ARROW_AT = { straight: 18.6, right: 12.6, left: 16.6 };
const BLINKER_SIDE = { straight: 0, right: 1, left: -1 };

export function mountJunction (host: HTMLElement, junction: Junction, options: JunctionOptions) {
  return mountStage(host, stage => {
    const { canvas, camera, reducedMotion } = stage;
    const users = junction.cars.map(car => createRoadUser(stage, car));
    const orbit = createOrbit(stage, { azimuth: 0.42, elevation: 0.86, radius: 46, target: new Vector3(0, 0, 0.4) });
    const raycaster = new Raycaster();
    let jobs: Job[] = [];
    let wasLit = false;

    addBoard(stage, BOARD_SIZE);
    addScenery(stage);
    addPriority(stage, junction, options.signs);

    function moveTo (user: RoadUser, distance: number) {
      const { x, z, heading } = user.route.at(distance);
      user.car.roll(distance - user.travelled);
      user.car.group.position.set(x, 0.04, z);
      user.car.group.rotation.y = heading;
      user.travelled = distance;
    }

    canvas.addEventListener('click', event => {
      if (orbit.wasDragged()) {
        return;
      }

      const bounds = canvas.getBoundingClientRect();
      const pointer = new Vector2(
        (event.clientX - bounds.left) / bounds.width * 2 - 1,
        1 - (event.clientY - bounds.top) / bounds.height * 2
      );
      raycaster.setFromCamera(pointer, camera);

      const waiting = users.filter(user => !user.hasLeft).map(user => user.car.group);
      const hit = raycaster.intersectObjects(waiting, true)[0];

      if (hit) {
        options.onSelect(hit.object.userData.index as number);
      }
    });

    users.forEach((user, index) => {
      moveTo(user, 0);
      user.car.group.traverse(object => {
        object.userData.index = index;
      });
    });

    return {
      /** The car goes through the junction and leaves the board. */
      drive (index: number) {
        const user = users[index]!;
        let speed = 0;

        user.hasLeft = true;
        user.trail.visible = false;

        if (reducedMotion) {
          user.car.group.visible = false;
          return;
        }

        jobs.push(delta => {
          speed = Math.min(TOP_SPEED, speed + delta * ACCELERATION);
          moveTo(user, Math.min(user.route.length, user.travelled + speed * delta));

          const left = user.route.length - user.travelled;
          user.car.group.scale.setScalar(Math.min(1, Math.max(0.01, left / 3)));
          user.car.group.visible = left > 0.05;

          return !user.car.group.visible;
        });
      },

      /** Both cars meet where their routes cross, then go back to their places. */
      collide (first: number, second: number) {
        const pair = [users[first]!, users[second]!];

        if (reducedMotion || pair.some(user => user.isBusy)) {
          return;
        }

        const meeting = findMeetingPoint(pair[0]!.route, pair[1]!.route);
        let time = 0;

        pair.forEach(user => {
          user.isBusy = true;
        });

        jobs.push(delta => {
          time += delta;

          const returning = (time - APPROACH_SECONDS - PAUSE_SECONDS) / RETURN_SECONDS;
          const share = returning > 0
            ? Math.max(0, 1 - returning)
            : Math.min(1, time / APPROACH_SECONDS) ** 2;
          const isStopped = time > APPROACH_SECONDS && returning <= 0;
          const shake = isStopped ? Math.sin(time * 40) * Math.exp(-(time - APPROACH_SECONDS) * 6) * 0.2 : 0;

          pair.forEach((user, i) => {
            moveTo(user, meeting[i]! * share);
            user.car.setBraking(isStopped);
            user.car.group.rotation.z = i ? shake : -shake;
            user.isBusy = returning < 1;
          });

          return returning >= 1;
        });
      },

      resize (aspect: number) {
        orbit.zoom = Math.max(1, 1.16 / aspect);
      },

      update (delta: number, time: number) {
        const isLit = reducedMotion || time % BLINK_PERIOD < BLINK_PERIOD / 2;
        const hasBlinked = isLit !== wasLit;
        const isRunning = jobs.length > 0;
        const hasOrbited = orbit.place();

        jobs = jobs.filter(job => !job(delta));

        if (hasBlinked) {
          users.forEach(user => user.car.setBlinker(user.blinkerSide, isLit));
          wasLit = isLit;
        }

        return hasBlinked || isRunning || hasOrbited;
      }
    };
  }, { isDark: options.isDark });
}

function createRoute (car: JunctionCar): Route {
  const inOwnArm: Point[] = {
    straight: line([17, 88], [17, -152], 60),
    right: [
      ...line([17, 88], [17, 46], 12),
      ...curve([17, 46], [17, 17], [46, 17], 16).slice(1),
      ...line([46, 17], [152, 17], 26).slice(1)
    ],
    left: [
      ...line([17, 88], [17, 22], 18),
      ...curve([17, 22], [17, -17], [-22, -17], 16).slice(1),
      ...line([-22, -17], [-152, -17], 32).slice(1)
    ]
  }[car.direction];
  const points = inOwnArm
    .map(point => rotateToArm(point, car.arm))
    .map(([x, z]) => new Vector2(x / 10, z / 10));
  const distances = [0];

  for (let i = 1; i < points.length; i++) {
    distances.push(distances[i - 1]! + points[i]!.distanceTo(points[i - 1]!));
  }

  const length = distances.at(-1)!;

  return {
    length,
    at (distance) {
      const next = Math.max(1, distances.findIndex(value => value >= Math.min(distance, length)));
      const from = points[next - 1]!;
      const to = points[next]!;
      const share = (Math.min(distance, length) - distances[next - 1]!) / (distances[next]! - distances[next - 1]!);

      return {
        x: from.x + (to.x - from.x) * share,
        z: from.y + (to.y - from.y) * share,
        heading: Math.atan2(from.x - to.x, from.y - to.y)
      };
    }
  };
}

function createRoadUser (stage: Stage, junctionCar: JunctionCar): RoadUser {
  const { addMesh, scene } = stage;
  const paint = CAR_PAINT[junctionCar.color];
  const car = createCar(stage, paint);
  const route = createRoute(junctionCar);
  const trail = new Group();
  const trailMaterial = new MeshBasicMaterial({ color: paint });

  // A finger is bigger than the car on a phone, so the touch target is too.
  const target = addMesh(new BoxGeometry(4.4, 3, 6), new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), car.group);
  target.position.y = 1.2;
  target.castShadow = false;

  for (let distance = 3.1; distance < route.length - 3; distance += 1.15) {
    const { x, z } = route.at(distance);
    const dot = addMesh(new CircleGeometry(0.22, 16).rotateX(-Math.PI / 2), trailMaterial, trail);
    dot.position.set(x, 0.1, z);
    dot.castShadow = false;
  }

  const shape = new Shape();
  shape.moveTo(0, 1.25);
  shape.lineTo(-0.95, -0.55);
  shape.lineTo(0.95, -0.55);

  const end = route.at(ARROW_AT[junctionCar.direction]);
  const arrow = addMesh(new ShapeGeometry(shape).rotateX(-Math.PI / 2), trailMaterial, trail);
  arrow.position.set(end.x, 0.12, end.z);
  arrow.rotation.y = end.heading;
  arrow.castShadow = false;

  scene.add(car.group, trail);

  return {
    car,
    route,
    trail,
    blinkerSide: BLINKER_SIDE[junctionCar.direction],
    travelled: 0,
    isBusy: false,
    hasLeft: false
  };
}

function findMeetingPoint (first: Route, second: Route): [number, number] {
  let best: [number, number] = [0, 0];
  let bestScore = Infinity;

  for (let a = 0; a < first.length; a += 0.5) {
    for (let b = 0; b < second.length; b += 0.5) {
      const p = first.at(a);
      const q = second.at(b);
      const score = a + b;

      if (score < bestScore && Math.hypot(p.x - q.x, p.z - q.z) <= CAR_LENGTH) {
        best = [a, b];
        bestScore = score;
      }
    }
  }

  return best;
}

function addScenery (stage: Stage) {
  addHouse(stage, -9.6, -9.6, 6, 5, 6);
  addHouse(stage, 9.8, -10.4, 7, 3, 4.4);
  addHouse(stage, -10.4, 9.8, 4.4, 3.8, 7);

  for (const [x, z, height] of [[7.4, 7.4, 2.4], [10.2, 8.4, 3.2], [8.2, 11.2, 2.8], [12, 12, 2.2], [13, -6.4, 2], [-6.4, 13, 2]] as const) {
    addTree(stage, x, z, height);
  }
}

function addPriority (stage: Stage, { main }: Junction, signs: JunctionOptions['signs']) {
  if (!main) {
    return;
  }

  const isTurning = (main[1]! - main[0]!) % 2 === 1;

  for (let arm = 0; arm < 4; arm++) {
    const isMain = main.includes(arm);
    const plate = isTurning ? drawMainRoadPlate(main, arm) : undefined;
    const post = createSignPost(stage, isMain ? signs.main : signs.yield, 1.9, plate ? 2.6 : 1.9, plate);
    const [x, z] = rotateToArm([4.6, 5.4], arm);

    post.position.set(x, 0, z);
    post.rotation.y = arm * Math.PI / 2;
    stage.scene.add(post);

    if (!isMain) {
      for (let offset = 0.5; offset < 3.3; offset += 0.75) {
        addMark(stage, 0.42, 0.3, [offset, 4.4], arm);
      }
    }
  }
}

/** The plate under the sign that shows which way the main road turns, seen from the given arm. */
function drawMainRoadPlate (main: number[], arm: number) {
  const branch = (other: number) => {
    const [x, y] = rotateToArm([0, 30], (other - arm + 4) % 4);

    return `M50 50 ${50 + x} ${50 + y}`;
  };
  const secondary = [0, 1, 2, 3].filter(other => !main.includes(other));

  return '<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="8" fill="#fff" stroke="#17191c" stroke-width="4"/>'
    + `<path d="${secondary.map(branch).join('')}" stroke="#17191c" stroke-width="7"/>`
    + `<path d="${main.map(branch).join('')}" stroke="#17191c" stroke-width="20"/></svg>`;
}
