<script setup lang="ts">
import type { Question } from '~/types/content';

const props = defineProps<{
  questions: Question[];
}>();

const emit = defineEmits<{
  close: [];
  finish: [correct: number];
}>();

const progressStore = useProgressStore();
const reducedMotion = usePreferredReducedMotion();

// A question answered wrong goes to the end of the queue and comes back in the same run
// with its options in another order.
const queue = ref([...props.questions]);
const position = ref(0);
const selected = ref<number | null>(null);
const correctIds = ref(new Set<string>());
const answeredIds = ref(new Set<string>());
const ruleElement = useTemplateRef('rule');

const question = computed(() => queue.value[position.value]!);
const isAnswered = computed(() => selected.value !== null);
const isCorrect = computed(() => selected.value === question.value.answer);
const nextPhoto = computed(() => queue.value[position.value + 1]?.photo?.src);

function choose (option: number) {
  if (isAnswered.value) {
    return;
  }

  selected.value = option;

  const { id } = question.value;

  if (!answeredIds.value.has(id)) {
    answeredIds.value.add(id);
    progressStore.answer(id, isCorrect.value);

    if (isCorrect.value) {
      correctIds.value.add(id);
    }
  }

  if (!isCorrect.value) {
    queue.value.push(shuffleOptions(question.value));
  }
}

function next () {
  if (!isAnswered.value) {
    return;
  }

  if (position.value === queue.value.length - 1) {
    emit('finish', correctIds.value.size);
    return;
  }

  position.value++;
  selected.value = null;
  window.scrollTo(0, 0);
}

onKeyStroke('Enter', event => {
  event.preventDefault();
  next();
});

// The scroll margin leaves room above the rule, so the right option stays in view.
watch(ruleElement, element => {
  element?.scrollIntoView({ behavior: reducedMotion.value === 'reduce' ? 'instant' : 'smooth' });
});

watch(nextPhoto, src => {
  if (src) {
    new Image().src = src;
  }
}, { immediate: true });
</script>

<template>
  <div class="flex flex-1 flex-col">
    <FocusHeader
      :progress="(position + (isAnswered ? 1 : 0)) / queue.length"
      @close="emit('close')"
    >
      <span v-if="question.ticketNumber">№ {{ question.ticketNumber }}</span>
    </FocusHeader>
    <main
      class="flex-1 pb-6"
      :class="question.photo ? '' : 'pt-6'"
    >
      <QuestionView
        :key="position"
        :question="question"
        :selected="selected"
        :is-revealed="isAnswered"
        @choose="choose"
      />
      <div
        v-if="isAnswered && question.rule"
        ref="rule"
        class="mt-10 scroll-mt-80"
      >
        <LessonCards :cards="[question.rule]" />
      </div>
    </main>
    <ActionBar
      v-if="isAnswered"
      :is-panel="Boolean(question.explanation)"
      class="space-y-3"
      aria-live="polite"
    >
      <p v-if="question.explanation">
        {{ question.explanation }}
        <span
          v-if="question.source"
          class="text-muted"
        >{{ question.source }}.</span>
      </p>
      <UButton
        label="Дальше"
        block
        @click="next"
      />
    </ActionBar>
  </div>
</template>
