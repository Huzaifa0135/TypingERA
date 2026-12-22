import { ALL_LESSONS, Course, CourseLesson } from "../data/courses";

/** Stored progress for one course lesson. */
export interface LessonProgress {
  lessonId: string;
  /** True once the lesson has been finished at least once. */
  completed: boolean;
  /** True once the lesson's pass targets have been met. Sticky: never un-passes. */
  passed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
  /** Timestamp (ms) of the most recent attempt. */
  updatedAt: number;
}

export type LessonProgressMap = Record<string, LessonProgress>;

/** Did one attempt meet the lesson's pass targets? */
export function lessonPassed(wpm: number, accuracy: number, lesson: CourseLesson): boolean {
  return wpm >= lesson.passWpm && accuracy >= lesson.passAccuracy;
}

/**
 * Lessons unlock in course order: the first lesson of Course 1 is always
 * open, every other lesson opens once the previous lesson has been passed.
 * Unknown lesson ids are never unlocked.
 */
export function isLessonUnlocked(lessonId: string, progressMap: LessonProgressMap): boolean {
  const index = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  if (index === -1) return false;
  if (index === 0) return true;
  const previous = ALL_LESSONS[index - 1];
  return progressMap[previous.id]?.passed === true;
}

/** Percentage (0-100, rounded) of a course's lessons that have been passed. */
export function courseProgressPct(course: Course, progressMap: LessonProgressMap): number {
  if (course.lessons.length === 0) return 0;
  const passed = course.lessons.filter((l) => progressMap[l.id]?.passed === true).length;
  return Math.round((passed / course.lessons.length) * 100);
}

/** Percentage (0-100, rounded) of all lessons across every course passed. */
export function overallProgressPct(progressMap: LessonProgressMap): number {
  if (ALL_LESSONS.length === 0) return 0;
  const passed = ALL_LESSONS.filter((l) => progressMap[l.id]?.passed === true).length;
  return Math.round((passed / ALL_LESSONS.length) * 100);
}

export interface LessonAttempt {
  lessonId: string;
  wpm: number;
  accuracy: number;
  passed: boolean;
  /** Timestamp (ms); defaults to now. */
  now?: number;
}

/**
 * Merge one finished attempt into existing progress (pure). Best scores keep
 * the maximum, attempts accumulate, and completed/passed are sticky.
 */
export function recordLessonAttempt(
  existing: LessonProgress | undefined,
  attempt: LessonAttempt
): LessonProgress {
  return {
    lessonId: attempt.lessonId,
    completed: true,
    passed: (existing?.passed ?? false) || attempt.passed,
    bestWpm: Math.max(existing?.bestWpm ?? 0, attempt.wpm),
    bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, attempt.accuracy),
    attempts: (existing?.attempts ?? 0) + 1,
    updatedAt: attempt.now ?? Date.now(),
  };
}
