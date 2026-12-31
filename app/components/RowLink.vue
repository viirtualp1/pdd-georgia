<script setup lang="ts">
const props = defineProps<{
  to: string;
  label: string;
  value?: string;
  /** From 0 to 1. The line under the row fills up to it. */
  progress?: number;
  disabled?: boolean;
}>();

const progressScale = computed(() => ({ transform: `scaleX(${props.progress ?? 0})` }));
</script>

<template>
  <li class="relative">
    <ULink
      :to="props.disabled ? undefined : props.to"
      :disabled="props.disabled"
      raw
      class="flex min-h-16 w-full items-center gap-4 py-3 text-left"
      :class="props.disabled ? 'text-dimmed' : 'text-highlighted'"
    >
      <slot name="leading" />
      <span class="flex-1 text-lg leading-snug font-medium">{{ props.label }}</span>
      <span
        v-if="props.value"
        class="whitespace-nowrap text-muted tabular-nums"
      >{{ props.value }}</span>
    </ULink>
    <span class="absolute inset-x-0 bottom-0 h-px bg-accented">
      <span
        class="block h-px origin-left bg-inverted"
        :style="progressScale"
      />
    </span>
  </li>
</template>
