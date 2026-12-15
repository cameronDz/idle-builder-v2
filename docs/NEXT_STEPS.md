# Next Steps Plan — Idle Builder v2

**Written:** 2026-12-15. This is a draft. Items marked **(decision)** depend on open questions for the owner.

---

## Where things stand

The original 5-session plan (DESIGN.md § Session Plan) is roughly at the end of **Session 3 / start of Session 4**:

| Area | Status |
|---|---|
| Grid placement, timers, leveling, concurrent slots | Done |
| Resources (gold/wood/stone/ore), costs, production tick | Done |
| Offline progress (3 h cap) + "welcome back" modal | Done (not in design docs) |
| Prestige (10 max, castle-level gated, 4 bonuses) | Done |
| Time boosts (10 tiers) | Done |
| SVG icons with base/enhanced/ultra tiers, favicon | Done (3 unused favicon options still in `public/`) |
| Mobile layout | Mostly done (many PRs in April) |
| Sound / visual juice (Framer Motion was planned) | Not started. The `copilot/add-sounds-graphic-effects` branch is empty |
| Persistence hardening / save migration | Not started |
| Tests | None |
| itch.io release | Not started |

The game was built through about 70 Copilot-agent PRs (Mar 19 to Apr 19, 2026). `SESSION_LOG.md` and `DESIGN.md` stopped being updated around Mar 25. About 35 later PRs (#37–#71) changed the game without updating the docs: food and its three buildings removed, grid resized to 5×4, castle pre-placed, prestige thresholds changed, boost tiers expanded from 2 to 10, and the 4th prestige bonus added.

## Done in this session

- Toolchain: pnpm 9 → **10.34.10** (`packageManager`), Node → **24** (`.nvmrc`, `engines`), both CI workflows read those pins, deploy now runs `--frozen-lockfile` and `pnpm lint`, and the build-script allowlist is set for esbuild/swc. The `npx only-allow` preinstall was replaced with a check that has no dependencies. Lint and build pass.
- Added `CLAUDE.md`.

---

## Phase 0: Re-baseline docs (small, do first)

1. Rewrite `DESIGN.md` § Buildings, § Prestige, § Time Reduction and § Architecture/Data Models to match the code.
2. Add `SESSION_LOG.md` entries summarizing PRs #37–#71 (or a single "Copilot April sprint" entry), and delete the empty Session 2–5 templates.
3. Add decisions to `DECISIONS.md` that were made but never recorded: food removal, 5×4 grid, castle pre-placement, the expanded boost tiers.
4. Fix README: "5×5" → "5×4", and update the project-structure tree.

## Phase 1: Correctness & persistence hardening (original Session 4)

Ordered by player impact:

1. **Single source of truth for building timers.** Today `useTimer` state and `BuildingInstance.buildingTimer` drift apart: production, prestige and slot counts lag until the player acknowledges. Either sync on every timer state change (`useEffect` in `OccupiedCell`), or lift timer state into `useGridSystem` and derive it from `startTime`. The second option is cleaner and also removes the per-cell intervals.
2. **Time-based production.** Award `rate × elapsed` from a stored `lastTick` timestamp, not a fixed 1 s increment. This fixes background-tab throttling and unifies the tick path with the offline path, so the duplicated `computeProduction` logic can go.
3. **Save versioning + migration.** Use one `idle-builder-save` key with a `version` field, validate on load, and fill defaults for missing fields (for example old saves without `ore`). Add export/import of the save as a backup.
4. **StrictMode-safe updaters.** Move side effects out of `setState` updaters (`usePrestige.prestige`, `useTimer.startTimer/complete/acknowledge/reset/reduceTime`, `useGridSystem.updateBuildingInstance`'s nested `setGrid`).
5. **Smaller fixes:** clean up `timer_<id>` keys in `removeBuilding`, re-seed the castle after prestige for consistency with a fresh save **(decision)**, make `spend` use a functional update so two spends in one tick can't overspend, and add a "hard reset" option outside dev mode.
6. **Add Vitest** and unit-test the pure functions: `getUpgradeCost`, `applyDiscount`, `computeRequiredCastleLevel`, the prestige bonus functions, production math, and the timer-duration math. After the refactor in item 1, add tests for timer resume and offline math with fake timers.

## Phase 2: Balance pass **(decision)**

With `duration × 2.5^level` and a 12 s castle base, cumulative castle build time is about 13 min to Lv5, 21 h to Lv10, 5.5 days to Lv12, 86 days to Lv15 and 23 years to Lv20. Prestiges 4–10 therefore can't be reached without boosts, and the -1 year and -6 year tiers exist to cover that gap. Options:

- **A.** Flatten the curve (for example ×1.6–1.8 per level, or polynomial) and trim the boost tiers to about 4.
- **B.** Keep the curve and treat boosts as the intended late-game currency. Then document it and tune boost costs against production.
- **C.** Lower the castle levels required for later prestiges.

Write a small balance script (`scripts/balance.ts`) that prints time-to-level and resource-to-level tables, so tuning isn't guesswork.

## Phase 3: Juice & polish (original Session 3 P2)

- Feedback on build completion and level-up (CSS keyframes first; Framer Motion only if CSS isn't enough).
- Floating "+N" resource numbers, and a celebration effect on prestige.
- Optional sound effects behind a mute toggle that is persisted **(decision)**.
- Pick the favicon and remove the 3 unused options.
- Accessibility: empty cells are clickable `<div>`s, so make them buttons with keyboard support.

## Phase 4: Release (original Session 5)

- itch.io HTML5 build. Vite `base` must be `./` for itch rather than `/idle-builder-v2/`, so use a `build:itch` script with `--base=./` and zip `dist/`.
- itch.io page assets: screenshots, a cover image, a description.
- Optional: a PWA manifest so mobile players can install the game.

---

## Suggested order

Phase 0 → Phase 1 (items 1–3 first) → balance decision → Phase 2 → Phase 3 → Phase 4. Phase 0 and the Vitest setup are each one PR. Phase 1 item 1 is the riskiest change and should be its own PR, with manual testing of reload, offline and multi-tab behavior.
