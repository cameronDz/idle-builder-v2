---
name: balance-check
description: Measure game pacing against the 10-hour prestige-10 target (Decision 13) using scripts/balance.ts. Use before and after changing any number in src/config/buildings.ts, src/config/timeBoosts.ts, the duration growth in useTimer.ts, or the prestige formulas in usePrestige.ts, and when the user asks how long something takes in-game.
---

# Balance check

**Target (Decision 13):** about **10 hours** of total play from a new game to prestige 10. Speed-up boosts are a convenience and must not be needed to progress.

## Run

```bash
pnpm balance                  # current config
pnpm balance --growth 1.35    # try a different per-level duration growth
```

The script imports the real config (`src/config/buildings.ts`, `src/hooks/usePrestige.ts`) through Node 24's type stripping; `scripts/ts-hooks.mjs` handles extensionless imports and SVG imports. It needs no dependencies. If it fails because a new import type isn't handled, extend `ASSET_RE` or the resolve hook in `ts-hooks.mjs`.

## Read the output

- **Build time per level:** one table per building. Look for any single level over about 1 h before prestige 7.
- **Castle critical path:** the castle build time each prestige needs, and the cumulative total. This is a **lower bound**: waiting on resources and other buildings comes on top. Aim for 6–8 h, which leaves room for resource gating within 10 h.

## Workflow for a balance change

1. Run `pnpm balance` and save the "before" numbers.
2. Change the config. Keep the numbers in `src/config/*`; Phase 2 step 1 moves the `2.5` growth out of `useTimer.ts`. When it moves, update `DEFAULT_GROWTH` in the script to import it.
3. Run it again and put a before/after table in the PR description.
4. Run the `sync-docs` skill. Update the DESIGN.md Buildings and Formulas sections, and add a DECISIONS.md entry when the pacing model changes.

## Known limits (scaffold)

The script doesn't yet simulate resources, the 3 build slots, the matching-level gate or production bonuses. Extending it is NEXT_STEPS Phase 2 step 3. Add the simulation inside `scripts/balance.ts`, with no new dependencies, and keep the existing tables.
