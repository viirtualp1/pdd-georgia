import { beforeEach, describe, expect, it } from 'vitest';

describe('exam', () => {
  beforeEach(() => {
    localStorage.clear();
    useProgressStore().reset();
    useExamStore().cancel();
  });

  function answerExam (correctCount: number) {
    const { ticketByNumber } = useContent();
    const examStore = useExamStore();
    examStore.start();

    for (let i = 0; i < 30; i++) {
      const session = examStore.session!;
      const ticket = ticketByNumber.get(session.ticketNumbers[session.current]!)!;
      examStore.choose(i < correctCount ? ticket.answer : (ticket.answer + 1) % ticket.options.length);
    }

    examStore.finish();
  }

  it('takes 30 different tickets that cover every topic', () => {
    const { tickets, topics } = useContent();
    const picked = pickExamTickets(tickets);

    expect(new Set(picked.map(ticket => ticket.number)).size).toBe(30);
    expect(new Set(picked.map(ticket => ticket.topic)).size).toBe(topics.length);
  });

  it('counts the result and sends mistakes to review', () => {
    answerExam(24);

    const progressStore = useProgressStore();

    expect(progressStore.exams.at(-1)?.correct).toBe(24);
    expect(progressStore.failedTickets).toHaveLength(6);
    expect(progressStore.dueIds).toHaveLength(6);
    expect(progressStore.solvedCount).toBe(24);
  });

  it('moves to the next unanswered ticket after an answer', () => {
    const examStore = useExamStore();
    examStore.start();
    examStore.goTo(29);
    examStore.choose(0);

    expect(examStore.session?.current).toBe(0);
  });

  it('leaves unanswered tickets out of the review', () => {
    const examStore = useExamStore();
    examStore.start();
    examStore.finish();

    expect(useProgressStore().exams.at(-1)?.correct).toBe(0);
    expect(useProgressStore().failedTickets).toHaveLength(0);
  });
});
