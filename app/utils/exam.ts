import type { Ticket } from '~/types/content';

export const EXAM_SIZE = 30;
export const EXAM_PASS = 25;
export const EXAM_SECONDS = 30 * 60;

/** One ticket from every topic, the rest at random, so that no topic is missed. */
export function pickExamTickets (tickets: readonly Ticket[], random = Math.random) {
  const shuffled = shuffle(tickets, random);
  const seen = new Set<string>();
  const onePerTopic = shuffled.filter(ticket => !seen.has(ticket.topic) && seen.add(ticket.topic));
  const others = shuffled.filter(ticket => !onePerTopic.includes(ticket));

  return shuffle([...onePerTopic, ...others].slice(0, EXAM_SIZE), random);
}
