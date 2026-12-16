# Game Design Document — Idle Builder v2

**Last updated:** 2026-12-15. Re-baselined against the code at PR #71 plus the toolchain upgrade.

> This document describes the game **as it is currently built**. Planned changes are in [NEXT_STEPS.md](NEXT_STEPS.md) and the reasons for past choices are in [DECISIONS.md](DECISIONS.md). When the code and this document disagree, the code wins, and this document should be fixed in the same PR.

---

## One-Liner

> Place buildings on a grid, start construction timers, level them up, manage resources, and grow your settlement. Progress continues while you're away.

---

## Core Loop

1. **START**: a new game begins with the Stone Castle already placed at tile (2,0) and under construction.
2. **PLACE** a building on an empty tile (costs resources). Construction starts automatically if a build slot is free.
3. **WAIT**: timers keep running while the tab is closed, because they're stored as timestamps.
4. **COMPLETE**: click "✔ Complete" to acknowledge the level-up. The building then produces resources every second.
5. **LEVEL UP**: each level costs more and takes longer, and produces more.
6. **CASTLE GATE**: other buildings can't pass the castle's level, and the castle needs a building of another type at its level before it can upgrade.
7. **PRESTIGE**: once the castle reaches the required level, reset the grid and resources for permanent bonuses.
8. **REPEAT** with faster rates, up to 10 prestiges.

---

## Features

| Feature | Status |
|---|---|
| 5×4 grid placement, 8 building types | ✅ |
| Construction timers (timestamp-based, survive reloads) | ✅ |
| Leveling with escalating cost, duration and output | ✅ |
| 3 concurrent build slots | ✅ |
| Resources: gold, wood, stone, ore | ✅ |
| Stone Castle foundation and level gating | ✅ |
| Prestige (10 max, 4 bonuses) | ✅ |
| Time Reduction Boosts | ✅ |
| Offline production (3 h cap) with a "welcome back" modal | ✅ |
| Destroy building (with confirmation) | ✅ |
| Tiered SVG icons (base / enhanced / ultra) | ✅ |
| Mobile-responsive layout (portrait and landscape) | ✅ |
| Dev mode (clear resources / clear grid) | ✅ (see README) |
| Visual effects and sound | ⬜ (NEXT_STEPS Phase 3) |
| Save versioning | ⬜ (NEXT_STEPS Phase 1) |

---

## Architecture

```
src/
├── App.tsx                   # Wires the hooks together; derives castleLevel for prestige
├── main.tsx                  # React root (StrictMode)
├── assets/icons/
│   ├── buildings/            # <id>_{base,enhanced,ultra}.svg (24 files)
│   └── resources/            # gold, wood, stone, ore (+ an unused food.svg)
├── components/
│   ├── Grid                  # Grid section, slot badge, dev buttons, BuildingSelector host
│   ├── GridCell              # Empty cell, or OccupiedCell (owns a useTimer per building)
│   ├── BuildingDetail        # Modal: stats, upgrade cost and gates, speed-ups, destroy
│   ├── BuildingSelector      # Modal: pick a building to place
│   ├── PrestigePanel         # Collapsible panel: bonuses, castle requirement, prestige button
│   ├── ResourceBar           # Top bar: counts + production per second
│   ├── OfflineProgressModal  # "While you were away" summary
│   ├── ConfirmDialog         # Generic confirm modal (Escape / backdrop to cancel)
│   └── ResourceIcon          # <img> wrapper for resource SVGs
├── config/
│   ├── buildings.ts          # BuildingConfig + building data
│   ├── buildingIcons.ts      # Icon map
│   ├── resourceIcons.ts
│   └── timeBoosts.ts         # TIME_BOOST_TIERS
├── hooks/
│   ├── useGridSystem.ts      # Grid + instances, placement rules, persistence, castle seeding
│   ├── useTimer.ts           # Per-building timer (localStorage `timer_<id>`)
│   ├── useResources.ts       # Resource state, canAfford / spend / earn / reset
│   ├── useProductionTick.ts  # 1 s interval that awards production
│   ├── useOfflineProgress.ts # Awards production for time away on mount
│   ├── usePrestige.ts        # Prestige state, bonus formulas, castle requirements
│   └── useBodyScrollLock.ts  # Locks page scroll while a modal is open
├── types/game.ts
└── utils/
    ├── buildingUtils.ts      # getUpgradeCost, applyDiscount, formatNumber, formatCost, RESOURCE_KEYS
    └── timeUtils.ts          # formatTime (s / m / h / d / w / y)
```

State is held in hooks in `App` and passed down as props. There is no context or store.

---

## Data Models

