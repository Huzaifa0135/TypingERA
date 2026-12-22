# TypingERA — Complete Project Testing Report

Date: 2026-12-23 (Asia/Karachi) · Repo: Huzaifa0135/TypingERA · Local audit only — **nothing committed, pushed, or deployed** (git log still ends at `5935f62 feat: adding code`; 66 files changed/added locally vs that commit).

## Summary verdict

**The project is functionally complete against its own Module 1–5 specs, except Vercel deployment, which is blocked on your approval to push.** 36/36 unit tests pass, TypeScript is clean (including unused-variable checks), production build passes.

**Why the output did not look like the PNG — the honest root cause:** the PNG is a 2048px-wide desktop design. The code only showed that desktop layout at large widths: sidebar at ≥1024px, two-column workspace (typing card + right insights) at ≥1280px. In a ~900px preview panel you therefore saw the stacked tablet/mobile layout — top bar, bottom tabs, insights below the typing card — which does not resemble the PNG at all. That was a real design-application failure, not your mistake. This audit lowered the breakpoints (sidebar from 768px, two-column workspace from 1024px) so the PNG layout is recognizable at panel/tablet widths too. **Limitation, stated plainly: this environment has no working headless browser, so I could not screenshot-verify rendered pixels.** Responsive findings below are derived from the actual breakpoint classes and layout math in code. Your visual test on a real screen is still the deciding check.

**Backend, plainly: there is no server backend.** No API, no accounts, no database server, no real-time online multiplayer. Everything runs in the browser; data is stored on the user's own device (IndexedDB + localStorage). "Online challenges" today = shareable challenge links + ghost races against recorded runs. True live multiplayer needs a future Node.js + Socket.IO backend (README roadmap). Do not approve a push expecting a backend — there isn't one yet, by spec design.

## Architecture audit

Structure (`frontend/src`, 47 files, ~4,300 lines):

| Layer | Files | Verdict |
|---|---|---|
| `engine/` | lesson-engine, stats-calculator, error-attributor, skill-score, drill-generator, elo-calculator, ghost-replay, battle-limit, types | ✅ Pure TypeScript, zero React imports (verified by grep). Unit-tested. Reusable by a future server. |
| `data/` | progress-store (Dexie sessions), ghost-store (Dexie ghosts + battleWeeks), elo-store (localStorage), audio-service (Web Audio), curriculum/ (5 libraries) | ✅ Clean separation. Two separate Dexie databases (`typeera-db`, `typeera-ghost-db`) — legacy names kept so existing saved data survives. |
| `pages/` | PracticePage (502 lines), BattlePage (350), AnalyticsPage (186) | ⚠️ PracticePage is the biggest file; acceptable but the first candidate to split later. |
| `components/` | layout/AppShell (447), typing/ (TypingArea 313, SessionInsights, VirtualKeyboard, ResultsPanel, WeaknessHeatmap), battle/, ui/ | ✅ Organized by feature. AppShell is large because it contains sidebar + mobile shell + page header. |
| `utils/` | challenge codec, format | ✅ Small, tested. |

