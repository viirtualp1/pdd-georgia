import type { MaybeComputedElementRef } from '@vueuse/core';

type Mount<T> = (host: HTMLElement, isDark: boolean) => Promise<T>;

/** Owns a 3D scene: loads it on demand, rebuilds it with the theme and frees the GPU afterwards. */
export function useScene<T extends { dispose: () => void }> (host: MaybeComputedElementRef, mount: Mount<T>) {
  const colorMode = useColorMode();

  const scene = shallowRef<T | null>(null);
  const hasFailed = ref(false);
  let version = 0;

  function dispose () {
    version++;
    scene.value?.dispose();
    scene.value = null;
  }

  async function rebuild () {
    dispose();

    const element = unrefElement(host);

    if (!(element instanceof HTMLElement)) {
      return;
    }

    const currentVersion = version;

    try {
      const created = await mount(element, colorMode.value === 'dark');

      if (currentVersion === version) {
        scene.value = created;
      } else {
        created.dispose();
      }
    } catch {
      hasFailed.value = true;
    }
  }

  watch(() => colorMode.value, rebuild);
  onMounted(rebuild);
  onBeforeUnmount(dispose);

  return { scene, hasFailed, rebuild };
}
