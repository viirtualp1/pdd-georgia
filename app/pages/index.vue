<script setup lang="ts">
import type { Topic, TopicStage } from '~/types/content';

const STAGES: TopicStage[] = ['yard', 'city', 'exam'];
const FINAL_SIGN = '2.1';
const TRAINERS = [
  { to: '/trainers/junction', label: 'Кто едет первым' },
  { to: '/trainers/officer', label: 'Регулировщик' },
  { to: '/trainers/braking', label: 'Тормозной путь' }
];

const { topics, signByCode } = useContent();
const progressStore = useProgressStore();

const hero = computed(() => {
  const topic = progressStore.nextTopic;

  if (topic) {
    const isStarted = progressStore.topicProgress(topic.id).solved > 0;

    return {
      title: topic.title,
      figure: topic.icon,
      action: isStarted ? 'Продолжить' : 'Начать',
      to: isStarted ? `/run?set=topic&topic=${topic.id}` : `/topics/${topic.id}`
    };
  }

  return {
    title: 'Все темы пройдены',
    figure: { kind: 'sign' as const, svg: signByCode.get(FINAL_SIGN)!.svg },
    action: 'Решать билеты',
    to: '/run?set=mixed'
  };
});
const stages = computed(() => STAGES.map(stage => ({
  stage,
  name: STAGE_NAMES[stage],
  topics: topics.filter(topic => topic.stage === stage).map(toRow)
})));

function toRow (topic: Topic) {
  const { solved, total } = progressStore.topicProgress(topic.id);

  return { topic, value: `${solved} из ${total}`, progress: solved / total };
}

useHead({ title: 'ПДД Грузии' });
</script>

<template>
  <main>
    <PageHeader title="ПДД Грузии">
      <template #actions>
        <InstallButton />
        <UTooltip text="О приложении">
          <UButton
            to="/about"
            icon="i-ph-info"
            color="neutral"
            variant="ghost"
            class="size-12 ios:size-11 ios:min-h-11 ios:p-0"
            aria-label="О приложении"
          />
        </UTooltip>
      </template>
    </PageHeader>

    <section class="mb-14">
      <SignObject
        :figure="hero.figure"
        class="mx-auto w-64"
      />
      <h2 class="mt-6 mb-5 text-center font-display text-2xl font-semibold text-highlighted">
        {{ hero.title }}
      </h2>
      <div class="space-y-2.5">
        <UButton
          :to="hero.to"
          :label="hero.action"
          block
        />
        <UButton
          v-if="progressStore.dueIds.length"
          to="/run?set=review"
          :label="`Повторить ${progressStore.dueIds.length}`"
          color="neutral"
          variant="outline"
          block
        />
      </div>
    </section>

    <section
      v-for="{ stage, name, topics: rows } in stages"
      :key="stage"
      class="mb-12"
    >
      <h2 class="mb-1 text-muted">
        {{ name }}
      </h2>
      <ul>
        <RowLink
          v-for="{ topic, value, progress } in rows"
          :key="topic.id"
          :to="`/topics/${topic.id}`"
          :label="topic.title"
          :value="value"
          :progress="progress"
        >
          <template #leading>
            <ContentFigure
              :figure="topic.icon"
              class="size-10 shrink-0"
            />
          </template>
        </RowLink>
      </ul>
    </section>

    <section>
      <h2 class="mb-1 text-muted">
        Тренажёры
      </h2>
      <ul>
        <RowLink
          v-for="trainer in TRAINERS"
          :key="trainer.to"
          :to="trainer.to"
          :label="trainer.label"
        />
      </ul>
    </section>
  </main>
</template>
