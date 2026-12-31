<script setup lang="ts">
import type { Question } from '~/types/content';

const props = defineProps<{
  question: Question;
  selected: number | null;
  /** Shows which option is right. */
  isRevealed?: boolean;
}>();

const emit = defineEmits<{
  choose: [option: number];
}>();

function isRight (option: number) {
  return Boolean(props.isRevealed) && option === props.question.answer;
}

function isWrong (option: number) {
  return Boolean(props.isRevealed) && option === props.selected && option !== props.question.answer;
}

function optionClass (option: number) {
  if (isRight(option)) {
    return 'bg-success/10 text-success ring-2 ring-success ios:bg-success/10 ios:ring-2';
  }

  if (isWrong(option)) {
    return 'bg-error/10 text-error ring-2 ring-error ios:bg-error/10 ios:ring-2';
  }

  if (option === props.selected) {
    return 'ring-2 ring-inverted ios:ring-2';
  }

  return props.isRevealed ? 'text-dimmed' : '';
}

function chooseByKey (event: KeyboardEvent) {
  const option = Number(event.key) - 1;

  if (option in props.question.options) {
    emit('choose', option);
  }
}

onKeyStroke(['1', '2', '3', '4'], chooseByKey);
</script>

<template>
  <article class="space-y-6">
    <img
      v-if="props.question.photo"
      :key="props.question.photo.src"
      :src="props.question.photo.src"
      :width="props.question.photo.width"
      :height="props.question.photo.height"
      alt="Фото к вопросу"
      class="-mx-5 h-auto w-screen max-w-none bg-elevated sm:mx-0 sm:w-full"
    >
    <FigureGroup
      v-if="props.question.figures.length"
      :figures="props.question.figures"
    />
    <h1 class="font-display text-2xl leading-snug font-semibold text-pretty text-highlighted">
      {{ props.question.text }}
    </h1>
    <ul class="space-y-2.5">
      <li
        v-for="(option, i) in props.question.options"
        :key="option"
      >
        <UButton
          color="neutral"
          variant="outline"
          block
          class="h-auto min-h-14 justify-between py-3.5 text-left text-lg leading-snug font-normal ios:rounded-lg ios:px-4"
          :class="optionClass(i)"
          :aria-pressed="i === props.selected"
          @click="emit('choose', i)"
        >
          <span>{{ option }}</span>
          <UIcon
            :name="isWrong(i) ? 'i-ph-x-bold' : 'i-ph-check-bold'"
            class="size-5 shrink-0"
            :class="{ invisible: !isRight(i) && !isWrong(i) }"
          />
        </UButton>
      </li>
    </ul>
  </article>
</template>