```typescript
interface Resources { gold: number; wood: number; stone: number; ore: number; }

interface BuildingTimer {
  hasStarted: boolean;
  isComplete: boolean;
  level: number;
  progress: number;       // 0–100
  timeRemaining: number;  // ms
}

interface GridPosition { x: number; y: number; }

interface BuildingInstance {
  buildingTypeId: string;
  id: string;             // `${typeId}_${Date.now()}_${random}`
  level: number;
  position: GridPosition;
  buildingTimer: BuildingTimer;  // copy of the useTimer state (see Known Issues)
}

interface GridCell { buildingInstance: BuildingInstance | null; isOccupied: boolean; position: GridPosition; }

interface PrestigeState { timesPrestiged: number; globalMultiplier: number; }

interface BuildingConfig {
  id: string; name: string;
  duration: number;               // base ms at level 0
  maxCount: number;
  icon: string; enhancedIcon: string; ultraIcon: string;
  cost: Resources;                // placement cost
  upgradeCostBase?: Resources;    // overrides `cost` as the upgrade base
  upgradeCostMultiplier: number;
  production: Resources;          // per second at level 1
  productionMultiplier: number;
  isFoundation?: boolean;
  upgradeRequiresMatchingLevel?: boolean;
}
```

### Persistence (localStorage)

| Key | Contents |
|---|---|
| `idle-builder-resources` | `Resources` |
| `idle-builder-grid` | `GridCell[][]` |
| `idle-builder-instances` | `BuildingInstance[]` |
| `idle-builder-prestige` | `PrestigeState` |
| `idle-builder-last-seen` | epoch ms, refreshed every 60 s and on visibility change or unload |
| `timer_<instanceId>` | `{ startTime, isCompleted, level, baseDuration }` |
| `devMode` | `'true'` enables the dev buttons |

Saves are not versioned. Resources and timers sync across tabs through `StorageEvent`.

---

## Formulas

| Quantity | Formula |
|---|---|
| Build duration | `floor(duration × (1 − buildSpeedDiscount) × 2.5^level)` |
| Upgrade cost (level ≥ 1) | `ceil((upgradeCostBase ?? cost) × upgradeCostMultiplier^level)`, then the prestige discount (floored). The level 0 build is free beyond the placement cost |
| Production / s | `production × productionMultiplier^(level − 1) × globalMultiplier`, for completed buildings only |
| Icon tier | base at Lv 0–1, enhanced at Lv 2–4, ultra at Lv 5+ |

Starting resources: 💰100 🌲50 🪨25 ⛓0 (scaled by prestige, see below).

---

## Buildings

Columns are **Gold / Wood / Stone / Ore**. Listed in selector order.

| Building | Base duration | Max | Placement cost | Production /s at Lv1 | Notes |
|---|---|---|---|---|---|
| Lumber Yard | 5 s | 7 | 10/25/5/0 | 0/**3**/0/0 | Only wood source |
| Quarry | 6 s | 4 | 10/5/0/0 | 0/0/**3**/0 | Only stone source |
| Market | 10 s | 2 | 30/20/10/0 | **5**/0/0/0 | |
| Wooden House | 3 s | 8 | 0/10/0/0 | **2**/0/0/0 | Cheapest building |
| Watch Tower | 9 s | 3 | 20/25/15/5 | **3**/0/0/0 | Only building that needs ore to place |
| Forge | 7.5 s | 2 | 25/10/20/0 | 0/0/0/**6** | |
| Ore Mine | 8 s | 3 | 15/15/10/0 | 0/0/0/**3** | |
| Stone Castle | 12 s | 1 | **Free** | **8**/0/0/0 | Foundation; upgrades scale from 50/30/40/10 at ×2.2 |

All non-castle buildings use `upgradeCostMultiplier: 1.8`. All buildings use `productionMultiplier: 1.5`. Total possible buildings (30) exceeds the grid (20 tiles), so the player has to choose.

### Stone Castle rules

- **Pre-placed** at (2,0) on a new game, already under construction.
- **Foundation:** no other building can be placed while the castle doesn't exist. The selector shows a hint and lists the castle first.
- **Level cap:** no other building can start an upgrade beyond the castle's current level.
- **Matching-level gate:** to upgrade from level L (L ≥ 1), a building of a *different type* must be at level ≥ L.
- **Destroy:** only allowed at level ≤ 1 while it's the only building on the grid. Other buildings can always be destroyed (with confirmation).

### Build slots and actions

- 3 slots. A slot is held from the start of construction until the player clicks "✔ Complete", so a finished building that hasn't been acknowledged still blocks a slot.
- **⚡ Finish:** free instant completion once 30 s or less remain.
- Production starts only after a building is acknowledged (see Known Issues).

---

## Prestige

Shown in a collapsible `PrestigePanel`. On mobile it sits above the grid. A pulsing badge appears when prestige is available.

