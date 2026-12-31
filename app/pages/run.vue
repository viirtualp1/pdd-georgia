<script setup lang="ts">
import type { QuestionSetName } from '~/composables/useQuestionSet';
import type { Question } from '~/types/content';

const HOME: Record<QuestionSetName, string> = {
  lesson: '/',
  topic: '/',
  mixed: '/tickets',
  new: '/tickets',
  failed: '/tickets',
  ticket: '/tickets',
  review: '/',
  signs: '/signs'
};

const route = useRoute();
const router = useRouter();
const { topicById } = useContent();
const { buildSet } = useQuestionSet();
const progressStore = useProgressStore();

const attempt = ref(0);
const questions = shallowRef<Question[]>([]);
const correct = ref<number | null>(null);

const setName = computed(() => {
  const name = String(route.query.set);

  return name in HOME ? name as QuestionSetName : 'mixed';
});
const topicId = computed(() => String(route.query.topic ?? ''));
const parentPath = computed(() => topicById.has(topicId.value) ? `/topics/${topicId.value}` : HOME[setName.value]);

function start () {
  questions.value = buildSet({ set: setName.value, topicId: topicId.value, number: Number(route.query.number) });
  correct.value = null;
  attempt.value++;
}

function finish (count: number) {
  correct.value = count;

  if (setName.value === 'lesson') {
    progressStore.finishLesson(topicId.value);
  }
}

function close () {
  if (router.options.history.state.back) {
    router.back();
    return;
  }

  return navigateTo(parentPath.value, { replace: true });
}

watch(() => route.query, start, { immediate: true });

definePageMeta({ layout: 'focus' });
useHead({ title: 'Вопросы' });
</script>

<template>
  <RunResult
    v-if="correct !== null"
    :correct="correct"
    :total="questions.length"
  >
    <UButton
      v-if="setName === 'lesson'"
      :to="`/run?set=topic&topic=${topicId}`"
      replace
      label="Билеты этой темы"
      block
    />
    <UButton
      v-else-if="setName !== 'ticket'"
      label="Ещё"
      block
      @click="start"
    />
    <UButton
      label="Готово"
      color="neutral"
      variant="outline"
      block
      @click="close"
    />
  </RunResult>
  <QuizRunner
    v-else-if="questions.length"
    :key="attempt"
    :questions="questions"
    @close="close"
    @finish="finish"
  />
  <main
    v-else
    class="flex flex-1 flex-col justify-center gap-8 pb-safe-8"
  >
    <h1 class="font-display text-3xl font-semibold text-highlighted">
      Вопросов здесь пока нет
    </h1>
    <UButton
      label="Назад"
      block
      @click="close"
    />
  </main>
</template>
