export interface ProgressLesson {
  slug: string;
}

export interface ProgressSummary<T extends ProgressLesson> {
  total: number;
  done: number;
  percent: number;
  next: T | undefined;
  allDone: boolean;
}

export function summarizeProgress<T extends ProgressLesson>(
  completed: readonly string[],
  lessons: readonly T[],
): ProgressSummary<T> {
  const doneSet = new Set(completed);
  let done = 0;
  let next: T | undefined;

  for (const lesson of lessons) {
    if (doneSet.has(lesson.slug)) {
      done += 1;
    } else if (!next) {
      next = lesson;
    }
  }

  const total = lessons.length;
  const allDone = total > 0 && done === total;

  return {
    total,
    done,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    next: allDone ? undefined : next,
    allDone,
  };
}
