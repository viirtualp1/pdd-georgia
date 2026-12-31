<script setup lang="ts">
const RULES = [
  { value: '30', label: 'вопросов' },
  { value: '30', label: 'минут' },
  { value: '25', label: 'верных' }
];
const SHOWN_ATTEMPTS = 5;

const dateFormat = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' });
const examStore = useExamStore();
const progressStore = useProgressStore();

const attempts = computed(() => progressStore.exams.slice(-SHOWN_ATTEMPTS).reverse().map(exam => ({
  id: exam.finishedAt,
  isoDate: new Date(exam.finishedAt).toISOString(),
  date: dateFormat.format(exam.finishedAt),
  correct: exam.correct,
  isPassed: exam.correct >= EXAM_PASS
})));

function begin () {
  if (!examStore.isRunning) {
    examStore.start();
  }

  return navigateTo('/exam/run');
}

useHead({ title: 'Экзамен' });
</script>

<template>
  <main>
    <PageHeader title="Экзамен" />
    <dl class="mb-8 flex justify-between">
      <div
        v-for="rule in RULES"
        :key="rule.label"
        class="flex flex-col-reverse"
      >
        <dt class="text-muted">
          {{ rule.label }}
        </dt>
        <dd class="font-display text-6xl font-semibold tracking-tight text-highlighted">
          {{ rule.value }}
        </dd>
      </div>
    </dl>
    <UButton
      :label="examStore.isRunning ? 'Продолжить' : 'Начать'"
      block
      @click="begin"
    />
    <section
      v-if="attempts.length"
      class="mt-12"
    >
      <h2 class="mb-1 text-muted">
        Попытки
      </h2>
      <ul class="divide-y divide-default">
        <li
          v-for="attempt in attempts"
          :key="attempt.id"
          class="flex min-h-14 items-center justify-between text-lg"
        >
          <time :datetime="attempt.isoDate">{{ attempt.date }}</time>
          <span
            class="font-medium tabular-nums"
            :class="attempt.isPassed ? 'text-success' : 'text-error'"
          >{{ attempt.correct }}</span>
        </li>
      </ul>
    </section>
  </main>
</template>
