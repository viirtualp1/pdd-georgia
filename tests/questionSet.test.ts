import { beforeEach, describe, expect, it } from 'vitest';

const TOPIC = 'road';

describe('questions of a topic', () => {
  let progressStore: ReturnType<typeof useProgressStore>;
  let buildSet: ReturnType<typeof useQuestionSet>['buildSet'];

  function nextBatch () {
    return buildSet({ set: 'topic', topicId: TOPIC, number: NaN });
  }

  beforeEach(() => {
    progressStore = useProgressStore();
    progressStore.reset();
    ({ buildSet } = useQuestionSet());
  });

  it('go through every question once before any of them repeats', () => {
    const { total } = progressStore.topicProgress(TOPIC);
    const seen = new Set<string>();

    for (let left = total; left > 0; left -= 10) {
      const fresh = nextBatch().filter(question => !seen.has(question.id));

      expect(fresh).toHaveLength(Math.min(left, 10));

      for (const question of fresh) {
        seen.add(question.id);
        progressStore.answer(question.id, true);
      }
    }

    expect(progressStore.topicProgress(TOPIC)).toEqual({ solved: 64, total: 64 });
  });

  it('start with the lesson questions', () => {
    const lessonCount = nextBatch().filter(question => !isTicketId(question.id)).length;

    expect(lessonCount).toBe(7);
  });

  it('do not bring mistakes back while new questions are left', () => {
    const first = nextBatch();
    first.forEach(question => progressStore.answer(question.id, false));

    const firstIds = first.map(question => question.id);

    expect(nextBatch().filter(question => firstIds.includes(question.id))).toEqual([]);
    expect(progressStore.topicProgress(TOPIC).solved).toBe(0);
  });

  it('move on to the next topic only when the current one is solved', () => {
    const { topics, questionIdsByTopic } = useContent();

    expect(progressStore.nextTopic?.id).toBe(topics[0]!.id);

    questionIdsByTopic.get(topics[0]!.id)!.forEach(id => progressStore.answer(id, true));

    expect(progressStore.nextTopic?.id).toBe(topics[1]!.id);
  });
});

describe('options of a ticket', () => {
  it('keep the official order at first and change it on a repeat', () => {
    const { tickets } = useContent();
    const progressStore = useProgressStore();
    const { buildSet } = useQuestionSet();
    const ticket = tickets[0]!;
    const query = { set: 'ticket', topicId: '', number: ticket.number } as const;

    progressStore.reset();

    expect(buildSet(query)[0]!.options).toEqual(ticket.options);

    progressStore.answer(ticketId(ticket.number), true);

    const [repeat] = buildSet(query);

    expect(repeat!.answer).not.toBe(ticket.answer);
    expect(repeat!.options[repeat!.answer]).toBe(ticket.options[ticket.answer]);
    expect(repeat!.options.toSorted()).toEqual(ticket.options.toSorted());
  });
});
