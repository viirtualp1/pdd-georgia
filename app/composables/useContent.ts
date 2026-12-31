import signsData from '~/assets/content/signs.json';
import ticketsData from '~/assets/content/tickets.json';
import topicsData from '~/assets/content/topics.json';
import type { Question, Sign, SignGroup, Ticket, Topic, TopicStage } from '~/types/content';

export const STAGE_NAMES: Record<TopicStage, string> = {
  yard: 'До площадки',
  city: 'До выезда в город',
  exam: 'К экзамену'
};

export const SIGN_GROUP_NAMES: Record<SignGroup, string> = {
  warning: 'Предупреждающие',
  priority: 'Приоритет',
  prohibition: 'Запрещающие',
  mandatory: 'Предписывающие',
  regime: 'Особый режим',
  service: 'Сервис',
  plate: 'Таблички',
  vehicle: 'На машинах'
};

const PHOTO_WIDTH = 880;
const WRONG_SIGN_OPTIONS = 2;

const topics = topicsData as Topic[];
const signs = signsData as Sign[];
const tickets = ticketsData as Ticket[];

const topicById = new Map(topics.map(topic => [topic.id, topic]));
const signByCode = new Map(signs.map(sign => [sign.code, sign]));
const ticketByNumber = new Map(tickets.map(ticket => [ticket.number, ticket]));
const ticketsByTopic = Map.groupBy(tickets, ticket => ticket.topic);
const questionIdsByTopic = new Map(topics.map(({ id, questions }) => [id, [
  ...questions.map(question => question.id),
  ...(ticketsByTopic.get(id) ?? []).map(ticket => ticketId(ticket.number))
]]));
const lessonQuestionById = new Map(topics.flatMap(topic => topic.questions).map(question => [question.id, question]));

export function ticketId (number: number) {
  return `ticket:${number}`;
}

export function isTicketId (id: string) {
  return id.startsWith('ticket:');
}

export function signId (code: string) {
  return `sign:${code}`;
}

export function useContent () {
  const { baseURL } = useRuntimeConfig().app;

  function photoUrl (number: number) {
    return `${baseURL}photos/${number}.webp`;
  }

  function fromTicket (ticket: Ticket): Question {
    return {
      id: ticketId(ticket.number),
      ticketNumber: ticket.number,
      text: ticket.text,
      options: ticket.options,
      answer: ticket.answer,
      figures: [],
      photo: ticket.photoHeight
        ? { src: photoUrl(ticket.number), width: PHOTO_WIDTH, height: ticket.photoHeight }
        : undefined,
      rule: topicById.get(ticket.topic)?.cards.find(card => card.id === ticket.card)
    };
  }

  function fromSign (sign: Sign): Question {
    const sameGroup = signs.filter(other => other !== sign && other.group === sign.group);
    const otherGroups = signs.filter(other => other.group !== sign.group);
    const wrong = [...shuffle(sameGroup), ...shuffle(otherGroups)].slice(0, WRONG_SIGN_OPTIONS);
    const options = shuffle([sign, ...wrong]);

    return {
      id: signId(sign.code),
      text: 'Что это за знак?',
      options: options.map(option => option.title),
      answer: options.indexOf(sign),
      figures: [{ kind: 'sign', svg: sign.svg }],
      explanation: sign.note
    };
  }

  function fromLesson (id: string): Question | null {
    const question = lessonQuestionById.get(id);

    if (!question) {
      return null;
    }

    const options = shuffle(question.options);

    return {
      id,
      text: question.text,
      options,
      answer: options.indexOf(question.options[0]!),
      figures: question.figures,
      explanation: question.explanation,
      source: question.source
    };
  }

  function getQuestion (id: string) {
    const { ticket, sign } = findSource(id);

    if (ticket) {
      return fromTicket(ticket);
    }

    return sign ? fromSign(sign) : fromLesson(id);
  }

  /** Saved answers may outlive the question they belong to. */
  function hasQuestion (id: string) {
    const { ticket, sign } = findSource(id);

    return Boolean(ticket ?? sign) || lessonQuestionById.has(id);
  }

  return { topics, signs, tickets, topicById, signByCode, ticketByNumber, questionIdsByTopic, photoUrl, getQuestion, hasQuestion };
}

function findSource (id: string) {
  const [kind, key = ''] = id.split(':');

  return {
    ticket: kind === 'ticket' ? ticketByNumber.get(Number(key)) : undefined,
    sign: kind === 'sign' ? signByCode.get(key) : undefined
  };
}
