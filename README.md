# >_ TypingERA

A hacker-dashboard typing trainer organized like a professional tool:
a slim left icon rail on desktop (top bar + bottom tab bar on mobile),
page headers with an Elo/level pill, and wide two-column workspaces —
typing card plus live insights column — with the typing area visible
immediately. No hero, no scattered badges.
Green/black/gray theme, a 3D green backlit virtual keyboard, weak-key
analytics, ghost races with Elo, and shareable challenge links. Built
with React + TypeScript + Vite + Tailwind + Framer Motion (sliding tab
indicator, sliding glowing caret, count-up stats, animated gauges —
balanced, and respecting `prefers-reduced-motion`).
All progress is stored locally in your browser (IndexedDB) — no account needed.
Built to the module specs in `docs/` (see spec-completion table below).

## Features

- **Practice modes** — Sprint word lists, Workplace, Code (JS/Python/HTML/
  React/TypeScript/SQL), Daily texts, and Roman Urdu, plus paste-your-own
  custom text.
- **Live stats** — a live-session insights card beside the typing area
  (big WPM, accuracy, errors, time, progress), with a smooth sliding glowing
  caret, current-word highlight, and per-character feedback (wrong keys
  shake and flash red).
- **Green backlit keyboard** — 3D keycaps with depth shadows and green
  backlight bloom, full rows including numbers and punctuation, a wide
  space bar, a pulsing-ring next-key highlight, keys that physically
  depress and flash on press, shift hints, and finger guidance.
  Responsive down to mobile.
- **Smart results** — skill score, rank, weak keys, an error heatmap,
  slowest letter transitions (bigrams), and a generated **weak-key drill**
  you can start with one click.
- **Ghost battles** — every finished session is saved as a ghost. Race your
  past self — playback follows the recorded keystroke timeline — with live
  progress lanes and an Elo rating (starts 1000, K=40 for 30 matches, then
  K=20). Free plan: **3 ghost battles per week** (Module 5 spec), counted in
  IndexedDB and resetting Monday; challenge-link races count as battles.
  Practice and drills are unlimited.
- **Challenge links** — copy a link after any result; whoever opens it races
  your exact text against your WPM ghost. Works anywhere, no sign-up.
- **Analytics** — best/average WPM and accuracy, XP and levels, a WPM chart
  of recent sessions, all-time weakest keys, and full session history.
- **Local leaderboard** — your top sessions and fastest ghosts, honestly
  labeled as this-device rankings (no fake online players).
- **Extras** — key/error sounds with a mute toggle, keyboard show/hide,
  installable PWA, calm dark hacker theme with one soft green glow,
  fully responsive from phone (390px) to desktop.

## Design

The frontend follows the approved design reference
(`TypingERA-frontend-design.png`): 260px sidebar with logo, nav, library
links, user card and sound/keyboard switches; page header with Elo and
Level cards; practice workspace with mode toolbar, text dropdown, 3-step
guide, inset typing area with boxed glowing caret, realistic green
backlit keyboard, and right-column "Your session" / "Weak keys" /
"How to use" cards. Placeholder names/numbers in the reference image are
replaced with the user's real local data (Elo, level, session stats,
weak-key error rates).

## Color model

A small professional token system (CSS variables in `frontend/src/index.css`,
mirrored in `frontend/tailwind.config.js`), used consistently everywhere:

| Token | Value | Used for |
| --- | --- | --- |
| `--bg` | `#07090b` | Page background |
| `--surface` | `#11161c` | Cards / panels |
| `--surface-raised` | `#161d24` | Raised elements |
| `--border` | `#1f2937` | Card and control borders |
| `--text-primary` | `#f9fafb` | Headings |
| `--text-secondary` | `#d1d5db` | Body text (WCAG AA on surface) |
| `--text-muted` | `#9ca3af` | Labels and hints (WCAG AA on surface) |
| `--accent` | `#00ff41` | Primary buttons, active states, live values, backlit keyboard |
| `--accent-dim` | `#00cc33` | Accent gradients / pressed states |
| `--success` | `#00ff41` | Correct keys, wins |
| `--warning` | `#fbbf24` | Reserved for warnings |
| `--danger` | `#f87171` | Errors / mistakes only |

Green is an accent — active, primary and live values — never long body text.
The layout is responsive from 320px phones (bottom tab bar, stacked cards,
keyboard shrinks to fit) through tablet to wide desktop (icon rail +
two-column workspace), with touch targets of at least 44px.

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
      TypingArea.tsx       Typing text, sliding caret, keyboard
      SessionInsights.tsx  Live session + weak-keys column
      VirtualKeyboard.tsx  Green backlit 3D keyboard
      ResultsPanel.tsx     Score, rank, weak keys, share challenge
      WeaknessHeatmap.tsx  Per-key error heatmap
    battle/
      BattleProgress.tsx   You-vs-ghost race lanes
      Leaderboard.tsx      Local (this-device) rankings
      BattleSideCards.tsx  Elo + battles-left column
  pages/
    PracticePage.tsx       Typing card + insights column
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
| 4 — Content & Polish | Workplace/programming/daily libraries (3+ texts each, selector switches text), VirtualKeyboard next key + finger guidance, async Web Audio cues, PWA offline (service worker precaches app shell + libraries in the JS bundle), tests pass | ✅ Complete |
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
