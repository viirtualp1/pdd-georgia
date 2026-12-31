<script setup lang="ts">
import { ru } from '@nuxt/ui/locale';

const pwa = usePWA();
const route = useRoute();
const { download } = usePhotoCache();

// A new version replaces the page, so it waits until no quiz or exam is on the screen.
watch(() => pwa.needRefresh && route.meta.layout !== 'focus', canUpdate => {
  if (canUpdate) {
    pwa.updateServiceWorker(true);
  }
});

watch(() => pwa.isPWAInstalled && pwa.swActivated, async isReady => {
  if (isReady) {
    await navigator.storage?.persist?.();
    await download();
  }
}, { immediate: true });
</script>

<template>
  <UApp :locale="ru">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
