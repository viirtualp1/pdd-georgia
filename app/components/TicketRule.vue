<script setup lang="ts">
import type { LessonCard } from '~/types/content';

const props = defineProps<{
  rule: LessonCard;
}>();
</script>

<template>
  <UDrawer
    :title="props.rule.title"
    :handle="false"
    close
  >
    <UButton
      label="Правило"
      color="neutral"
      variant="link"
      size="lg"
      class="px-0"
    />
    <template #body>
      <CardBody
        :card="props.rule"
        class="text-lg"
      />
    </template>
  </UDrawer>
</template>
