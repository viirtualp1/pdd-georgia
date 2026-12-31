<script setup lang="ts">
const props = defineProps<{
  /** From 0 to 1. */
  progress: number;
  closeLabel?: string;
}>();

const emit = defineEmits<{
  close: [];
}>();

const progressScale = computed(() => ({ transform: `scaleX(${props.progress})` }));
</script>

<template>
  <header class="sticky top-0 z-10 -mx-5 bg-default px-5 pt-safe-0 ios:flex ios:items-center ios:gap-3 ios:scroll-edge-top ios:px-4 ios:pt-safe-1 ios:pb-4">
    <div class="-mx-3 flex h-14 items-center justify-between ios:contents">
      <UTooltip :text="props.closeLabel ?? 'Закрыть'">
        <UButton
          icon="i-ph-x"
          color="neutral"
          variant="ghost"
          class="size-12 ios:size-11 ios:min-h-11 ios:p-0 ios:glass"
          :aria-label="props.closeLabel ?? 'Закрыть'"
          @click="emit('close')"
        />
      </UTooltip>
      <div class="flex items-center px-3 text-muted tabular-nums empty:hidden ios:order-last ios:h-11 ios:rounded-full ios:px-4 ios:font-medium ios:text-highlighted ios:glass">
        <slot />
      </div>
    </div>
    <div class="h-0.5 bg-accented ios:h-1.5 ios:flex-1 ios:overflow-hidden ios:rounded-full">
      <div
        class="h-full origin-left bg-inverted transition-transform duration-300"
        :style="progressScale"
      />
    </div>
  </header>
</template>
