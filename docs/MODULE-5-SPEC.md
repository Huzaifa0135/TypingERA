# Module 5: Elo & Async Battles — Spec

## Hypothesis
Async ghost replay challenges with Elo rating increase session frequency and motivation.

## Input
- User's session result (WPM, accuracy, events)
- Ghost replay data (recorded session timeline)

## Output
- Elo rating (starts 1000, updates after each battle)
- Ghost replay race with live progress
- Dashboard showing Elo + Skill Score
- 3 battles/week limit for free users

## Acceptance Criteria
1. Elo starts at 1000 for new users
2. Elo updates: new = old + K × (actual − expected), K=40 for first 30 matches, then K=20
3. Ghost replay plays back a recorded session's keystroke timeline
4. User races against ghost; win/loss determined by WPM + accuracy composite
5. Dashboard shows Elo + Skill Score
6. Free users limited to 3 ghost battles/week (stored in IndexedDB)
7. Unit tests pass for Elo calculation