<script setup lang="ts">
import type { LessonCard } from '~/types/content';

const props = defineProps<{
  card: LessonCard;
}>();

const { signByCode } = useContent();

const signRows = computed(() => (props.card.signs ?? []).map(({ code, text }) => ({
  code,
  text,
  svg: signByCode.get(code)!.svg
})));
</script>

<template>
  <div class="space-y-4">
    <dl
      v-if="props.card.facts.length"
      class="divide-y divide-default"
    >
      <div
        v-for="fact in props.card.facts"
        :key="fact.label"
        class="flex items-baseline justify-between gap-4 py-2.5"
      >
        <dt>{{ fact.label }}</dt>
        <dd class="font-display text-xl font-semibold text-highlighted">
          {{ fact.value }}
        </dd>
      </div>
    </dl>
    <p
      v-if="props.card.text"
      class="leading-relaxed"
      v-html="props.card.text"
    />
    <ul
      v-if="props.card.items"
      class="list-disc space-y-2 pl-5 leading-snug marker:text-dimmed"
    >
      <li
        v-for="item in props.card.items"
        :key="item"
        v-html="item"
      />
    </ul>
    <ul
      v-if="signRows.length"
      class="space-y-4"
    >
      <li
        v-for="sign in signRows"
        :key="sign.code"
        class="flex items-center gap-4"
      >
        <ContentFigure
          :figure="{ kind: 'sign', svg: sign.svg }"
          class="w-14 shrink-0"
        />
        <p
          class="leading-snug"
          v-html="sign.text"
        />
      </li>
    </ul>
  </div>
</template>
