interface ExamSession {
  startedAt: number;
  ticketNumbers: number[];
  /** Chosen option index for every ticket, null while unanswered. */
  answers: (number | null)[];
  current: number;
}

export const useExamStore = defineStore('exam', () => {
  const { tickets, ticketByNumber } = useContent();
  const progressStore = useProgressStore();

  const session = useLocalStorage<ExamSession | null>('pdd-exam', null, {
    serializer: {
      read: value => JSON.parse(value) as ExamSession | null,
      write: value => JSON.stringify(value)
    }
  });
  const finished = ref<ExamSession | null>(null);

  const isRunning = computed(() => session.value !== null);

  function start () {
    const picked = pickExamTickets(tickets);

    finished.value = null;
    session.value = {
      startedAt: Date.now(),
      ticketNumbers: picked.map(ticket => ticket.number),
      answers: picked.map(() => null),
      current: 0
    };
  }

  function choose (option: number) {
    if (!session.value) {
      return;
    }

    const { answers, current } = session.value;
    answers[current] = option;

    const order = answers.map((_, i) => (current + 1 + i) % answers.length);
    session.value.current = order.find(i => answers[i] === null) ?? current;
  }

  function goTo (index: number) {
    if (session.value) {
      session.value.current = index;
    }
  }

  function isCorrect (exam: ExamSession, index: number) {
    return ticketByNumber.get(exam.ticketNumbers[index]!)?.answer === exam.answers[index];
  }

  function finish () {
    const exam = session.value;

    if (!exam) {
      return;
    }

    exam.ticketNumbers.forEach((number, i) => {
      if (exam.answers[i] !== null) {
        progressStore.answer(ticketId(number), isCorrect(exam, i));
      }
    });
    progressStore.finishExam(exam.ticketNumbers.filter((_, i) => isCorrect(exam, i)).length);

    finished.value = exam;
    session.value = null;
  }

  function cancel () {
    session.value = null;
  }

  return { session, finished, isRunning, start, choose, goTo, isCorrect, finish, cancel };
});
