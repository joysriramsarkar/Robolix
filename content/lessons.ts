import type { Lesson } from "./types.ts";
import { levelZeroLessons } from "./level-0.ts";
import { levelOneLessons } from "./level-1.ts";
import { levelTwoLessons } from "./level-2.ts";
import { levelThreeLessons } from "./level-3.ts";
import { levelFourLessons } from "./level-4.ts";
import { levelFiveLessons } from "./level-5.ts";
import { levelSixLessons } from "./level-6.ts";
import { levelSevenLessons } from "./level-7.ts";
import { levelEightLessons } from "./level-8.ts";

const byLevel = new Map<number, Lesson[]>([
  [0, levelZeroLessons],
  [1, levelOneLessons],
  [2, levelTwoLessons],
  [3, levelThreeLessons],
  [4, levelFourLessons],
  [5, levelFiveLessons],
  [6, levelSixLessons],
  [7, levelSevenLessons],
  [8, levelEightLessons],
]);

export const lessonsByLevel = byLevel;

export const allLessons: Lesson[] = [...byLevel.entries()]
  .sort(([a], [b]) => a - b)
  .flatMap(([, lessons]) => [...lessons].sort((a, b) => a.order - b.order));

export function getLevelLessons(levelId: number): Lesson[] {
  return byLevel.get(levelId) ?? [];
}

export function getLesson(slug: string): Lesson | undefined {
  return allLessons.find((lesson) => lesson.slug === slug);
}

export function getAdjacentLessons(slug: string): { previous?: Lesson; next?: Lesson } {
  const index = allLessons.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) return {};
  return { previous: allLessons[index - 1], next: allLessons[index + 1] };
}
