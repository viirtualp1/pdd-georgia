<script setup lang="ts">
import type { Figure } from '~/types/content';

const props = defineProps<{
  figure: Figure;
}>();
</script>

<template>
  <!-- The drawings are bundled SVG strings, see app/assets/content. -->
  <div v-html="props.figure.svg" />
</template>
