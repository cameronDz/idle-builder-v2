# CLAUDE.md

Idle Builder v2: a settlement-building idle game (place buildings, run construction timers, level up, prestige). It is a static React 19 + TypeScript + Vite 7 SPA with no backend. All state lives in `localStorage`.

## Toolchain

- **Node 24** (`.nvmrc`; `engines.node` is `>=24 <25`).
- **pnpm 10**, pinned through `packageManager` in `package.json`. The `preinstall` guard rejects npm and yarn.
- pnpm 10 blocks dependency build scripts by default. Only `esbuild` and `@swc/core` are allowed (`pnpm.onlyBuiltDependencies`). A new dependency that needs a postinstall script must be added to that list.
- On this machine Node is managed by pnpm (`pnpm env`), and `npm`/`npx` are **not** on PATH. Don't use `npx`; use `pnpm dlx` or `pnpm exec`.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm dev        # http://localhost:5173/idle-builder-v2/  (Vite base path is /idle-builder-v2/)
pnpm lint       # eslint (flat config, eslint.config.js)
pnpm build      # tsc -b && vite build -> dist/
pnpm preview
pnpm balance    # pacing report vs the 10 h target (scripts/balance.ts, Node 24 type stripping, no deps)
```

There is **no test framework**, and none should be added until the Phase 1 revamp in `docs/NEXT_STEPS.md` is done (Decision 16). Validate with `pnpm lint` and `pnpm build`, then check by hand in the browser. A push to `master` deploys to GitHub Pages (`.github/workflows/deploy.yml`, which runs lint and build).

## Architecture

```
src/
  App.tsx                 wires the hooks together; derives castleLevel and passes it to usePrestige
  types/game.ts           Resources {gold, wood, stone, ore}, BuildingTimer, BuildingInstance, GridCell, PrestigeState
  config/
    buildings.ts          BuildingConfig interface + 8 buildings (balance data lives here)
    timeBoosts.ts         10 "speed up" tiers (-1 min ... -6 years)
    buildingIcons.ts      SVG icon map (base / enhanced / ultra)
    resourceIcons.ts
  hooks/
    useResources.ts       resource counts, canAfford/spend/earn/reset
    useGridSystem.ts      5x4 grid + building instances; seeds the castle at (2,0) on a fresh save
    useTimer.ts           per-building construction timer; duration = base * 2.5^level
    useProductionTick.ts  1 s setInterval that awards production
    useOfflineProgress.ts awards production for time away on mount (capped at 3 h, minimum 1 min)
    usePrestige.ts        prestige count + 4 bonuses + castle-level gates (MAX_PRESTIGES = 10)
  components/             Grid, GridCell (OccupiedCell owns a useTimer), BuildingDetail (modal),
                          BuildingSelector (modal), PrestigePanel, ResourceBar, ConfirmDialog, OfflineProgressModal
  utils/                  buildingUtils (getUpgradeCost, applyDiscount, formatNumber), timeUtils (formatTime)
```

Props are threaded down by hand (App → Grid → GridCell → BuildingDetail). There is no context or store.

### Key game rules (in code, not necessarily in docs)

- Stone Castle (`isFoundation`) is free, there can be only one, and it is pre-placed on a fresh save. Upgrading it requires a building of a *different type* at level ≥ the castle's level (`upgradeRequiresMatchingLevel`). No other building may exceed the castle's level.
- Concurrent build slots: 3. A completed building still holds its slot until the player clicks "✔ Complete".
- Upgrade cost = `ceil((upgradeCostBase ?? cost) * upgradeCostMultiplier^level)`. Production = `base * productionMultiplier^(level-1) * globalMultiplier`.
- Prestige bonuses: production +50%/prestige, starting resources +25%/prestige, cost discount 10%/prestige (max 50%), build speed 1%/prestige (max 10%).
- Boost costs scale with castle level (`boostCostMultiplier` in `BuildingDetail.tsx`).

### localStorage keys

`idle-builder-resources`, `idle-builder-grid`, `idle-builder-instances`, `idle-builder-prestige`, `idle-builder-last-seen`, `timer_<instanceId>` (one per building), `devMode`.
Saves are not versioned and have no migration. Changing the shape of `Resources` or `BuildingInstance` will break existing saves (they load as `undefined`/`NaN`). There are no real players yet, so breaking the save format is acceptable; reset rather than migrate (Decision 16).

## Gotchas

- **Two sources of truth for timers.** `useTimer` (in `OccupiedCell`, persisted to `timer_<id>`) is authoritative. `BuildingInstance.buildingTimer` is a copy that is synced only from the start/finish/acknowledge handlers, not on a natural tick completion. Production, prestige gating and slot counts read the copy, so they lag until the player acknowledges.
- **StrictMode is on** (`main.tsx`). Don't put side effects (localStorage writes, other setters) inside `setState` updaters; it already caused one bug (see SESSION_LOG 1.2). `usePrestige.prestige()` and several `useTimer` callbacks still do this.
- `removeBuilding` doesn't delete that building's `timer_<id>` key. `clearGrid` deletes every `timer_*` key.
- After a prestige the grid is empty and the castle is **not** re-seeded. This is a known bug: per Decision 15 it should be re-seeded the same way as on a new game.
- Background tabs throttle `setInterval`, and offline progress is computed only on mount, so a hidden tab earns less than it should.
- `docs/DESIGN.md` describes the game **as currently built** (re-baselined 2026-12-15). If you change behavior, update it in the same PR, along with `SESSION_LOG.md` and, for design choices, `DECISIONS.md`. Earlier drift happened because about 35 PRs skipped this.

## Skills and agents (`.claude/`)

| Name | Kind | Use for |
|---|---|---|
| `sync-docs` | skill (custom) | After any behavior change: update DESIGN, SESSION_LOG, DECISIONS, NEXT_STEPS, README, and both instruction files |
| `balance-check` | skill (custom) | Before and after touching durations, costs, production, boosts or prestige numbers |
| `add-building` | skill (custom) | Adding or reworking a building (config, 3 SVG icons, balance, docs) |
| `frontend-design` | skill (Anthropic, unmodified) | Visual and UI polish work (NEXT_STEPS Phase 3) |
| `docs-drift-auditor` | agent (custom, read-only) | Find where the docs disagree with the code |
| `docs-drift-editor` | agent (VoltAgent, unmodified) | Apply minimal doc fixes from the auditor's handoff list |
| `state-persistence-reviewer` | agent (custom, read-only) | Review changes to hooks, timers or localStorage (Phase 1) |
| `balance-analyst` | agent (custom, read-only) | Evaluate pacing changes against Decision 13 |

Third-party files are listed in `.claude/THIRD_PARTY_NOTICES.md`. Re-copy them from the source; don't edit them in place.

## Direction

`docs/NEXT_STEPS.md` is the current roadmap. Key targets: prestige 10 in about 10 hours of play (Decision 13), with speed-ups as a convenience. Food and the 5×5 grid were removed on purpose (Decision 14).

## Conventions

- Functional components and hooks, with CSS Modules per component (`Foo.tsx` + `Foo.module.css`). Strict TS, no `any`.
- Gameplay numbers go in `src/config/*`, not in components.
- JSX string literals are written as `{'text'}`. Follow the existing style.
- Keep PRs small. Record design changes in `docs/DECISIONS.md` (numbered decisions with rationale) and progress in `docs/SESSION_LOG.md`.
- Copilot works on this repo too. `.github/copilot-instructions.md`, `.github/instructions/` and `.github/prompts/` are its guidance. **Keep them in sync with this file** whenever a workflow rule changes.
