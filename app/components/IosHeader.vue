<script setup lang="ts">
const props = defineProps<{
  title: string;
  backTo?: string;
}>();

// The large title counts as gone once it slides under the toolbar.
const TOOLBAR_MARGIN = '-90px 0px 0px 0px';

const largeTitle = useTemplateRef<HTMLElement>('largeTitle');
const { y: scrollY } = useWindowScroll();
const isLargeTitleVisible = useElementVisibility(largeTitle, { rootMargin: TOOLBAR_MARGIN, initialValue: true });
</script>

<template>
  <header class="mb-6">
    <div class="pointer-events-none fixed inset-x-0 top-0 z-10 px-4 pt-safe-1 pb-5">
      <div
        class="absolute inset-0 scroll-edge-top transition-opacity"
        :class="{ 'opacity-0': scrollY <= 0 }"
      />
      <div class="relative mx-auto flex h-11 max-w-xl items-center gap-2 *:pointer-events-auto">
        <div class="min-w-11">
          <UButton
            v-if="props.backTo"
            :to="props.backTo"
            icon="i-ph-caret-left-bold"
            color="neutral"
            variant="glass"
            class="size-11 ios:min-h-11 ios:p-0"
            aria-label="Назад"
          />
        </div>
        <p
          class="min-w-0 flex-1 truncate text-center font-semibold text-highlighted transition-opacity"
          :class="{ 'opacity-0': isLargeTitleVisible }"
          aria-hidden="true"
        >
          {{ props.title }}
        </p>
        <div class="min-w-11">
          <div
            v-if="$slots.actions"
            class="flex rounded-full glass"
          >
            <slot name="actions" />
          </div>
        </div>
      </div>
    </div>
    <h1
      ref="largeTitle"
      class="pt-12 text-4xl font-bold text-highlighted"
    >
      {{ props.title }}
    </h1>
  </header>
</template>
