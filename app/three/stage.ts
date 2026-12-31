import {
  AmbientLight,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  WebGLRenderer
} from 'three';
import type { BufferGeometry, Material, MeshStandardMaterialParameters, Object3D, Texture } from 'three';

export interface Palette {
  ground: string;
  base: string;
  road: string;
  line: string;
  block: string;
  dark: string;
  metal: string;
}

export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  canvas: HTMLCanvasElement;
  sun: DirectionalLight;
  palette: Palette;
  isDark: boolean;
  reducedMotion: boolean;
  material: (color: string, options?: MeshStandardMaterialParameters) => MeshStandardMaterial;
  flatMaterial: (color: string) => MeshBasicMaterial;
  addMesh: (geometry: BufferGeometry, material: Material, parent?: Object3D) => Mesh;
}

/** What a scene gives back to the stage that runs it. */
export interface SceneHooks {
  /** Returns false when nothing moved, and the frame is then not drawn. */
  update: (delta: number, time: number) => boolean;
  resize?: (aspect: number) => void;
}

export interface StageOptions {
  isDark: boolean;
  fov?: number;
  shadowSize?: number;
}

export type SceneHandle<T> = T & { dispose: () => void };

const MAX_PIXEL_RATIO = 2;
const MAX_DELTA = 0.05;
const LIGHT_PALETTE: Palette = {
  ground: '#ebebeb',
  base: '#cfcfcf',
  road: '#8f8f8f',
  line: '#ffffff',
  block: '#ffffff',
  dark: '#1f1f1f',
  metal: '#b8b8b8'
};
const DARK_PALETTE: Palette = {
  ground: '#2e2e2e',
  base: '#1c1c1c',
  road: '#4a4a4a',
  line: '#e6e6e6',
  block: '#4d4d4d',
  dark: '#121212',
  metal: '#8a8a8a'
};

export function mountStage<T extends SceneHooks> (host: HTMLElement, build: (stage: Stage) => T, options: StageOptions): SceneHandle<T> {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_PIXEL_RATIO));

  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.classList.add('absolute', 'inset-0', 'size-full');
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(options.fov ?? 34, 1, 0.5, 400);
  const sun = createLights(scene, options);
  const materials = new Map<string, Material>();

  const stage: Stage = {
    scene,
    camera,
    canvas,
    sun,
    palette: options.isDark ? DARK_PALETTE : LIGHT_PALETTE,
    isDark: options.isDark,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    material (color, parameters = {}) {
      const key = `standard:${color}:${JSON.stringify(parameters)}`;

      if (!materials.has(key)) {
        materials.set(key, new MeshStandardMaterial({ color, roughness: 0.9, ...parameters }));
      }

      return materials.get(key) as MeshStandardMaterial;
    },
    flatMaterial (color) {
      const key = `flat:${color}`;

      if (!materials.has(key)) {
        materials.set(key, new MeshBasicMaterial({ color }));
      }

      return materials.get(key) as MeshBasicMaterial;
    },
    addMesh (geometry, material, parent = scene) {
      const mesh = new Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);

      return mesh;
    }
  };

  const hooks = build(stage);
  let isVisible = true;
  let isDirty = true;
  let lastTime = 0;

  function resize () {
    const { clientWidth, clientHeight } = host;

    if (!clientWidth || !clientHeight) {
      return;
    }

    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    hooks.resize?.(camera.aspect);
    camera.updateProjectionMatrix();
    isDirty = true;
  }

  function renderFrame (time: number) {
    const delta = Math.min(MAX_DELTA, (time - lastTime) / 1000);
    lastTime = time;

    if (!isVisible) {
      return;
    }

    if (hooks.update(delta, time / 1000) || isDirty) {
      renderer.render(scene, camera);
      isDirty = false;
    }
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(entries => {
    isVisible = entries.at(-1)?.isIntersecting ?? true;
  });

  resizeObserver.observe(host);
  visibilityObserver.observe(host);
  resize();
  renderer.setAnimationLoop(renderFrame);

  // Hooks stay the same object: scenes read their own state through it.
  return Object.assign(hooks, {
    dispose () {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      disposeScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  });
}

/** Moves `value` towards `target` at the same speed on every refresh rate. */
export function approach (value: number, target: number, speed: number, delta: number) {
  const next = value + (target - value) * (1 - Math.exp(-delta * speed));

  return Math.abs(target - next) < 0.0005 ? target : next;
}

function createLights (scene: Scene, { isDark, shadowSize = 24 }: StageOptions) {
  const sky = new Color(isDark ? '#c8c8c8' : '#ffffff');
  const sun = new DirectionalLight('#ffffff', isDark ? 1.8 : 2.1);

  sun.position.set(-22, 38, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, {
    left: -shadowSize,
    right: shadowSize,
    top: shadowSize,
    bottom: -shadowSize,
    near: 1,
    far: 140
  });

  scene.add(sun, sun.target, new HemisphereLight(sky, '#bdbdbd', 1), new AmbientLight('#ffffff', 0.4));

  return sun;
}

function disposeScene (scene: Scene) {
  scene.traverse(object => {
    if (!(object instanceof Mesh)) {
      return;
    }

    object.geometry.dispose();

    for (const material of [object.material].flat() as (Material & { map?: Texture | null })[]) {
      material.map?.dispose();
      material.dispose();
    }
  });
}
