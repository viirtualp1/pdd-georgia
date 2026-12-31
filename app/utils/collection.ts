export function shuffle<T> (items: readonly T[], random = Math.random) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }

  return result;
}

/** The correct option always moves, so its old place never gives the answer away. */
export function shuffleOptions<T extends { options: string[]; answer: number }> (question: T, random = Math.random): T {
  const { options, answer } = question;
  const others = shuffle(options.filter((_, index) => index !== answer), random);
  const place = pickRandom(others.map((_, index) => index < answer ? index : index + 1), random);

  return { ...question, options: others.toSpliced(place, 0, options[answer]!), answer: place };
}

export function pickRandom<T> (items: readonly T[], random = Math.random) {
  return items[Math.floor(random() * items.length)]!;
}