**Trigger:** "✨ Prestige & Reset" (with confirmation). It increments `timesPrestiged`, clears the grid and every `timer_*` key, and resets resources to the scaled starting pack. The castle is currently **not** re-seeded; Decision 15 says it should be.

### Castle level required

| Next prestige # | Castle level |
|---|---|
| 1 | 5 |
| 2 | 8 |
| 3 | 10 |
| 4–6 | 12 |
| 7–9 | 15 |
| 10 (max) | 20 |

`MAX_PRESTIGES = 10`. Implemented in `computeRequiredCastleLevel` (`usePrestige.ts`).

### Bonuses (n = times prestiged)

| Bonus | Formula | Cap |
|---|---|---|
| Production multiplier | `1 + 0.5n` | n/a (×6 at n = 10) |
| Starting resources | `floor(base × (1 + 0.25n))` | n/a |
| Cost discount (placement + upgrades) | `0.1n` | 50 % |
| Build speed | `0.01n` faster | 10 % |

---

## Time Reduction Boosts

These replaced the planned Achievement system (PR #33). They appear in `BuildingDetail` while a building is under construction with **more than 30 s remaining** (below that, the free ⚡ Finish is offered instead).

| Tier | Reduction | Base cost (G/W/S/O) |
|---|---|---|
| boost_1min | 1 min | 50/25/0/0 |
| boost_5min | 5 min | 200/100/50/0 |
| boost_15min | 15 min | 750/375/200/25 |
| boost_1hr | 1 h | 2,000/1,000/500/100 |
| boost_5hr | 5 h | 10k/5k/2.5k/500 |
| boost_24hr | 24 h | 50k/25k/12.5k/2.5k |
| boost_1week | 1 w | 350k/175k/87.5k/17.5k |
| boost_12week | 12 w | 2m/1m/500k/100k |
| boost_1yr | 1 y | 10m/5m/2.5m/500k |
| boost_6yr | 6 y | 60m/30m/15m/3m |

**Display rules:**
- A tier is shown only if the remaining time is at least 50 % of its reduction.
- At most the **4 largest** tiers that pass that check are shown.
- **Cost scaling:** base cost × `max(1, castleLevel)`. For the castle itself, its own level is used.
- Unaffordable tiers are disabled, with the missing resources highlighted in red.
- If a boost reduces the remaining time past zero, the building completes immediately (`useTimer.reduceTime` shifts the stored `startTime`).

> The long tiers exist because of the ×2.5 duration curve. NEXT_STEPS Phase 2 plans to flatten the curve and trim this list to about 4 tiers (Decision 13).

---

## Offline Progress

- On mount, if at least 1 min has passed since `idle-builder-last-seen`, production per second × the elapsed seconds (capped at **3 h**) is awarded and summarized in `OfflineProgressModal`.
- Offline production uses each building's stored level and completion state as of the last save.
- Timers progress independently: they're timestamp-based and have no cap.

---

## UI Notes

- Numbers use `formatNumber` (k / m / b / t). Durations use `formatTime` (s / m / h / d / w / y).
- Modals use `ConfirmDialog` (no `window.confirm`) and lock page scroll.
- Icons are custom SVGs (PR #71), and resource icons are SVGs (PR #47). Emoji remain only in some labels and buttons.

---

## Known Issues

Tracked in [NEXT_STEPS.md](NEXT_STEPS.md) Phase 1:

- `BuildingInstance.buildingTimer` lags behind `useTimer` until acknowledgement. Production, prestige gating and slot counts read the stale copy.
- Production adds a fixed amount every 1 s, so background tabs (where browsers slow timers down) earn less than they should.
- After a prestige the castle isn't re-seeded.
- `removeBuilding` leaves the `timer_<id>` key behind.
- Some state updaters have side effects, which run twice under StrictMode in dev.

---

## Original Session Plan (historical)

| Session | Goal | Outcome |
|---|---|---|
| 1 | Scaffold, grid, timers | Done (2026-03-19) |
| 2 | Resources, costs, production | Done (2026-03-20 → 03-22) |
| 3 | Prestige, juice & polish | Prestige, boosts and offline done; juice not started |
| 4 | Bug bash, mobile, persistence | Mobile done (April); persistence pending |
| 5 | itch.io release | Pending |

The current roadmap is in [NEXT_STEPS.md](NEXT_STEPS.md).

---

## Scope Cuts

Out of scope for v2:

- Multiplayer, server-side persistence, monetization
- Procedural maps and tech trees
- Phaser or another game engine (Decisions 2 and 7)
- Population and energy resources (Decision 8)
- Building synergies (Decisions 9 and 10; never implemented, removed from the docs in PR #53)
- **Food resource and Farm / Barn / Windmill** (removed in PR #67; confirmed in Decision 14)
- **5×5 grid** (trimmed to 5×4 in PR #67; Decision 14)
