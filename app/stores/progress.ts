import type { Topic } from '~/types/content';
import type { Memory } from '~/utils/schedule';

interface ExamAttempt {
  finishedAt: number;
  correct: number;
}

interface Progress {
  answers: Record<string, Memory>;
  /** Topic id to the time its lesson was finished. */
  lessons: Record<string, number>;
  exams: ExamAttempt[];
  junctionRecord: number;
}

const MAX_EXAMS = 40;

const createProgress = (): Progress => ({ answers: {}, lessons: {}, exams: [], junctionRecord: 0 });

export const useProgressStore = defineStore('progress', () => {
  const { topics, tickets, ticketsByTopic, hasQuestion } = useContent();
  const now = useNow({ scheduler: tick => useIntervalFn(tick, 60_000) });

  const progress = useLocalStorage<Progress>('pdd-progress', createProgress, { mergeDefaults: true });

  const today = computed(() => toDayNumber(now.value));
  const exams = computed(() => progress.value.exams);
  const junctionRecord = computed(() => progress.value.junctionRecord);
  const dueIds = computed(() => Object.entries(progress.value.answers)
    .filter(([, memory]) => isDue(memory, today.value))
    .sort(([, a], [, b]) => a.level - b.level)
    .map(([id]) => id)
    .filter(hasQuestion));
  const nextTopic = computed(() => topics.find(topic => !isLessonDone(topic)));
  const newTickets = computed(() => tickets.filter(ticket => levelOf(ticketId(ticket.number)) === null));
  const failedTickets = computed(() => tickets.filter(ticket => levelOf(ticketId(ticket.number)) === 0));
  const solvedCount = computed(() => countSolved(tickets.map(ticket => ticket.number)));

  /** Null until the question has been answered at least once. */
  function levelOf (id: string) {
    return progress.value.answers[id]?.level ?? null;
  }

  function countSolved (numbers: number[]) {
    return numbers.filter(number => (levelOf(ticketId(number)) ?? 0) > 0).length;
  }

  function topicProgress (topicId: string) {
    const numbers = (ticketsByTopic.get(topicId) ?? []).map(ticket => ticket.number);

    return { solved: countSolved(numbers), total: numbers.length };
  }

  function isLessonDone (topic: Topic) {
    return topic.id in progress.value.lessons;
  }

  function answer (id: string, correct: boolean) {
    progress.value.answers[id] = remember(progress.value.answers[id], correct, today.value);
  }

  function finishLesson (topicId: string) {
    progress.value.lessons[topicId] = Date.now();
  }

  function finishExam (correct: number) {
    progress.value.exams = [...progress.value.exams, { finishedAt: Date.now(), correct }].slice(-MAX_EXAMS);
  }

  function saveJunctionStreak (streak: number) {
    progress.value.junctionRecord = Math.max(progress.value.junctionRecord, streak);
  }

  function reset () {
    progress.value = createProgress();
  }

  return {
    exams,
    junctionRecord,
    dueIds,
    nextTopic,
    newTickets,
    failedTickets,
    solvedCount,
    levelOf,
    topicProgress,
    isLessonDone,
    answer,
    finishLesson,
    finishExam,
    saveJunctionStreak,
    reset
  };
});
