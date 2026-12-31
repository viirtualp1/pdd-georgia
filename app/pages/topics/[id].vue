<script setup lang="ts">
import type { TrainerId } from '~/types/content';

const TRAINER_NAMES: Record<TrainerId, string> = {
  junction: 'Кто едет первым',
  officer: 'Обойти регулировщика',
  braking: 'Проверить тормозной путь'
};

const route = useRoute();
const { topicById } = useContent();
const progressStore = useProgressStore();

const topic = findTopic();

const action = computed(() => {
  const { solved, total } = progressStore.topicProgress(topic.id);

  if (solved === total) {
    return 'Повторить';
  }

  return solved ? 'Продолжить' : 'К вопросам';
});

function findTopic () {
  const found = topicById.get(String(route.params.id));

  if (!found) {
    throw createError({ status: 404, statusText: 'Такой темы нет' });
  }

  return found;
}

definePageMeta({ layout: 'focus' });
useHead({ title: topic.title });
</script>

<template>
  <div class="flex flex-1 flex-col">
    <main class="flex-1 pb-10">
      <PageHeader
        :title="topic.title"
        back-to="/"
      />
      <LessonCards :cards="topic.cards" />
      <UButton
        v-if="topic.trainer"
        :to="`/trainers/${topic.trainer}`"
        :label="TRAINER_NAMES[topic.trainer]"
        color="neutral"
        variant="outline"
        block
        class="mt-12"
      />
    </main>
    <ActionBar>
      <UButton
        :to="`/run?set=topic&topic=${topic.id}`"
        :label="action"
        block
      />
    </ActionBar>
  </div>
</template>
