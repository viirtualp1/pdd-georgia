<script setup lang="ts">
const props = defineProps<{
  topicId: string;
}>();

const { topicById } = useContent();

const topic = computed(() => topicById.get(props.topicId));
</script>

<template>
  <UDrawer
    v-if="topic"
    :title="topic.title"
    :handle="false"
    close
  >
    <UButton
      label="Правила темы"
      color="neutral"
      variant="link"
      size="lg"
      class="px-0"
    />
    <template #body>
      <LessonCards :cards="topic.cards" />
    </template>
  </UDrawer>
</template>
