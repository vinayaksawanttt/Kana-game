<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project Architecture & Agent Rules

- **Folder Map**:
  - `src/app/`: Thin Next.js App Router pages and API routes (no core game logic).
  - `src/features/<domain>/`: Feature modules (`engine/`, `hooks/`, `components/`, colocated `*.test.ts(x)`).
  - `src/components/`: Shared UI (`ui/`, `layout/`, `hub/`, `icons/`).
  - `src/data/`: Runtime data loaders, curated MDX/JSON content, and `*.generated.ts` manifests.
  - `data-raw/`: Raw build-time datasets (never imported by runtime `src/`).
  - `docs/`: Architecture, deployment, asset licenses, and refactor tracking.
- **Layering Rules**: `data -> engine (pure TS) -> hooks -> components -> app`. Modules under `src/**/engine/**`, `src/lib/game-core/**`, and `src/data/**` must never import `react`, `next/*`, `@/components/*`, or `@/hooks/*` (enforced by ESLint).
- **Refactor Rule**: Behavior must not change during refactors — never rename/remove URL routes, localStorage/sessionStorage/IndexedDB keys, saved data shapes, or game logic.
- **Verification Before Finishing (By Change Category)**: Run only the checks proportional to what changed:
  1. **CSS-only & Static Assets** (`src/app/globals.css`, `public/images/**`, `public/audio/**`, `src/app/icon.svg`):
     - Skip `typecheck` and `vitest`. Verify visually; run `npm run build` only if manifest/metadata/route bundling is affected.
  2. **Content / JSON / MDX Data** (`public/data/**`, `src/data/*.mdx`, `docs/**`):
     - For `docs/**`, no checks needed. For dataset edits, run only the relevant test file(s) (e.g., `npx vitest run src/app/books/books.test.tsx`).
  3. **Single Component / Page / New Route** (`src/features/<domain>/components/**`, `src/app/<route>/**`):
     - Run `npm run typecheck`, `npx eslint <modified-files>`, and targeted `npx vitest run <relevant-test-files>`. Run `npm run build` only when adding/modifying App Router routes or `layout.tsx`.
  4. **Core Engine, Shared Types/Hooks, Refactors, or Pre-Push** (`src/**/engine/**`, `src/lib/**`, `src/data/*.ts`, cross-cutting changes, or before `git push`):
     - Run full suite: `npm run typecheck`, `npx eslint <modified-files>`, `npx vitest run --maxWorkers=2 --testTimeout=30000`, and `npm run build`.
