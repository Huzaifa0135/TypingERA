# Contributing to TypingERA

1. Install: `npm --prefix frontend install`
2. Dev server: `npm run dev`
3. Before committing: `npm --prefix frontend run test -- --run` and `npm run build` must pass.
4. Keep the engine (`frontend/src/engine/`) pure TypeScript with no React imports, and add tests for new engine/util logic.
5. Theme: black background, dark gray panels, neon green (`#00ff41`) accents, monospace type. Red is for errors only.
