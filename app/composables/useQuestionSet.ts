import type { Question, Ticket } from '~/types/content';

export type QuestionSetName = 'topic' | 'mixed' | 'new' | 'failed' | 'review' | 'signs' | 'ticket';

interface QuestionSetQuery {
  set: QuestionSetName;
  topicId: string;
  number: number;
}

export const TOPIC_SIZE = 10;
const MIXED_SIZE = 20;
const REVIEW_SIZE = 15;
const SIGNS_SIZE = 10;

export function useQuestionSet () {
  const { signs, tickets, ticketByNumber, questionIdsByTopic, getQuestion } = useContent();
  const progressStore = useProgressStore();

  function isNew (id: string) {
    return progressStore.levelOf(id) === null;
  }

  /** New questions first, so a set never repeats while there is something left to see. */
  function pickIds (ids: string[], size: number) {
    const known = shuffle(ids.filter(id => !isNew(id)))
      .sort((a, b) => progressStore.levelOf(a)! - progressStore.levelOf(b)!);

    return [...shuffle(ids.filter(isNew)), ...known].slice(0, size);
  }

  /** The lesson questions open a topic: they are simpler than the tickets and explain the answer. */
  function pickTopicIds (topicId: string) {
    const ids = questionIdsByTopic.get(topicId) ?? [];
    const lessonIds = ids.filter(id => isNew(id) && !isTicketId(id));

    return [...shuffle(lessonIds), ...pickIds(ids.filter(id => !lessonIds.includes(id)), TOPIC_SIZE)].slice(0, TOPIC_SIZE);
  }

  function ticketIds (list: Ticket[]) {
    return list.map(ticket => ticketId(ticket.number));
  }

  function getIds ({ set, topicId, number }: QuestionSetQuery) {
    switch (set) {
      case 'topic':
        return pickTopicIds(topicId);
      case 'mixed':
        return shuffle(ticketIds(tickets)).slice(0, MIXED_SIZE);
      case 'new':
        return pickIds(ticketIds(progressStore.newTickets), MIXED_SIZE);
      case 'failed':
        return pickIds(ticketIds(progressStore.failedTickets), MIXED_SIZE);
      case 'review':
        return progressStore.dueIds.slice(0, REVIEW_SIZE);
      case 'signs':
        return pickIds(signs.map(sign => signId(sign.code)), SIGNS_SIZE);
      case 'ticket':
        return ticketByNumber.has(number) ? [ticketId(number)] : [];
    }
  }

  function buildSet (query: QuestionSetQuery) {
    return getIds(query)
      .map(getQuestion)
      .filter((question): question is Question => question !== null)
      .map(question => isNew(question.id) ? question : shuffleOptions(question));
  }

  return { buildSet };
}
