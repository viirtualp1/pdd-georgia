<script setup lang="ts">
import type { Figure } from '~/types/content';

const props = defineProps<{
  figure: Figure;
}>();

const host = useTemplateRef<HTMLElement>('host');
const isReady = ref(false);

const { rebuild } = useScene(host, async (element, isDark) => {
  isReady.value = false;
  const { mountSign } = await import('~/three/sign');

  return mountSign(element, props.figure.svg, { isDark }, () => {
    isReady.value = true;
  });
});

watch(() => props.figure.svg, rebuild);
</script>

<template>
  <div
    ref="host"
    class="relative flex aspect-square cursor-grab items-center justify-center"
  >
    <ContentFigure
      :figure="props.figure"
      class="w-11/12"
      :class="{ invisible: isReady }"
    />
  </div>
</template>
