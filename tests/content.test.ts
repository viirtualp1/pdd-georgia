import { existsSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

describe('bundled content', () => {
  let content: ReturnType<typeof useContent>;

  beforeAll(() => {
    content = useContent();
  });

  it('holds every ticket once, with an existing answer, topic and photo', () => {
    const { topics, tickets } = content;
    const topicIds = new Set(topics.map(topic => topic.id));
    const broken = tickets.filter(ticket =>
      !(ticket.answer in ticket.options)
      || !topicIds.has(ticket.topic)
      || new Set(ticket.options).size !== ticket.options.length
      || (ticket.photoHeight !== undefined && !existsSync(`public/photos/${ticket.number}.webp`)));

    expect(tickets).toHaveLength(896);
    expect(new Set(tickets.map(ticket => ticket.number)).size).toBe(896);
    expect(broken).toEqual([]);
  });

  it('explains every ticket with a card of its own topic', () => {
    const { topicById, tickets, getQuestion } = content;
    const unexplained = tickets.filter(ticket => {
      const { rule } = getQuestion(ticketId(ticket.number))!;

      return !rule || !topicById.get(ticket.topic)!.cards.includes(rule);
    });

    expect(unexplained).toEqual([]);
  });

  it('gives every card a unique id, some text and only known signs', () => {
    const { topics, signByCode } = content;

    for (const { id, cards } of topics) {
      const broken = cards.filter(card =>
        !(card.text || card.items?.length || card.signs?.length)
        || card.signs?.some(({ code }) => !signByCode.has(code)));

      expect(new Set(cards.map(card => card.id)).size, id).toBe(cards.length);
      expect(broken, id).toEqual([]);
    }
  });

  it('keeps the correct option of a lesson question after shuffling', () => {
    const { topics, getQuestion } = content;

    for (const question of topics.flatMap(topic => topic.questions)) {
      const built = getQuestion(question.id)!;

      expect(built.options[built.answer]).toBe(question.options[0]);
    }
  });

  it('offers three different names for every sign and marks the right one', () => {
    const { signs, getQuestion } = content;

    for (const sign of signs) {
      const built = getQuestion(signId(sign.code))!;

      expect(new Set(built.options).size).toBe(3);
      expect(built.options[built.answer]).toBe(sign.title);
    }
  });
});
