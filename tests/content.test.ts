import test from "node:test";
import assert from "node:assert/strict";
import {
  allLessons,
  getAdjacentLessons,
  getLesson,
  getLevelLessons,
  lessonsByLevel,
} from "../content/lessons.ts";

const LEVEL_IDS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

test("every level 0–8 has at least three lessons filed under that level", () => {
  assert.equal(lessonsByLevel.size, LEVEL_IDS.length);
  for (const id of LEVEL_IDS) {
    const lessons = getLevelLessons(id);
    assert.ok(lessons.length >= 3, `level ${id} has ${lessons.length} lessons`);
    for (const lesson of lessons) {
      assert.equal(lesson.level, id, lesson.slug);
    }
  }
});

test("allLessons lists 28 lessons in level then order sequence with unique slugs", () => {
  assert.equal(allLessons.length, 28);
  const keys = allLessons.map((lesson) => lesson.level * 100 + lesson.order);
  assert.deepEqual(keys, [...keys].sort((a, b) => a - b));
  const slugs = new Set(allLessons.map((lesson) => lesson.slug));
  assert.equal(slugs.size, allLessons.length);
});

test("every lesson has content and a valid quiz", () => {
  const quizIds = new Set<string>();
  for (const lesson of allLessons) {
    assert.ok(lesson.title.trim().length > 0, lesson.slug);
    assert.ok(lesson.summary.trim().length > 0, lesson.slug);
    assert.ok(lesson.minutes > 0, lesson.slug);
    assert.ok(lesson.blocks.length > 0, lesson.slug);
    assert.ok(lesson.quiz && lesson.quiz.length >= 2, lesson.slug);
    for (const question of lesson.quiz) {
      assert.ok(!quizIds.has(question.id), `duplicate quiz id ${question.id}`);
      quizIds.add(question.id);
      assert.ok(
        question.answer >= 0 && question.answer < question.options.length,
        question.id,
      );
      assert.equal(
        new Set(question.options).size,
        question.options.length,
        question.id,
      );
    }
    if (lesson.kind === "lab") {
      assert.ok(lesson.lab, `lab lesson ${lesson.slug} has code`);
      assert.ok(lesson.lab.starter.trim().length > 0, lesson.slug);
      assert.ok(lesson.lab.solution.trim().length > 0, lesson.slug);
      assert.ok(lesson.lab.goal.trim().length > 0, lesson.slug);
    }
  }
});

test("getLesson and getAdjacentLessons follow the registry order", () => {
  assert.equal(getLesson("no-such-lesson"), undefined);
  const first = allLessons[0];
  const second = allLessons[1];
  const last = allLessons[allLessons.length - 1];
  assert.equal(getLesson(second.slug), second);
  assert.deepEqual(getAdjacentLessons(first.slug), {
    previous: undefined,
    next: second,
  });
  assert.deepEqual(getAdjacentLessons(second.slug), {
    previous: first,
    next: allLessons[2],
  });
  assert.deepEqual(getAdjacentLessons(last.slug), {
    previous: allLessons[allLessons.length - 2],
    next: undefined,
  });
  assert.deepEqual(getAdjacentLessons("no-such-lesson"), {});
  assert.deepEqual(getLevelLessons(99), []);
});
