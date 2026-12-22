import { describe, it, expect } from "vitest";
import { ALL_LESSONS, COURSES, findLesson, nextLesson } from "../data/courses";
import {
  LessonProgress,
  courseProgressPct,
  isLessonUnlocked,
  lessonPassed,
  overallProgressPct,
  recordLessonAttempt,
} from "./course-progress";

function passedProgress(lessonId: string): LessonProgress {
  return {
    lessonId,
    completed: true,
    passed: true,
    bestWpm: 30,
    bestAccuracy: 97,
    attempts: 1,
    updatedAt: 1000,
  };
}

describe("COURSES structure", () => {
  it("has 7 numbered courses in Typing Master order with levels", () => {
    expect(COURSES).toHaveLength(7);
    expect(COURSES.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(COURSES.map((c) => c.level)).toEqual([
      "Basic",
      "Basic",
      "Basic",
      "Intermediate",
      "Intermediate",
      "Advanced",
      "Special",
    ]);
    expect(COURSES[0].title).toContain("Home Row");
    expect(COURSES[1].title).toContain("Top Row");
    expect(COURSES[2].title).toContain("Bottom Row");
    expect(COURSES[3].title).toContain("Numbers");
    expect(COURSES[6].title).toContain("Roman Urdu");
  });

  it("every lesson has instructions, target keys, exercise and sane pass targets", () => {
    const ids = new Set<string>();
    for (const course of COURSES) {
      expect(course.lessons.length).toBeGreaterThanOrEqual(5);
      for (const lesson of course.lessons) {
        expect(ids.has(lesson.id)).toBe(false);
        ids.add(lesson.id);
        expect(lesson.instructions.length).toBeGreaterThan(40);
        expect(lesson.targetKeys.length).toBeGreaterThan(0);
        expect(lesson.exerciseText.length).toBeGreaterThan(40);
        expect(lesson.passAccuracy).toBeGreaterThanOrEqual(85);
        expect(lesson.passAccuracy).toBeLessThanOrEqual(100);
        expect(lesson.passWpm).toBeGreaterThan(0);
        expect(lesson.passWpm).toBeLessThanOrEqual(60);
      }
    }
    // Pass targets generally rise from the first course to the advanced one.
    expect(COURSES[5].lessons[5].passWpm).toBeGreaterThan(COURSES[0].lessons[0].passWpm);
  });

  it("early lessons only use target + already-learned keys", () => {
    const home = new Set("asdfghjkl; ".split(""));
    const homeTop = new Set("asdfghjkl;qwertyuiop ".split(""));
    const allLetters = new Set("abcdefghijklmnopqrstuvwxyz,./; ".split(""));
    for (const lesson of COURSES[0].lessons) {
      for (const ch of lesson.exerciseText) expect(home.has(ch)).toBe(true);
    }
    for (const lesson of COURSES[1].lessons) {
      for (const ch of lesson.exerciseText) expect(homeTop.has(ch)).toBe(true);
    }
    for (const lesson of COURSES[2].lessons) {
      for (const ch of lesson.exerciseText) expect(allLetters.has(ch)).toBe(true);
    }
    // The very first lesson is F/J only.
    expect(new Set(COURSES[0].lessons[0].exerciseText.replace(/ /g, ""))).toEqual(
      new Set(["f", "j"])
    );
  });

  it("ALL_LESSONS flattens in order with courseId; find/next work", () => {
    const total = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
    expect(ALL_LESSONS).toHaveLength(total);
    expect(ALL_LESSONS[0].courseId).toBe(COURSES[0].id);
    expect(ALL_LESSONS[0].id).toBe(COURSES[0].lessons[0].id);

    const first = ALL_LESSONS[0];
    expect(findLesson(first.id)?.title).toBe(first.title);
    expect(findLesson("no-such-lesson")).toBeUndefined();
    expect(nextLesson(first.id)?.id).toBe(ALL_LESSONS[1].id);
    // Crossing a course boundary goes to the next course's first lesson.
    const lastOfCourse1 = COURSES[0].lessons[COURSES[0].lessons.length - 1];
    expect(nextLesson(lastOfCourse1.id)?.courseId).toBe(COURSES[1].id);
    expect(nextLesson(ALL_LESSONS[ALL_LESSONS.length - 1].id)).toBeUndefined();
    expect(nextLesson("no-such-lesson")).toBeUndefined();
  });
});

describe("isLessonUnlocked", () => {
  it("first lesson is always unlocked, others need the previous passed", () => {
    const [first, second, third] = ALL_LESSONS;
    expect(isLessonUnlocked(first.id, {})).toBe(true);
    expect(isLessonUnlocked(second.id, {})).toBe(false);

    const afterFirst = { [first.id]: passedProgress(first.id) };
    expect(isLessonUnlocked(second.id, afterFirst)).toBe(true);
    expect(isLessonUnlocked(third.id, afterFirst)).toBe(false);

    // Completed but not passed does not unlock the next lesson.
    const failed = {
      [first.id]: { ...passedProgress(first.id), passed: false },
    };
    expect(isLessonUnlocked(second.id, failed)).toBe(false);
    expect(isLessonUnlocked("no-such-lesson", afterFirst)).toBe(false);
  });
});

describe("progress percentages and pass check", () => {
  it("courseProgressPct and overallProgressPct count passed lessons", () => {
    expect(courseProgressPct(COURSES[0], {})).toBe(0);
    expect(overallProgressPct({})).toBe(0);

    const map: Record<string, LessonProgress> = {};
    for (const lesson of COURSES[0].lessons) map[lesson.id] = passedProgress(lesson.id);
    expect(courseProgressPct(COURSES[0], map)).toBe(100);
    expect(courseProgressPct(COURSES[1], map)).toBe(0);
    expect(overallProgressPct(map)).toBe(
      Math.round((COURSES[0].lessons.length / ALL_LESSONS.length) * 100)
    );

    const half: Record<string, LessonProgress> = {};
    COURSES[0].lessons
      .slice(0, COURSES[0].lessons.length / 2)
      .forEach((l) => (half[l.id] = passedProgress(l.id)));
    expect(courseProgressPct(COURSES[0], half)).toBe(50);
  });

  it("lessonPassed requires both targets, boundaries included", () => {
    const lesson = ALL_LESSONS[0];
    expect(lessonPassed(lesson.passWpm, lesson.passAccuracy, lesson)).toBe(true);
    expect(lessonPassed(lesson.passWpm - 1, 100, lesson)).toBe(false);
    expect(lessonPassed(100, lesson.passAccuracy - 1, lesson)).toBe(false);
  });

  it("recordLessonAttempt merges best scores, attempts and sticky passed", () => {
    const first = recordLessonAttempt(undefined, {
      lessonId: "c1-fj",
      wpm: 20,
      accuracy: 95,
      passed: true,
      now: 100,
    });
    expect(first).toEqual({
      lessonId: "c1-fj",
      completed: true,
      passed: true,
      bestWpm: 20,
      bestAccuracy: 95,
      attempts: 1,
      updatedAt: 100,
    });

    const second = recordLessonAttempt(first, {
      lessonId: "c1-fj",
      wpm: 12,
      accuracy: 99,
      passed: false,
      now: 200,
    });
    expect(second.bestWpm).toBe(20); // best kept
    expect(second.bestAccuracy).toBe(99); // best improved
    expect(second.passed).toBe(true); // sticky
    expect(second.attempts).toBe(2);
    expect(second.updatedAt).toBe(200);
  });
});
