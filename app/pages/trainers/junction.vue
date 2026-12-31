<script setup lang="ts">
import { CAR_PAINT } from '~/three/models';
import type { ComponentPublicInstance } from 'vue';
import type { Junction, JunctionCar, JunctionLevel } from '~/utils/junction';

const LEVELS: { value: JunctionLevel; label: string }[] = [
  { value: 'equal', label: 'Равные' },
  { value: 'main-straight', label: 'Главная прямо' },
  { value: 'main-turns', label: 'С поворотом' }
];

const { signByCode } = useContent();
const progressStore = useProgressStore();

const host = useTemplateRef<ComponentPublicInstance>('host');
const level = ref<JunctionLevel>('equal');
const junction = shallowRef<Junction>(createJunction('equal', 2));
const waiting = shallowRef<JunctionCar[]>(junction.value.cars);
const streak = ref(0);
const hasMistake = ref(false);
const message = ref('');

const { scene, hasFailed, rebuild } = useScene(host, async (element, isDark) => {
  const { mountJunction } = await import('~/three/junction');
  const handle = mountJunction(element, junction.value, {
    isDark,
    signs: { main: signByCode.get('2.1')!.svg, yield: signByCode.get('2.3')!.svg },
    onSelect: choose
  });

  // A theme change rebuilds the scene in the middle of a round.
  junction.value.cars.forEach((car, i) => {
    if (!waiting.value.includes(car)) {
      handle.drive(i);
    }
  });

  return handle;
});

const isSolved = computed(() => waiting.value.length === 0);

function carCount () {
  if (level.value === 'equal') {
    return streak.value > 2 ? 3 : 2;
  }

  return Math.min(4, 2 + Math.floor(streak.value / 2));
}

function startRound () {
  junction.value = createJunction(level.value, carCount());
  waiting.value = junction.value.cars;
  hasMistake.value = false;
  message.value = '';
  rebuild();
}

function choose (index: number) {
  const { cars, main } = junction.value;
  const car = cars[index]!;

  if (!waiting.value.includes(car)) {
    return;
  }

  const rival = waiting.value.find(other => other !== car && yieldReason(car, other, main));

  if (rival) {
    message.value = `${capitalize(CAR_NAMES[car.color])} ждёт: ${yieldReason(car, rival, main)}.`;
    hasMistake.value = true;
    streak.value = 0;
    scene.value?.collide(index, cars.indexOf(rival));
    return;
  }

  waiting.value = waiting.value.filter(other => other !== car);
  message.value = '';
  scene.value?.drive(index);

  if (isSolved.value && !hasMistake.value) {
    streak.value++;
    progressStore.saveJunctionStreak(streak.value);
  }
}

watch(level, () => {
  streak.value = 0;
  startRound();
});

definePageMeta({ layout: 'focus' });
useHead({ title: 'Кто едет первым' });
</script>

<template>
  <main class="flex flex-1 flex-col pb-safe-4">
    <PageHeader
      title="Кто едет первым"
      back-to="/"
    />
    <UTabs
      v-model="level"
      :items="LEVELS"
      :content="false"
      color="neutral"
      class="w-full"
    />
    <TrainerStage
      ref="host"
      :has-failed="hasFailed"
    />
    <p
      class="mb-4 min-h-14 text-lg"
      aria-live="polite"
    >
      {{ message || (isSolved ? `Подряд без ошибок: ${streak}, рекорд ${progressStore.junctionRecord}` : 'Нажимай на машины по очереди') }}
    </p>
    <UButton
      v-if="isSolved"
      label="Дальше"
      block
      @click="startRound"
    />
    <ul
      v-else
      class="flex gap-2.5"
    >
      <li
        v-for="(car, i) in junction.cars"
        :key="car.color"
        class="flex-1"
      >
        <UButton
          color="neutral"
          variant="outline"
          class="w-full px-0"
          :disabled="!waiting.includes(car)"
          :aria-label="`${capitalize(CAR_NAMES[car.color])} машина`"
          @click="choose(i)"
        >
          <span
            class="size-5 rounded-full ring ring-accented"
            :style="{ background: CAR_PAINT[car.color] }"
          />
        </UButton>
      </li>
    </ul>
  </main>
</template>
