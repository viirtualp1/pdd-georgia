<script setup lang="ts">
const MAX_RESULTS = 20;

const { tickets, topics } = useContent();
const progressStore = useProgressStore();

const search = ref('');

const query = computed(() => search.value.trim().toLowerCase());
const results = computed(() => {
  if (/^\d+$/.test(query.value)) {
    return tickets.filter(ticket => String(ticket.number) === query.value);
  }

  return query.value ? tickets.filter(ticket => ticket.text.toLowerCase().includes(query.value)) : [];
});
const topicRows = computed(() => topics.map(topic => {
  const { solved, total } = progressStore.topicProgress(topic.id);

  return { topic, value: solved ? `${solved}/${total}` : `${total}`, progress: solved / total };
}));

useHead({ title: 'Билеты' });
</script>

<template>
  <main>
    <PageHeader title="Билеты" />
    <UInput
      v-model="search"
      type="search"
      icon="i-ph-magnifying-glass"
      placeholder="Номер или слово"
      aria-label="Найти билет"
      class="mb-6 w-full"
    />

    <section
      v-if="query"
      aria-live="polite"
    >
      <p
        v-if="!results.length"
        class="text-muted"
      >
        Ничего не нашлось
      </p>
      <ul>
        <RowLink
          v-for="ticket in results.slice(0, MAX_RESULTS)"
          :key="ticket.number"
          :to="`/run?set=ticket&number=${ticket.number}`"
          :label="ticket.text"
          :value="String(ticket.number)"
        />
      </ul>
      <p
        v-if="results.length > MAX_RESULTS"
        class="mt-4 text-muted"
      >
        И ещё {{ results.length - MAX_RESULTS }}
      </p>
    </section>

    <template v-else>
      <UButton
        to="/run?set=mixed"
        label="20 вперемешку"
        block
      />
      <ul class="mt-4 mb-12">
        <RowLink
          to="/run?set=new"
          label="Новые"
          :value="String(progressStore.newTickets.length)"
          :disabled="!progressStore.newTickets.length"
        />
        <RowLink
          to="/run?set=failed"
          label="Ошибки"
          :value="String(progressStore.failedTickets.length)"
          :disabled="!progressStore.failedTickets.length"
        />
      </ul>
      <h2 class="mb-1 text-muted">
        По темам
      </h2>
      <ul>
        <RowLink
          v-for="{ topic, value, progress } in topicRows"
          :key="topic.id"
          :to="`/run?set=topic&topic=${topic.id}`"
          :label="topic.title"
          :value="value"
          :progress="progress"
        />
      </ul>
    </template>
  </main>
</template>
