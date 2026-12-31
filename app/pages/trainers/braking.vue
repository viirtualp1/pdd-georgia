<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue';
import type { BrakingResult, Surface } from '~/utils/braking';

const SURFACES: { value: Surface; label: string }[] = [
  { value: 'dry', label: 'Сухо' },
  { value: 'wet', label: 'Мокро' },
  { value: 'ice', label: 'Лёд' }
];
const DISTANCE = 40;
const REACTION = 1;

const host = useTemplateRef<ComponentPublicInstance>('host');
const speed = ref(60);
const surface = ref<Surface>('dry');
const isMoving = ref(false);
const result = shallowRef<BrakingResult | null>(null);

const { scene, hasFailed } = useScene(host, async (element, isDark) => {
  const { mountBraking } = await import('~/three/braking');
  const handle = mountBraking(element, { isDark });
  handle.setup(input.value);

  return handle;
});

const input = computed(() => ({ speed: speed.value, surface: surface.value, distance: DISTANCE, reaction: REACTION }));
const parts = computed(() => {
  if (!result.value) {
    return [];
  }

  return [
    { label: 'Реакция', value: Math.round(result.value.reactionDistance) },
    { label: 'Торможение', value: Math.round(result.value.brakingDistance) },
    { label: 'Всего', value: Math.round(result.value.total) }
  ];
});
const verdict = computed(() => {
  if (!result.value) {
    return `До коровы ${DISTANCE} метров`;
  }

  return result.value.impactSpeed > 0
    ? `Удар на ${Math.max(1, Math.round(result.value.impactSpeed))} км/ч`
    : 'Успел остановиться';
});

function start () {
  const next = calculateBraking(input.value);

  result.value = null;
  isMoving.value = true;

  if (!scene.value) {
    showResult(next);
    return;
  }

  scene.value.start(input.value, next, () => showResult(next));
}

function showResult (next: BrakingResult) {
  result.value = next;
  isMoving.value = false;
}

watch(input, next => {
  result.value = null;
  isMoving.value = false;
  scene.value?.setup(next);
});

definePageMeta({ layout: 'focus' });
useHead({ title: 'Тормозной путь' });
</script>

<template>
  <main class="flex flex-1 flex-col pb-safe-4">
    <PageHeader
      title="Тормозной путь"
      back-to="/"
    />
    <UTabs
      v-model="surface"
      :items="SURFACES"
      :content="false"
      color="neutral"
      class="w-full"
    />
    <TrainerStage
      ref="host"
      :has-failed="hasFailed"
    />
    <div
      class="mb-5"
      aria-live="polite"
    >
      <h2 class="mb-2 font-display text-2xl font-semibold text-highlighted">
        {{ verdict }}
      </h2>
      <dl class="flex min-h-12 gap-6">
        <div
          v-for="part in parts"
          :key="part.label"
        >
          <dt class="text-sm text-muted">
            {{ part.label }}
          </dt>
          <dd class="text-lg font-medium text-highlighted tabular-nums">
            {{ part.value }} м
          </dd>
        </div>
      </dl>
    </div>
    <div class="mb-6 flex items-center gap-5">
      <USlider
        v-model="speed"
        :min="20"
        :max="120"
        :step="5"
        color="neutral"
        aria-label="Скорость"
      />
      <span class="shrink-0 whitespace-nowrap text-lg font-medium text-highlighted tabular-nums">{{ speed }} км/ч</span>
    </div>
    <UButton
      label="Поехали"
      block
      :disabled="isMoving"
      @click="start"
    />
  </main>
</template>
