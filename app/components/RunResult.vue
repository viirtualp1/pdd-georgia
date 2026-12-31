<script setup lang="ts">
const props = defineProps<{
  correct: number;
  total: number;
  note?: string;
}>();
</script>

<template>
  <main class="flex flex-1 flex-col pb-safe-4">
    <div class="flex flex-1 flex-col items-center justify-center">
      <h1 class="font-display text-9xl font-semibold tracking-tighter text-highlighted">
        {{ props.correct }}
      </h1>
      <p class="text-xl text-muted">
        верно из {{ props.total }}
      </p>
      <p
        v-if="props.note"
        class="mt-6"
      >
        {{ props.note }}
      </p>
    </div>
    <div class="space-y-2.5">
      <slot />
    </div>
  </main>
</template>
