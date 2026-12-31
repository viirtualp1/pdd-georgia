<script setup lang="ts">
const FACTS = [
  { label: 'Первая попытка', value: '55 ₾' },
  { label: 'Пересдача, с 7-го дня', value: '40 ₾' },
  { label: 'На площадку после теории', value: '30 дней' },
  { label: 'На город после площадки', value: '1 год' }
];
const SOURCES = [
  { label: 'Билеты: приказ МВД Грузии № 814', to: 'https://matsne.gov.ge/ka/document/view/2540160' },
  { label: 'Перевод и фото билетов', to: 'https://github.com/okplanbo/geo-driving-theory-practice' },
  { label: 'Закон о дорожном движении', to: 'https://matsne.gov.ge/ru/document/view/2169396' },
  { label: 'Изъятые билеты и сроки', to: 'https://drv.ge/question-bank-updates/ru' }
];

const progressStore = useProgressStore();
const photos = usePhotoCache();

const isResetOpen = ref(false);

function reset () {
  progressStore.reset();
  isResetOpen.value = false;
}

onMounted(photos.refresh);

useHead({ title: 'О приложении' });
</script>

<template>
  <main>
    <PageHeader
      title="О приложении"
      back-to="/"
    />
    <section class="mb-12">
      <h2 class="mb-1 text-muted">
        Настоящий экзамен
      </h2>
      <dl class="divide-y divide-default">
        <div
          v-for="fact in FACTS"
          :key="fact.label"
          class="flex min-h-14 items-center justify-between gap-4 text-lg"
        >
          <dt>{{ fact.label }}</dt>
          <dd class="font-medium text-highlighted tabular-nums">
            {{ fact.value }}
          </dd>
        </div>
      </dl>
    </section>

    <section
      v-if="photos.isSupported"
      class="mb-12"
    >
      <h2 class="mb-1 text-muted">
        Без интернета
      </h2>
      <p class="flex min-h-14 items-center justify-between text-lg">
        <span>Фото к билетам</span>
        <span class="font-medium text-highlighted tabular-nums">{{ photos.cached.value }} из {{ photos.total.value }}</span>
      </p>
      <UButton
        v-if="!photos.isComplete.value"
        label="Скачать, 12 МБ"
        color="neutral"
        variant="outline"
        block
        :loading="photos.isLoading.value"
        @click="photos.download"
      />
      <p
        v-if="photos.hasFailed.value"
        class="mt-3 text-error"
      >
        Не всё скачалось. Проверь интернет и нажми ещё раз.
      </p>
    </section>

    <section class="mb-12">
      <h2 class="mb-1 text-muted">
        Источники, проверено 31.12.2026
      </h2>
      <ul class="divide-y divide-default">
        <li
          v-for="source in SOURCES"
          :key="source.to"
        >
          <ULink
            :to="source.to"
            target="_blank"
            class="flex min-h-14 items-center text-lg text-default"
          >
            {{ source.label }}
          </ULink>
        </li>
      </ul>
    </section>

    <UDrawer
      v-model:open="isResetOpen"
      title="Сбросить прогресс?"
      description="Ответы, уроки и попытки экзамена удалятся. Вернуть их нельзя."
      :handle="false"
    >
      <UButton
        label="Сбросить прогресс"
        color="error"
        variant="ghost"
        block
      />
      <template #footer>
        <UButton
          label="Сбросить"
          color="error"
          block
          @click="reset"
        />
        <UButton
          label="Отмена"
          color="neutral"
          variant="ghost"
          block
          @click="() => { isResetOpen = false; }"
        />
      </template>
    </UDrawer>
  </main>
</template>
