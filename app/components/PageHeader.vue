<script setup lang="ts">
const props = defineProps<{
  title: string;
  backTo?: string;
}>();
</script>

<template>
  <IosHeader
    v-if="isIos"
    :title="props.title"
    :back-to="props.backTo"
  >
    <template
      v-if="$slots.actions"
      #actions
    >
      <slot name="actions" />
    </template>
  </IosHeader>
  <header
    v-else
    class="mb-6"
  >
    <UTooltip
      v-if="props.backTo"
      text="Назад"
    >
      <UButton
        :to="props.backTo"
        icon="i-ph-arrow-left"
        color="neutral"
        variant="ghost"
        class="-ml-3 size-12"
        aria-label="Назад"
      />
    </UTooltip>
    <div class="flex min-h-12 items-center justify-between">
      <h1 class="font-display text-4xl font-semibold tracking-tight text-highlighted">
        {{ props.title }}
      </h1>
      <div
        v-if="$slots.actions"
        class="-mr-3 flex"
      >
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
