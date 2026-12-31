import type { Question, Ticket } from '~/types/content';

export type QuestionSetName = 'lesson' | 'topic' | 'mixed' | 'new' | 'failed' | 'review' | 'signs' | 'ticket';

interface QuestionSetQuery {
  set: QuestionSetName;
  topicId: string;
  number: number;
}

const TOPIC_SIZE = 15;
const MIXED_SIZE = 20;
const REVIEW_SIZE = 15;
const SIGNS_SIZE = 10;

export function useQuestionSet () {
  const { topicById, signs, tickets, ticketByNumber, ticketsByTopic, getQuestion } = useContent();
  const progressStore = useProgressStore();

  /** Mistakes first, then new questions, then the least known ones. */
  function priority (id: string) {
    const level = progressStore.levelOf(id);

    if (level === 0) {
      return 0;
    }

    return level === null ? 1 : level + 1;
  }

  function pickIds (ids: string[], size: number) {
    return shuffle(ids).sort((a, b) => priority(a) - priority(b)).slice(0, size);
  }

  function ticketIds (list: Ticket[] = []) {
    return list.map(ticket => ticketId(ticket.number));
  }

  function getIds ({ set, topicId, number }: QuestionSetQuery) {
    switch (set) {
      case 'lesson':
        return shuffle(topicById.get(topicId)?.questions ?? []).map(question => question.id);
      case 'topic':
        return pickIds(ticketIds(ticketsByTopic.get(topicId)), TOPIC_SIZE);
      case 'mixed':
        return pickIds(ticketIds(tickets), MIXED_SIZE);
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
    return getIds(query).map(getQuestion).filter((question): question is Question => question !== null);
  }

  return { buildSet };
}
