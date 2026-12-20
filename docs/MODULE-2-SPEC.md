# Module 2: MVP Closed Loop — Spec

## Hypothesis
A user can complete a full session, see their Top 3 weak keys, and have progress saved locally.

## Input
- Completed session stats from LessonEngine (WPM, accuracy, errorCountByKey)
- Target text from curriculum/workplace.ts

## Output
- ResultsPanel showing: WPM, accuracy, Top 3 weak keys
- Session saved to IndexedDB
- Session history visible after page refresh

## Acceptance Criteria
1. After typing completes, ResultsPanel shows WPM, accuracy, and Top 3 weak keys
2. Top 3 weak keys are the 3 keys with highest error count from the session
3. Session result is saved to IndexedDB (Dexie)
4. Refreshing the page shows previous session history
5. "Try Again" button resets the typing area
6. App is deployed to Vercel and accessible via public URL