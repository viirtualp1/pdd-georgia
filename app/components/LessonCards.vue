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
      :key="card.id"
      class="space-y-4"
    >
      <FigureGroup
        v-if="card.figures.length"
        :figures="card.figures"
      />
      <h2 class="font-display text-2xl font-semibold text-highlighted">
        {{ card.title }}
      </h2>
      <CardBody
        :card="card"
        class="text-lg"
      />
    </section>
  </div>
</template>
