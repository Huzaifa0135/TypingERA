# Module 1: Core Engine — Spec

## Hypothesis
A user can type a sentence and see live WPM and accuracy.

## Input
Keystroke events: { key: string, timestamp: number, correct: boolean }

## Output
- currentWpm: number
- currentAccuracy: number
- errorCountByKey: Record<string, number>

## Acceptance Criteria
1. WPM = (correctChars / 5) / (elapsedMinutes)
2. Accuracy = (correctChars / totalChars) * 100
3. Engine is pure TypeScript — zero React imports
4. Unit tests pass for WPM and accuracy with known inputs
5. TypingArea displays live WPM and accuracy as user types