/**
 * Pure scoring for a timed typing test (Typing Master style report).
 *
 * A "word" is the standard 5 characters. Gross WPM counts every character
 * typed; net WPM counts only correct characters, and it is the net speed
 * that is judged against the pass criteria together with accuracy.
 */

export interface PassCriteria {
  minWpm: number;
  minAccuracy: number;
}

export interface TestEvaluationInput {
  correctChars: number;
  totalChars: number;
  elapsedMs: number;
  criteria: PassCriteria;
}

export interface TestReport {
  /** (totalChars / 5) per minute, rounded to 1 decimal. */
  grossWpm: number;
  /** (correctChars / 5) per minute, rounded to 1 decimal. */
  netWpm: number;
  /** correctChars / totalChars as a percentage, rounded to 1 decimal. */
  accuracy: number;
  mistakes: number;
  /** Gross words typed (totalChars / 5), rounded to 1 decimal. */
  wordsTyped: number;
  passed: boolean;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function evaluateTest(input: TestEvaluationInput): TestReport {
  const totalChars = Math.max(0, input.totalChars);
  const correctChars = Math.min(Math.max(0, input.correctChars), totalChars);
  const minutes = input.elapsedMs > 0 ? input.elapsedMs / 60000 : 0;

  const grossWpm = minutes > 0 ? round1(totalChars / 5 / minutes) : 0;
  const netWpm = minutes > 0 ? round1(correctChars / 5 / minutes) : 0;
  const accuracy = totalChars > 0 ? round1((correctChars / totalChars) * 100) : 0;
  const mistakes = totalChars - correctChars;
  const wordsTyped = round1(totalChars / 5);
  const passed = netWpm >= input.criteria.minWpm && accuracy >= input.criteria.minAccuracy;

  return { grossWpm, netWpm, accuracy, mistakes, wordsTyped, passed };
}
