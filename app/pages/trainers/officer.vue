<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue';
import type { OfficerPose, OfficerSide, Permission } from '~/utils/officer';

const POSES = Object.entries(POSE_NAMES).map(([value, label]) => ({ value: value as OfficerPose, label }));
const SIDES = Object.keys(SIDE_NAMES) as OfficerSide[];
const PERMISSIONS = Object.keys(PERMISSION_NAMES) as Permission[];

const host = useTemplateRef<ComponentPublicInstance>('host');
const pose = ref<OfficerPose>('side');
const side = ref<OfficerSide>('chest');
const isTesting = ref(false);
const chosen = ref<Permission | null>(null);

const { scene, hasFailed } = useScene(host, async (element, isDark) => {
  const { mountOfficer } = await import('~/three/officer');

  return mountOfficer(element, {
    isDark,
    pose: pose.value,
    side: side.value,
    onSideChange (next) {
      side.value = next;
    }
  });
});

const permission = computed(() => getPermission(pose.value, side.value));

function optionClass (option: Permission) {
  if (chosen.value === null) {
    return '';
  }

  if (option === permission.value) {
    return 'bg-success/10 text-success ring-2 ring-success ios:bg-success/10 ios:ring-2';
  }

  return option === chosen.value ? 'bg-error/10 text-error ring-2 ring-error ios:bg-error/10 ios:ring-2' : 'text-dimmed';
}

function choose (option: Permission) {
  chosen.value ??= option;
}

function ask () {
  isTesting.value = true;
  chosen.value = null;
  pose.value = pickRandom(POSES).value;
  side.value = pickRandom(SIDES);
  scene.value?.face(side.value);
}

function study () {
  isTesting.value = false;
  chosen.value = null;
}

watch(pose, next => scene.value?.setPose(next));

definePageMeta({ layout: 'focus' });
useHead({ title: 'Регулировщик' });
</script>

<template>
  <main class="flex flex-1 flex-col pb-safe-4">
    <PageHeader
      title="Регулировщик"
      back-to="/"
    />
    <UTabs
      v-if="!isTesting"
      v-model="pose"
      :items="POSES"
      :content="false"
      color="neutral"
      class="w-full"
    />
    <TrainerStage
      ref="host"
      :has-failed="hasFailed"
      :class="{ 'pointer-events-none': isTesting }"
    />
    <template v-if="isTesting">
      <ul class="mb-4 grid grid-cols-2 gap-2.5">
        <li
          v-for="option in PERMISSIONS"
          :key="option"
        >
          <UButton
            :label="PERMISSION_NAMES[option]"
            color="neutral"
            variant="outline"
            class="w-full px-2 text-base"
            :class="optionClass(option)"
            @click="choose(option)"
          />
        </li>
      </ul>
      <div class="flex gap-2.5">
        <UButton
          label="Изучать"
          color="neutral"
          variant="ghost"
          class="flex-1"
          @click="study"
        />
        <UButton
          label="Дальше"
          class="flex-1"
          :disabled="chosen === null"
          @click="ask"
        />
      </div>
    </template>
    <template v-else>
      <div
        class="mb-5"
        aria-live="polite"
      >
        <h2 class="font-display text-2xl font-semibold text-highlighted">
          {{ PERMISSION_NAMES[permission] }}
        </h2>
        <p class="text-lg">
          {{ SIDE_NAMES[side] }}
        </p>
      </div>
      <UButton
        label="Проверить себя"
        block
        @click="ask"
      />
    </template>
  </main>
</template>
