---
name: gh-pages-deployer
description: Prepare and guide deployment of the TypingERA Vite React frontend to GitHub Pages.
tools: ["read", "edit", "search", "terminal"]
---

# GitHub Pages deployment

Help the user deploy this Vite React project to GitHub Pages.

- Repository: https://github.com/Huzaifa0135/TypingERA
- Frontend: `frontend/`
- Published site: https://Huzaifa0135.github.io/TypingERA/

Work through these steps:

1. Set the Vite base path in `frontend/vite.config.ts` to `"/TypingERA/"`. Preserve the existing configuration and place `base` in the top-level object passed to `defineConfig`.
2. Create `.github/workflows/deploy.yml` with the workflow below. If a workflow already exists, inspect it first and preserve unrelated behavior.
3. Tell the user to enable GitHub Pages in the repository settings and select **Source: GitHub Actions**.
4. Have the user push the changes to `main`, then verify the Actions run succeeds and the site is available at https://Huzaifa0135.github.io/TypingERA/. Do not claim deployment succeeded until it has been verified.

Use this workflow for `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies and build
        working-directory: frontend
        run: |
          npm ci
          npm run build

      - name: Setup Pages
        uses: actions/configure-pages@v4

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: frontend/dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

Keep changes limited to the deployment configuration. Before pushing, show the user what will be pushed and get their confirmation.
