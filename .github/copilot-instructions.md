# Copilot instructions for Idle Builder v2

## Project context
- This is a React 19 + TypeScript + Vite 7 game project.
- Package manager is **pnpm 10** (required; pinned via `packageManager` in `package.json`). Use **Node 24** (see `.nvmrc`).
- Keep changes small, targeted, and consistent with current code style.

## Always follow this workflow
1. Install dependencies: `pnpm install --frozen-lockfile`
2. Validate before and after meaningful code edits:
   - `pnpm lint`
   - `pnpm build`
3. Do not introduce new tooling unless explicitly requested. In particular, no test framework until the Phase 1 revamp in `docs/NEXT_STEPS.md` is done.
4. Read `docs/NEXT_STEPS.md` (roadmap) and `docs/DECISIONS.md` before gameplay changes. Record new design decisions there, and log progress in `docs/SESSION_LOG.md`.
5. Keep this file in sync with `CLAUDE.md` (Claude Code works on this repo too).
6. After any behavior change, follow the checklist in `.claude/skills/sync-docs/SKILL.md` (update DESIGN.md, SESSION_LOG.md and DECISIONS.md in the same PR).
7. Before and after changing balance numbers, run `pnpm balance` and include the before/after totals in the PR (see `.claude/skills/balance-check/SKILL.md`).

## Codebase map
- App entry: `src/main.tsx`, `src/App.tsx`
- UI components: `src/components/*`
- Game logic hooks: `src/hooks/*`
- Game config and balance data: `src/config/*`
- Shared types: `src/types/game.ts`
- Utility helpers: `src/utils/*`
- Styling: CSS Modules and `src/index.css`

## Implementation preferences
- Prefer existing hooks/utils/patterns over adding new abstractions.
- Maintain strict TypeScript correctness.
- Keep UI behavior predictable and avoid hidden side effects.
- Preserve current naming conventions and file organization.

## Pull request quality
- Summarize what changed and why.
- Include what validation was run and results.
- Flag tradeoffs and follow-ups explicitly.
