<script setup lang="ts">
const STEPS = isIos
  ? ['Открой меню Safari слева от адреса', 'Нажми «Поделиться», затем «Ещё»', 'Выбери «На экран “Домой”»', 'Нажми «Добавить»']
  : ['Открой меню браузера', 'Выбери «Добавить на главный экран»'];

const pwa = usePWA();

const isOpen = ref(false);

async function install () {
  if (pwa.showInstallPrompt) {
    await pwa.install();
  } else {
    isOpen.value = true;
  }
}
</script>

<template>
  <template v-if="!pwa.isPWAInstalled">
    <UTooltip text="Установить на телефон">
      <UButton
        icon="i-ph-download-simple"
        color="neutral"
        variant="ghost"
        class="size-12 ios:size-11 ios:min-h-11 ios:p-0"
        aria-label="Установить на телефон"
        @click="install"
      />
    </UTooltip>
    <UDrawer
      v-model:open="isOpen"
      title="Установить на телефон"
      :handle="false"
    >
      <template #body>
        <ol class="list-inside list-decimal divide-y divide-default text-lg">
          <li
            v-for="step in STEPS"
            :key="step"
            class="py-3.5"
          >
            {{ step }}
          </li>
        </ol>
      </template>
    </UDrawer>
  </template>
</template>
