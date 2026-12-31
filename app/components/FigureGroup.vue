<script setup lang="ts">
import type { Figure } from '~/types/content';

const props = defineProps<{
  figures: Figure[];
}>();

const isScene = computed(() => props.figures.some(figure => figure.kind === 'junction' || figure.kind === 'road'));
</script>

<template>
  <div v-if="isScene">
    <ContentFigure
      v-for="(figure, i) in props.figures"
      :key="i"
      :figure="figure"
      class="-mx-5 overflow-hidden sm:mx-0 sm:rounded-lg"
    />
  </div>
  <div
    v-else
    class="flex justify-center gap-5 py-2"
  >
    <ContentFigure
      v-for="(figure, i) in props.figures"
      :key="i"
      :figure="figure"
      :class="props.figures.length > 1 ? 'min-w-0 max-w-28 flex-1' : 'w-40'"
    />
  </div>
</template>
