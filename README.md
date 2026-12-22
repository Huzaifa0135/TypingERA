# TypingERA

Learn typing step by step, then prove it in a timed test.
**Learn in Course → Prove in Test → Get your stamped report.**

Balanced light professional design (approved reference:
`TypingERA-balanced-design.png`): off-white background, white cards,
navy text, indigo primary, teal success, red only for mistakes.
Not very simple, not loaded — breathable spacing, one clear focus per
screen, no virtual keyboard, compact typing paragraph (about 3 lines
visible, text scrolls as you type). All progress is stored locally in
your browser (IndexedDB/localStorage) — no account or server needed.

## Features

- **Course (Basic to Advance, Typing Master style)** — 7 structured
  courses, each with its own lessons and instructions: Course 1 Basic
  Home Row, 2 Top Row, 3 Bottom Row, 4 Numbers & Symbols, 5 Words &
  Sentences, 6 Paragraphs & Speed, 7 Workplace/Code/Roman Urdu.
  Lessons unlock in sequence when you pass (speed + accuracy target);
  completed lessons can be revisited. Weak-key drill and custom text
  live inside Course as extra exercises. There is no separate
  Practice section — Course is where you learn and practise.
- **Test** — random paragraph every test (30+ paragraph pool, never
  repeats the previous one), duration 2 / 5 / 10 minutes, change
  paragraph, countdown timer, live speed/accuracy/mistakes/time left.
  If you finish the paragraph early, the next random paragraph is
  appended so the full duration is usable.
- **Stamped report** — at the end of a test: institute name, account
  name, date, duration, net/gross WPM, accuracy, mistakes, characters
  and words typed, weak-key analysis, pass criteria, and a rotated
  **PASSED / FAILED stamp**. Print it or download it as an HTML file.
  Default pass criteria: 30 WPM and 90% accuracy. Account name,
  institute name and pass criteria are editable in Settings.
- **Battle** — ghost races with Elo (starts 1000), shareable challenge
  links, free plan 3 battles/week counted in IndexedDB.
- **Analytics** — course progress, test history with PASSED/FAILED,
  best/average speed, weak keys, session history.
- **Leaderboard** — local this-device rankings, honestly labeled.
- **Extras** — key/error sounds with mute, installable PWA, fully
  responsive (mobile bottom nav: Course/Test/Battle/Analytics/
  Leaderboard), touch targets at least 44px.

## Design & color model

| Token | Value | Used for |
| --- | --- | --- |
| Background | `#F6F8FC` | Page background |
| Surface | `#FFFFFF` | Cards / panels |
| Text primary | `#0F1E3D` | Headings, navy |
| Text secondary | `#475569` | Body text |
| Text muted | `#64748B` | Labels and hints |
| Primary | `#4F46E5` | Buttons, active states, typed text |
| Success | `#0D9488` | Passed, correct, progress complete |
| Warning | `#D97706` | Highlights, not-passed-yet |
| Danger | `#DC2626` | Mistakes and FAILED stamp only |
| Border | `#E2E8F0` | Card and control borders |

## Tech stack

- React 18, TypeScript, Vite, Tailwind CSS 3
- Dexie (IndexedDB) for sessions and ghost replays
- Vitest for unit tests (typing engine, Elo, skill score, challenge links)
- vite-plugin-pwa for the installable app shell

## Run it

```bash
npm --prefix frontend install   # first time only
npm run dev                     # start the dev server (from repo root)
```

Then open the URL Vite prints (usually http://localhost:5173).

## Test & build

```bash
npm test                        # unit tests (vitest)
npm --prefix frontend run test -- --run   # single CI-style run
npm run build                   # type-check + production build
npm --prefix frontend run preview         # preview the production build
```

## Project structure

```
frontend/src/
  App.tsx                  Shell + page header + page switch
  components/
    layout/
      AppShell.tsx         Icon rail / mobile bars, page header
    ui/
      primitives.tsx       Panel, SegmentedControl, StatItem, SectionHead
      fx.tsx               CountUp, GlowBar, RingGauge, motion variants
    typing/
      TypingArea.tsx       Compact typing text, sliding caret (no keyboard)
      ResultsPanel.tsx     Score, rank, weak keys, share challenge
      WeaknessHeatmap.tsx  Per-key error heatmap
    battle/
      BattleProgress.tsx   You-vs-ghost race lanes
      Leaderboard.tsx      Local (this-device) rankings
      BattleSideCards.tsx  Elo + battles-left column
  pages/
    CoursePage.tsx         Courses, lessons, instructions, progress
    TestPage.tsx           Timed test + stamped report
    BattlePage.tsx         Race card + Elo column
    AnalyticsPage.tsx      Summary cards, chart, weak keys, history
  engine/                  Pure TypeScript: lesson engine, stats,
                           skill score, error attribution, drills, Elo,
                           ghost-replay timeline, battle limit
  data/
    curriculum/            Sprint / workplace / code / daily / Roman Urdu
    progress-store.ts      Dexie session storage
    ghost-store.ts         Dexie ghosts + weekly battle-limit counter
    elo-store.ts           Persisted Elo rating
    audio-service.ts       Key/error beeps (Web Audio)
  utils/
    challenge.ts           Unicode-safe challenge-link encode/decode
    format.ts              Time/date/XP formatting helpers
docs/                      Module specs, architecture, API notes
```

## Spec completion (docs/MODULE-1…5-SPEC.md)

| Module | Acceptance criteria | Status |
|---|---|---|
| 1 — Core Engine | WPM formula, accuracy formula, pure-TS engine (zero React imports), WPM/accuracy unit tests with known inputs, live WPM/accuracy in TypingArea | ✅ Complete |
| 2 — MVP Closed Loop | ResultsPanel WPM/accuracy/Top-3 weak keys (by expected-key error count), session saved to IndexedDB (Dexie), history visible after refresh (Analytics), Try Again resets | ✅ Complete |
| 2 — Deployment | Deployed to Vercel with a public URL | ⏳ Pending owner approval to push/deploy (`vercel.json` is ready; build is deploy-ready) |
| 3 — Diagnosis | Full 26-key error-rate matrix every session, top-10 slowest bigrams, Skill Score 40/40/20, drill embeds top-3 weak keys in real words, green→red heatmap, unit tests | ✅ Complete |
| 4 — Content & Polish | Workplace/programming/daily libraries (3+ texts each, selector switches text), virtual keyboard (removed 2026-12-23 at owner's request; compact paragraph instead), async Web Audio cues, PWA offline (service worker precaches app shell + libraries in the JS bundle), tests pass | ✅ Complete |
| 5 — Elo & Battles | Elo starts 1000, K=40 first 30 matches then K=20, ghost replay from recorded keystroke timeline, win/loss by WPM+accuracy composite, dashboard shows Elo + Skill Score (Analytics), 3 free battles/week stored in IndexedDB, Elo unit tests | ✅ Complete |

Extra beyond spec: Sprint + Roman Urdu libraries, custom text, shareable
challenge links (counted as battles for the weekly limit), local leaderboard,
XP/levels.

## Honest roadmap

TypingERA is currently a fully client-side app. Challenge links and ghost
races give you asynchronous competition today. **True real-time online
multiplayer** (live rooms, matchmaking, global leaderboards, accounts)
needs a backend — the planned next step is a Node.js + Socket.IO server
with server-validated results and anti-cheat checks. Until then, rankings
are local to your device and labeled as such.

## License

Personal project by Muhammad Huzaifa. All rights reserved for now.
