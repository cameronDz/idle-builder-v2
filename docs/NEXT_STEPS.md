# Next Steps Plan — Idle Builder v2

**Written:** 2026-12-15. **Updated:** 2026-12-15 with the owner's answers (see § Owner decisions).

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

## Owner decisions (2026-12-15)

| Question | Answer |
|---|---|
| Goal | **Both**: public itch.io release *and* a learning/portfolio project |
| Pacing | Reaching **prestige 10 takes ~10 hours** of play. Speed-ups are a **convenience**, not the main way through |
| Food, Farm/Barn/Windmill, 5×5 grid removed | **Deliberate**. Record it in `DECISIONS.md`, don't restore it |
| Who does the work | **Both** Claude and Copilot. Keep `CLAUDE.md` and `.github/copilot-instructions.md` in sync |
| Tests | **None until the revamp (Phase 1) is done**, then add Vitest |
| Castle after prestige | **Re-place it automatically**, the same as on a new game |
| Sound | **Eventually both** sound and visual effects (visual first) |
| Existing saves | **No real players yet**. The save format can change freely, with no migration code |

---

## Phase 0: Re-baseline docs ✅ done 2026-12-15

1. Rewrite `DESIGN.md` § Buildings, § Prestige, § Time Reduction and § Architecture/Data Models to match the code.
2. Add `SESSION_LOG.md` entries summarizing PRs #37–#71 (or a single "Copilot April sprint" entry), and delete the empty Session 2–5 templates.
3. Add decisions to `DECISIONS.md` that were made but never recorded: food removal and the 5×4 grid (deliberate), castle pre-placement, the expanded boost tiers. The 2026-12-15 owner decisions are already recorded as Decisions 12–16.
4. Fix README: "5×5" → "5×4", and update the project-structure tree.

## Phase 1: Correctness & persistence hardening (original Session 4)

Ordered by player impact:

1. **Single source of truth for building timers.** Today `useTimer` state and `BuildingInstance.buildingTimer` drift apart: production, prestige and slot counts lag until the player acknowledges. Either sync on every timer state change (`useEffect` in `OccupiedCell`), or lift timer state into `useGridSystem` and derive it from `startTime`. The second option is cleaner and also removes the per-cell intervals.
2. **Time-based production.** Award `rate × elapsed` from a stored `lastTick` timestamp, not a fixed 1 s increment. This fixes background-tab throttling and unifies the tick path with the offline path, so the duplicated `computeProduction` logic can go.
3. **Single versioned save.** Use one `idle-builder-save` key with a `SAVE_VERSION` field. There are no real players yet, so a version mismatch or failed validation just **starts a fresh game**, with no migration code. Before the itch.io launch, decide whether later versions need migrations. Export/import of the save is optional and can wait until release.
4. **StrictMode-safe updaters.** Move side effects out of `setState` updaters (`usePrestige.prestige`, `useTimer.startTimer/complete/acknowledge/reset/reduceTime`, `useGridSystem.updateBuildingInstance`'s nested `setGrid`).
5. **Smaller fixes:** clean up `timer_<id>` keys in `removeBuilding`, **re-seed the castle at (2,0) after prestige** (reuse the `createDefaultState` path), make `spend` use a functional update so two spends in one tick can't overspend, and add a "hard reset" option outside dev mode.
6. **After the revamp lands: add Vitest.** No tests before then (owner decision). Start with the pure functions: `getUpgradeCost`, `applyDiscount`, `computeRequiredCastleLevel`, the prestige bonus functions, production math and timer-duration math. Then test timer resume and offline math with fake timers.

## Phase 2: Balance pass (target: prestige 10 in ~10 hours)

**Problem.** With `duration × 2.5^level` and a 12 s castle base, the castle's build time alone to reach prestige 10 is about 190,000 hours (~22 years). Prestiges 4–10 can't be reached without the -1 year and -6 year speed-ups.

**Target.** About 10 hours of total play from a new game to prestige 10. Speed-ups only save time; they aren't needed to progress.

**Model** (castle build time only, current prestige requirements 5/8/10/12/12/12/15/15/15/20, including the build-speed prestige bonus):

| Curve per level | Total castle time to prestige 10 | Castle Lv19→20 |
|---|---|---|
| ×2.5 (current) | ~190,000 h | ~14 years |
| ×1.4 | 11.6 h | 2 h |
| **×1.35** | **7.1 h** | 1 h |
| ×1.3 | 4.4 h | 29 min |

Alternative: flatten the requirements to 5/6/7/…/13/15 and use **×1.5**, which comes to about 6.1 h.

**Plan.**
1. Move the `2.5` constant out of `useTimer.ts` into `src/config/` (for example `balance.ts`), along with the production and upgrade-cost multipliers.
2. Start from **×1.35 and the current requirements**. That leaves about 3 h of the 10 h budget for waiting on resources.
3. ✅ *Scaffolded 2026-12-15:* `pnpm balance` (`scripts/balance.ts`, Node 24 type stripping, no dependencies) prints build-time tables and the castle critical path. **Still to do:** extend it so it simulates a greedy player: 3 build slots, upgrade costs against production, and the castle matching-level gate. It prints time per run and the total. Tune until the total is about 10 h. Upgrade costs (×1.8 / ×2.2) and production (×1.5) will probably need adjusting with the curve.
4. **Trim the speed-up tiers** to about 4 (for example -1 min, -5 min, -15 min, -1 h), priced as a convenience. Review the castle-level scaling of their cost (`boostCostMultiplier`).
5. Check the 3 h offline cap against the new pacing.
6. Record the outcome as a decision in `DECISIONS.md`.

## Phase 3: Juice & polish (original Session 3 P2)

- Feedback on build completion and level-up (CSS keyframes first; Framer Motion only if CSS isn't enough).
- Floating "+N" resource numbers, and a celebration effect on prestige.
- Sound effects (owner wants them eventually): after the visual feedback, add a small sound set with a persisted mute toggle, muted until the first interaction. Use only assets with a clear license, and record the sources for the itch.io page.
- Pick the favicon and remove the 3 unused options.
- Accessibility: empty cells are clickable `<div>`s, so make them buttons with keyboard support.

## Phase 4: Release (original Session 5)

- itch.io HTML5 build. Vite `base` must be `./` for itch rather than `/idle-builder-v2/`, so use a `build:itch` script with `--base=./` and zip `dist/`.
- itch.io page assets: screenshots, a cover image, a description.
- Optional: a PWA manifest so mobile players can install the game.

---

## Suggested order

1. **Phase 0** (docs re-baseline): one PR.
2. **Phase 1 revamp**: item 1 (timer single source of truth) as its own PR, then items 2–5. Test reload, offline and multi-tab behavior by hand.
3. **Phase 2 balance**. It can run alongside Phase 1 because it's mostly config plus a script, but retune after Phase 1 item 2 changes how production is counted.
4. **Phase 1 item 6** (Vitest), once the revamp is merged.
5. **Phase 3** (visual effects, then sound) → **Phase 4** (itch.io release).

Each PR updates `SESSION_LOG.md` and, if behavior changes, `DESIGN.md`. This applies whether Claude or Copilot does the work.
