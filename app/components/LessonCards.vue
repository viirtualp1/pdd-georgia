<script setup lang="ts">
import type { LessonCard } from '~/types/content';

const props = defineProps<{
  cards: LessonCard[];
}>();
</script>

<template>
  <div class="space-y-12">
    <section
      v-for="card in props.cards"
      :key="card.title"
      class="space-y-4"
    >
      <FigureGroup
        v-if="card.figures.length"
        :figures="card.figures"
      />
      <h2 class="font-display text-2xl font-semibold text-highlighted">
        {{ card.title }}
      </h2>
      <dl
        v-if="card.facts.length"
        class="divide-y divide-default"
      >
        <div
          v-for="fact in card.facts"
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
        class="text-lg leading-relaxed"
        v-html="card.text"
      />
    </section>
  </div>
</template>
