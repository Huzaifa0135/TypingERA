# Module 4: Content & Experience Polish — Spec

## Hypothesis
Expanded content (3 libraries) plus visual/audio guidance increases session completion and retention.

## Input
- User-selected text library (workplace / programming / daily)
- Keystroke events

## Output
- 3 text libraries selectable in UI
- VirtualKeyboard showing next key + finger assignment
- Audio cues (key press, error) via Web Audio API
- PWA offline: app shell + 3 libraries cached

## Acceptance Criteria
1. 3 text libraries exist: workplace, programming, daily (each with 3+ texts)
2. Library selector in UI switches the active text
3. VirtualKeyboard highlights the next key in real time
4. Audio cues play asynchronously (no main-thread stutter)
5. App loads and works offline after first visit (Service Worker)
6. All existing tests still pass (9 passed)