Findings:
- ✅ No empty files, no TODO/FIXME, no placeholder/fake data in UI (PNG's "Alex Carter / 62 WPM / Elo 1,248" are NOT in the app; name/level/Elo/stats are real local data).
- ❌→✅ `zustand` was a declared dependency with zero imports — removed (`npm uninstall zustand`, lockfile updated).
- ❌→✅ Dead exports removed: `SegmentedControl` (ui/primitives), `getAllTexts` (curriculum/index), `getWorkplaceText` (curriculum/workplace).
- ⚠️ `clearSessions` / `deleteGhost` are unused data-layer APIs (kept; harmless, useful later). No UI to delete history/ghosts yet.
- ⚠️ Color tokens existed in two places and disagreed (Tailwind `surface #11161c / edge #1f2937` vs CSS vars `--surface #0b1116 / --border #1c262e`). Tailwind tokens aligned to the CSS/PNG values in this audit. Accent still differs by design: `#00ff41` (matrix, typed text/glow) vs `#2ee66b` (primary buttons/active pills, matching PNG).
- Dependencies after cleanup: react, react-dom, dexie, framer-motion (runtime); vite, typescript, tailwind, vitest, vite-plugin-pwa (dev). `npm audit` could not run — registry policy denied the audit endpoint in this environment; vulnerability status is **unverified**, not "clean".

## Frontend audit vs approved PNG

What matches the PNG in code (desktop ≥1280px): 260px sidebar (logo tile, Typing ERA, nav with green active pill + dot, LIBRARY, user card "Huzaifa / Level", Sound/Keyboard switches), Practice header + Elo/Level cards, mode pills + text dropdown, 3-step row, inset typing area (LIVE/READY pill, timer, green typed text, red wavy mistake underline, boxed glowing caret, WPM + progress bar), realistic keyboard rows (Tab/Caps/Shift/Enter/Backspace, dual labels, green bloom, next key solid green + pulse, pressed key depresses), green Restart button, right column (Your session / Weak keys with colored error bars / How to use), colors `#05080a / #0b1116 / #1c262e`, Inter + JetBrains Mono.

Concrete differences a user sees vs the PNG:
1. **Width (the main complaint):** before this audit, <1024px = no sidebar; <1280px = insights stacked below. Fixed: sidebar ≥768px (220px, 260px at ≥1024px), two-column ≥1024px.
2. **Real data, not PNG numbers:** fresh user sees 0 WPM / 100% / Elo 1,000 / Level 1 Beginner / empty weak-keys state — correct behavior, but it will not look as "full" as the PNG until sessions are completed.
3. **Deliberate deviations:** no bell icon (no notifications feature — no dead controls); no Elo "+32" delta (not tracked); Achievements→Analytics, Learn→Practice (no dead links); Restart chip says "Tab" not "R" (R is a typing character); version v0.1.0 (real), not v2.4.1.
4. **Fonts load from Google Fonts** — in an offline/blocked preview panel they fall back to system fonts, changing the look vs PNG. PWA runtime-caches them after first online visit.
5. Typing text size was `clamp(17px, 4.6vw, 27px)` — at 1024px that meant 27px inside a ~460px column. Changed to `clamp(16px, 2.1vw, 26px)`.

### Responsive matrix (after fixes, from breakpoint classes + layout math — not screenshots)

| Width | Shell | Practice workspace | Notes |
|---|---|---|---|
| 1440px | 260px sidebar | Typing ~2fr + insights 320px | Closest to PNG proportions |
| 1280px | 260px sidebar | Two-column, insights 320px | PNG layout |
| 1024px | 260px sidebar | Two-column, insights ≥280px, typing column ~440px | PNG layout, tighter; keyboard keys shrink |
| ~900px (preview panel) | 220px sidebar | Stacked; insights in 2-col grid below | Sidebar + cards recognizable; not side-by-side |
| 768px (tablet) | 220px sidebar | Stacked, insights 2-col | No bottom tab bar anymore |
| 390px (mobile) | Top bar + bottom tab bar | Single column, mode pills scroll-x | Keyboard fits (flex keys, small labels) |
| 320px | Top bar + bottom tabs | Single column | Keyboard labels 6–9px — usable, cramped |

No horizontal overflow by construction: `overflow-x: hidden` on body, `min-w-0` on grid children, tables in `overflow-x-auto`, mode pills scroll-x, keyboard keys flex-shrink. Touch targets ≥44px on buttons/toggles/nav (bottom tabs 60px).

## Backend / data-layer audit

There is **no backend** (see verdict). Data layer tested by code inspection + unit tests:

- **Dexie sessions** (`typeera-db`, v1): save/recent/all; records include skillScore + per-key rates. History survives refresh (Module 2).
- **Dexie ghosts + battleWeeks** (`typeera-ghost-db`, v1→v2 migration adds battleWeeks; v1 schema retained so old ghosts upgrade in place). Weekly limit claim is transactional (atomic read-increment, returns -1 at limit).
- **Elo** in localStorage (`typingera-elo`, legacy `typeera-elo` fallback), validated on load, guarded try/catch.
- **Challenge codec**: unicode-safe base64url, validated decode (text ≥10 chars, WPM 1–300, accuracy clamped), malformed → null. Unit-tested.
- **Audio**: Web Audio beeps, async, guarded. Fixed: suspended AudioContext now resumed (autoplay policy could silence cues).
- **PWA**: vite-plugin-pwa generateSW, precache 8 entries / 514.70 KiB (app shell + JS bundle containing all text libraries), navigate fallback, Google Fonts runtime cache, manifest + SVG icon. Service worker only works on https/localhost — **not** in a `file://` test file.
- **IndexedDB/localStorage unavailable** (private mode, sandboxed iframe, some `file://` contexts) — bugs found and fixed in this audit:
  - `App.tsx` toggle load/save had no try/catch → could throw and blank the app in a sandboxed panel. Now guarded.
  - Practice/Battle `handleComplete` awaited Dexie saves uncaught → unhandled rejection, refresh callback skipped. Now try/catch; result still shows.
  - Battle limit **fails open**: if IndexedDB errors, race is allowed and "battles left" shows 3. Acceptable for a local-only limit (it is not server-enforced and can be reset by clearing site data — honest limitation).
  - Challenge link re-claimed a weekly battle slot every time BattlePage remounted (tab switch). Fixed with a module-level claim guard.
  - Practice ghosts hardcoded `elo: 1000`; now saves your real Elo rating.

## Functional testing

- Unit tests: **36/36 pass (9 files)** — stats/WPM/accuracy known inputs, Elo (K=40/20, start 1000), error attribution (26-key matrix, expected-key), skill score 40/40/20, drill generator, ghost timeline playback, battle limit + Monday week start, challenge codec. **Added in this audit:** LessonEngine tests (advance/correctness/completion/reset — previously untested) and drill test for every letter a–z. 33 → 36 tests.
- TypeScript: `tsc` clean in build; also clean with `--noUnusedLocals --noUnusedParameters`.
- Build: ✅ passes (see performance).
- Keyboard shortcuts: Tab-restart previously hijacked Tab everywhere on Practice, breaking keyboard navigation between buttons. Fixed: Tab restarts only when focus is in the typing input or page body. Esc resets + scrolls top. TypingArea no longer steals Space from a focused button, and ignores keys in `<select>`/contentEditable.
- Forms: custom-text textarea (min 20 chars, capped 2000, whitespace normalized), text dropdown (outside-click close, aria listbox/options), mode pills (aria tablist). Backspace does not correct mistakes — by design (errors are recorded; engine always advances). Note for approval: this differs from Monkeytype-style correction.
- Not tested (honest gaps): no component/browser E2E tests, no screenshot tests, Dexie stores not integration-tested against a real IndexedDB, PWA offline not verified in a real browser, mobile on-screen keyboard flow not device-tested.

## Spec compliance (Modules 1–5)

| Module | Criteria | Status |
|---|---|---|
| 1 Core Engine | WPM formula, accuracy formula, pure-TS engine, known-input unit tests, live stats in TypingArea | ✅ All met |
| 2 MVP Loop | Results WPM/accuracy/Top-3 weak keys, IndexedDB save, history after refresh, Try Again resets, **Vercel public URL** | ✅ 5/6 — deployment pending your push approval (`vercel.json` ready) |
| 3 Diagnosis | 26-key matrix, top-10 bigrams, Skill Score 40/40/20, drill embeds top-3 weak keys, green→red heatmap, unit tests | ✅ All met |
| 4 Content & Polish | Workplace/programming/daily 3+ texts each (actual: 5/7/3, +sprint 3, roman-urdu 3), selector, VirtualKeyboard next key + finger, async audio, PWA offline, tests pass | ✅ All met (offline not browser-verified) |
| 5 Elo & Battles | Elo 1000 start, K=40→20, ghost timeline replay, WPM+accuracy composite win/loss, dashboard Elo+Skill Score, 3 battles/week in IndexedDB, Elo tests | ✅ All met locally |

## Performance

- JS bundle: **490.08 kB (161.96 kB gzip)** — single chunk, no code-splitting. framer-motion is the main cost beyond React; Dexie also included. Acceptable for this app; splitting Battle/Analytics could cut initial load later.
- CSS: 34.36 kB (7.43 kB gzip). HTML 1.13 kB.
- PWA precache: 8 entries, 514.70 KiB.
- Google Fonts is the only external request (Inter + JetBrains Mono).

## Fixes made in this audit (local only, not pushed)

1. Breakpoints: sidebar from `md` (220px→260px at `lg`), Practice/Battle two-column from `lg`, insights single-column from `lg`, panel padding tightened, typing font clamp reduced.
2. localStorage toggle guards in App.tsx (sandbox/file:// crash fix).
3. IndexedDB save try/catch in Practice + Battle completion.
4. Challenge-link double battle-claim on remount fixed.
5. Practice ghost saves real Elo instead of hardcoded 1000.
6. Tab shortcut no longer breaks keyboard navigation; Space on focused button respected; select/contentEditable excluded from typing capture.
7. AudioContext resume when suspended.
8. Removed unused `zustand` dependency and 3 dead exports; Tailwind color tokens aligned with CSS/PNG tokens.
9. Added 3 unit tests (LessonEngine ×2, drill a–z ×1). Re-verified: 36/36 tests, build passes.

## Known limitations (read before approving)

- No backend: no accounts, no global leaderboard (local only, labeled), no live multiplayer, battle limit is local-only and resettable.
- No screenshot/E2E verification in this environment — visual match at your screen size is your test to confirm.
- Backspace cannot fix mistakes (by design).
- Single JS chunk ~162 kB gzip; fonts depend on Google Fonts on first load.
- `npm audit` unverified (registry policy). No delete-history UI. PracticePage/AppShell are large files.

## Approval checklist

Approve push only if you accept:
- [ ] Desktop (≥1024px) layout matches the PNG design; ~900px panel shows sidebar + stacked insights; mobile shows top bar + bottom tabs.
- [ ] Fresh-user numbers (0 WPM, Elo 1,000, Level 1) instead of PNG placeholder numbers.
- [ ] No backend / no live online multiplayer in this version — challenge links + ghost races only.
- [ ] Module 2 deployment happens after push (Vercel), completing the last spec criterion.
- [ ] Backspace does not correct errors; Tab restarts only while typing.

If approved: push exact tested code to Huzaifa0135/TypingERA (branch/PR), then deploy to Vercel and verify the public URL. If not: name the exact screen/width/part that still differs from the PNG.
