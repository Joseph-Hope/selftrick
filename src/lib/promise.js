// Discipline mode: the person promises a number of lessons a day, and the videos in Today wait until they are done.
// A missed day costs nothing and is not pointed out. The person can change or stop the promise at any time.

/** True when the videos may show: there is no promise, or today's is kept. */
export const isKept = (s, today) => !s.promise?.on || s.kept.includes(today);

/** Marks today as kept once enough lessons are done, or when there are no lessons left to do. */
export function keep(s, today) {
  if (isKept(s, today) || s.day?.date !== today) return s;
  const { did, queue } = s.day;
  return did.length >= s.promise.n || (did.length > 0 && !queue.length) ? { ...s, kept: [...s.kept, today].sort() } : s;
}

export const promise = (s, change, today) => keep({ ...s, promise: { n: 1, when: "Morning", since: today, ...s.promise, ...change } }, today);
