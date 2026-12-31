<script setup lang="ts">
const examStore = useExamStore();
const { getQuestion } = useContent();
const now = useNow({ scheduler: tick => useIntervalFn(tick, 1000) });

const isMapOpen = ref(false);

const session = computed(() => examStore.session);
const question = computed(() => {
  const number = session.value?.ticketNumbers[session.value.current];

  return number === undefined ? null : getQuestion(ticketId(number));
});
const answeredCount = computed(() => session.value?.answers.filter(answer => answer !== null).length ?? 0);
const secondsLeft = computed(() => {
  const passed = Math.floor((now.value.getTime() - (session.value?.startedAt ?? 0)) / 1000);

  return Math.min(EXAM_SECONDS, Math.max(0, EXAM_SECONDS - passed));
});
const unanswered = computed(() => EXAM_SIZE - answeredCount.value);

function choose (option: number) {
  examStore.choose(option);
  window.scrollTo(0, 0);
}

function goTo (index: number) {
  examStore.goTo(index);
  isMapOpen.value = false;
  window.scrollTo(0, 0);
}

function finish () {
  examStore.finish();

  return navigateTo('/exam/result', { replace: true });
}

function cancel () {
  examStore.cancel();

  return navigateTo('/exam', { replace: true });
}

function mapButtonClass (index: number) {
  if (index === session.value?.current) {
    return 'ring-2 ring-inverted ios:ring-2';
  }

  return session.value?.answers[index] === null ? 'text-muted' : 'bg-accented ios:bg-accented';
}

watch(secondsLeft, seconds => {
  if (seconds === 0 && session.value) {
    finish();
  }
}, { immediate: true });

definePageMeta({
  layout: 'focus',
  middleware: () => {
    if (!useExamStore().isRunning) {
      return navigateTo('/exam', { replace: true });
    }
  }
});
useHead({ title: 'Экзамен' });
</script>

<template>
  <div
    v-if="session && question"
    class="flex flex-1 flex-col"
  >
    <FocusHeader
      :progress="answeredCount / EXAM_SIZE"
      close-label="Выйти, экзамен сохранится"
      @close="navigateTo('/exam', { replace: true })"
    >
      <time
        class="text-lg font-medium"
        :class="secondsLeft < 300 ? 'text-error' : 'text-highlighted'"
        role="timer"
      >{{ formatClock(secondsLeft) }}</time>
    </FocusHeader>
    <main
      class="flex-1 pb-6"
      :class="question.photo ? '' : 'pt-6'"
    >
      <QuestionView
        :key="session.current"
        :question="question"
        :selected="session.answers[session.current] ?? null"
        @choose="choose"
      />
    </main>
    <ActionBar class="flex gap-2.5">
      <UDrawer
        v-model:open="isMapOpen"
        title="Вопросы"
        :handle="false"
        close
      >
        <UButton
          :label="`${session.current + 1} из ${EXAM_SIZE}`"
          color="neutral"
          variant="glass"
          class="flex-1 tabular-nums"
        />
        <template #body>
          <ol class="grid grid-cols-6 gap-2">
            <li
              v-for="(number, i) in session.ticketNumbers"
              :key="number"
            >
              <UButton
                :label="String(i + 1)"
                color="neutral"
                variant="outline"
                class="h-12 w-full px-0 tabular-nums ios:min-h-11 ios:py-0"
                :class="mapButtonClass(i)"
                :aria-current="i === session.current"
                @click="goTo(i)"
              />
            </li>
          </ol>
          <div class="mt-8 space-y-2.5">
            <UButton
              :label="unanswered ? `Завершить, без ответа ${unanswered}` : 'Завершить'"
              :color="unanswered ? 'neutral' : 'primary'"
              :variant="unanswered ? 'outline' : 'solid'"
              block
              @click="finish"
            />
            <UButton
              label="Сбросить экзамен"
              color="error"
              variant="ghost"
              block
              @click="cancel"
            />
          </div>
        </template>
      </UDrawer>
      <UButton
        v-if="!unanswered"
        label="Завершить"
        class="flex-1"
        @click="finish"
      />
    </ActionBar>
  </div>
</template>
