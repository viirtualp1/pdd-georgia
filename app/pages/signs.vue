<script setup lang="ts">
import type { Sign, SignGroup } from '~/types/content';

const { signs } = useContent();

const search = ref('');
const selected = ref<Sign | null>(null);
const isOpen = ref(false);

const groups = computed(() => {
  const query = search.value.trim().toLowerCase();
  const found = signs.filter(sign => `${sign.code} ${sign.title} ${sign.note}`.toLowerCase().includes(query));

  return Object.entries(SIGN_GROUP_NAMES)
    .map(([group, name]) => ({ name, signs: found.filter(sign => sign.group === group as SignGroup) }))
    .filter(group => group.signs.length);
});

function open (sign: Sign) {
  selected.value = sign;
  isOpen.value = true;
}

useHead({ title: 'Знаки' });
</script>

<template>
  <main>
    <PageHeader title="Знаки" />
    <UInput
      v-model="search"
      type="search"
      icon="i-ph-magnifying-glass"
      placeholder="Номер или слово"
      aria-label="Найти знак"
      class="mb-6 w-full"
    />
    <UButton
      v-if="!search"
      to="/run?set=signs"
      label="Угадать 10 знаков"
      block
      class="mb-12"
    />
    <p
      v-if="!groups.length"
      class="text-muted"
    >
      Ничего не нашлось
    </p>
    <section
      v-for="group in groups"
      :key="group.name"
      class="mb-12"
    >
      <h2 class="mb-4 text-muted">
        {{ group.name }}
      </h2>
      <ul class="grid grid-cols-4 gap-4 sm:grid-cols-6">
        <li
          v-for="sign in group.signs"
          :key="sign.code"
        >
          <UButton
            color="neutral"
            variant="link"
            class="h-auto w-full p-0"
            :aria-label="sign.title"
            @click="open(sign)"
          >
            <ContentFigure
              :figure="{ kind: 'sign', svg: sign.svg }"
              class="w-full"
            />
          </UButton>
        </li>
      </ul>
    </section>
    <UDrawer
      v-model:open="isOpen"
      :title="selected?.title"
      :description="selected?.note"
      :handle="!isIos"
    >
      <template #content>
        <div
          v-if="selected"
          class="relative mx-auto w-full max-w-xl px-5 pt-6 pb-safe-8 text-center ios:pb-safe-4"
        >
          <UButton
            v-if="isIos"
            icon="i-ph-x-bold"
            color="neutral"
            variant="outline"
            class="absolute top-4 right-4 z-10 size-11 ios:min-h-11 ios:p-0"
            aria-label="Закрыть"
            @click="() => { isOpen = false; }"
          />
          <SignObject
            :figure="{ kind: 'sign', svg: selected.svg }"
            class="mx-auto w-56"
          />
          <h2 class="mt-4 mb-2 font-display text-2xl font-semibold text-highlighted">
            {{ selected.title }}
          </h2>
          <p class="text-lg">
            {{ selected.note }}
          </p>
          <p class="mt-3 text-muted">
            {{ selected.code }}
          </p>
        </div>
      </template>
    </UDrawer>
  </main>
</template>
