<script setup lang="ts">
const examStore = useExamStore();
const { getQuestion } = useContent();

// Taken once: starting the next exam clears the result while this page is still leaving.
const exam = examStore.finished;

const results = exam?.ticketNumbers.map((number, i) => ({
  question: getQuestion(ticketId(number))!,
  selected: exam.answers[i] ?? null,
  isCorrect: examStore.isCorrect(exam, i)
})) ?? [];
const correct = results.filter(result => result.isCorrect).length;
const mistakes = results.filter(result => !result.isCorrect);

function restart () {
  examStore.start();

  return navigateTo('/exam/run', { replace: true });
}

definePageMeta({
  layout: 'focus',
  middleware: () => {
    if (!useExamStore().finished) {
      return navigateTo('/exam', { replace: true });
    }
  }
});
useHead({ title: 'Результат экзамена' });
</script>

<template>
  <main class="flex-1 pb-safe-8">
    <header class="flex flex-col items-center py-14">
      <h1
        class="order-last text-xl font-medium"
        :class="correct >= EXAM_PASS ? 'text-success' : 'text-error'"
      >
        {{ correct >= EXAM_PASS ? 'Сдан' : 'Не сдан' }}
      </h1>
      <p class="font-display text-9xl font-semibold tracking-tighter text-highlighted">
        {{ correct }}
      </p>
    </header>
    <div class="space-y-2.5">
      <UButton
        label="Ещё раз"
        block
        @click="restart"
      />
      <UButton
        to="/exam"
        replace
        label="Готово"
        color="neutral"
        variant="outline"
        block
      />
    </div>
    <section
      v-if="mistakes.length"
      class="mt-14 space-y-14"
    >
      <h2 class="font-display text-2xl font-semibold text-highlighted">
        Ошибки
      </h2>
      <div
        v-for="{ question, selected } in mistakes"
        :key="question.id"
        class="space-y-3"
      >
        <QuestionView
          :question="question"
          :selected="selected"
          is-revealed
        />
        <TopicRules
          v-if="question.topicId"
          :topic-id="question.topicId"
        />
      </div>
    </section>
  </main>
</template>
