<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{
  error: NuxtError;
}>();

function goHome () {
  return clearError({ redirect: '/' });
}
</script>

<template>
  <main class="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-8 px-5">
    <h1 class="font-display text-3xl font-semibold text-highlighted">
      {{ props.error.status === 404 ? 'Такой страницы нет' : 'Что-то сломалось' }}
    </h1>
    <UButton
      label="На главную"
      block
      @click="goHome"
    />
  </main>
</template>
