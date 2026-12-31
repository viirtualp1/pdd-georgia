<script setup lang="ts">
const TABS = [
  { to: '/', label: 'Учёба', icon: 'i-ph-book-open', activeIcon: 'i-ph-book-open-fill' },
  { to: '/tickets', label: 'Билеты', icon: 'i-ph-cards', activeIcon: 'i-ph-cards-fill' },
  { to: '/signs', label: 'Знаки', icon: 'i-ph-traffic-sign', activeIcon: 'i-ph-traffic-sign-fill' },
  { to: '/exam', label: 'Экзамен', icon: 'i-ph-exam', activeIcon: 'i-ph-exam-fill' }
];

const route = useRoute();

const currentPath = computed(() => route.path.replace(/(.)\/$/, '$1'));
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-10 border-t border-default bg-default pb-safe-0 ios:inset-x-5 ios:bottom-floating ios:rounded-full ios:border-0 ios:p-1 ios:glass"
    aria-label="Разделы"
  >
    <ul class="mx-auto flex max-w-xl">
      <li
        v-for="tab in TABS"
        :key="tab.to"
        class="flex-1"
      >
        <ULink
          :to="tab.to"
          :active="currentPath === tab.to"
          class="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ios:h-13 ios:gap-0.5 ios:rounded-full"
          active-class="text-highlighted ios:bg-elevated"
          inactive-class="text-dimmed ios:text-highlighted"
        >
          <UIcon
            :name="isIos || currentPath === tab.to ? tab.activeIcon : tab.icon"
            class="size-6"
          />
          <span>{{ tab.label }}</span>
        </ULink>
      </li>
    </ul>
  </nav>
</template>
