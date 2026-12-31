<script setup lang="ts">
const props = defineProps<{
  hasFailed: boolean;
}>();
</script>

<template>
  <div class="relative -mx-5 mb-5 min-h-72 flex-1 cursor-grab sm:mx-0">
    <p
      v-if="props.hasFailed"
      class="flex h-full items-center justify-center px-5 text-center text-muted"
    >
      Браузер не показывает 3D
    </p>
  </div>
</template>
