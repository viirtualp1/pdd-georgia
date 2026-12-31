<script setup lang="ts">
const props = defineProps<{
  /** Holds text as well as buttons, so on iPhone it needs a surface of its own. */
  isPanel?: boolean;
}>();
</script>

<template>
  <footer
    class="sticky bottom-0 -mx-5 border-t border-default bg-default px-5 pt-4 pb-safe-4 ios:border-0"
    :class="props.isPanel
      ? 'ios:bottom-2 ios:-mx-3 ios:mb-2 ios:rounded-sheet ios:glass-sheet ios:px-4 ios:pb-safe-2'
      : 'ios:scroll-edge-bottom ios:pt-6 ios:pb-safe-2'"
  >
    <slot />
  </footer>
</template>
