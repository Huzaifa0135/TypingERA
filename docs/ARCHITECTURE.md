# TypingERA — Architecture

Client-only React + TypeScript app (Vite + Tailwind). No backend yet.

- `engine/` — pure, framework-free typing logic (lesson engine, stats,
  skill score, error attribution, drill generation, Elo). Unit-tested
  with Vitest; this is the part a future server will reuse for
  server-side result validation.
- `data/` — Dexie/IndexedDB stores for sessions and ghost replays,
  curriculum text libraries, and the Web Audio beep service.
- `pages/` + `components/` — dashboard UI: Practice, Battle, Analytics,
  Leaderboard. `TypingArea` is shared by practice and battles.
- `utils/challenge.ts` — challenge links encode {title, text, wpm,
  accuracy} as unicode-safe base64url in a `?challenge=` URL param.
  Opening a link starts a race against that WPM ghost.

Future: Node.js + Socket.IO backend for live multiplayer rooms,
accounts, and global leaderboards (see README roadmap).
