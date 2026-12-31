<template>
  <div class="mx-auto min-h-dvh max-w-xl px-5 pt-safe-4 pb-safe-28">
    <slot />
    <div class="pointer-events-none fixed inset-x-0 bottom-0 hidden h-20 scroll-edge-bottom ios:block" />
    <AppTabs />
  </div>
</template>
