# Session Log

## Session 4.0 — 2026-12-15
### Goals
- Bring the toolchain up to date, re-baseline the docs after the undocumented April sprint, and set the roadmap

### What got done
- **Chore:** pnpm 9 → 10.34.10 (`packageManager`), Node 24 (`.nvmrc`, `engines`). CI reads both pins, and deploy runs `--frozen-lockfile` and `pnpm lint`. esbuild/@swc/core build scripts are allowlisted. The preinstall guard no longer needs `npx`.
- **Docs:** added `CLAUDE.md` and `docs/NEXT_STEPS.md` (the roadmap). Recorded owner Decisions 12–16 (goal, 10 h pacing target, food/grid removal confirmed, castle re-seed after prestige, no tests until the revamp, saves may break).
- **Docs:** re-baselined `DESIGN.md` against the code, added this log entry and the sprint entry below, recorded Decisions 17–20, and fixed the README (5×4 grid, project tree).
- **Chore:** added Claude Code skills and agents under `.claude/`: custom skills `sync-docs`, `balance-check` and `add-building`; custom agents `docs-drift-auditor`, `state-persistence-reviewer` and `balance-analyst`; imported Anthropic `frontend-design` and VoltAgent `docs-drift-editor` (notices in `.claude/THIRD_PARTY_NOTICES.md`).
- **Chore:** `pnpm balance` (`scripts/balance.ts` + `scripts/ts-hooks.mjs`) reports build times and the castle critical path. It confirms about 190,000 h at ×2.5 and 7.1 h at ×1.35.

### What's broken/missing
- See DESIGN.md § Known Issues: the timer state is copied and drifts, background tabs under-earn, the castle isn't re-seeded after prestige.
- The ×2.5 duration curve makes prestige 4+ impractical (about 190,000 h to reach prestige 10).

### Next session priorities
- NEXT_STEPS Phase 1 item 1: a single source of truth for building timers
- Phase 2: balance script and the ×1.35 curve

---

## Sessions 2.2 – 3.x — 2026-03-25 → 2026-04-19 (Copilot sprint, reconstructed)
> Reconstructed on 2026-12-15 from the merge history (PRs #34–#71). These PRs didn't update this log at the time.

### What got done
- **Time boosts expanded** (#34, #35, #37, #40–#42, #44–#46, #54): from 2 tiers to 10 (-1 min … -6 years). Boost cost scales with the castle level. Tiers are filtered to those with remaining time ≥ 50 % of the reduction, and at most 4 are shown. Boosts are hidden once the free ⚡ Finish is available (≤ 30 s). `formatTime` gained days, weeks and years.
- **Number formatting** (#36–#38): `formatNumber` (k/m/b/t) for costs and production. Unaffordable resources are shown in red.
- **Offline progress** (#39): up to 3 h of production is awarded on return, with a summary modal.
- **Destroy building** (#42, #43, #69): a trash-can button with confirmation. The castle can be destroyed only at level ≤ 1 when it's the only building.
- **Lumber Yard max count** 4 → 5 → 6 → 7 (#36, #43, #48).
- **Icons:** resource emojis → SVG (#47); emoji that didn't render on desktop fixed (#57, #65); unique icons per tier (#66); custom SVG building icons (#71).
- **Docs sync** (#49): DESIGN.md building values synced to the code, and the test stubs removed.
- **Mobile** (#50–#54, #60–#64): touch targets, font sizes, landscape layout, resource-bar scroll lock, prestige panel above the grid on mobile, equal-width grid columns.
- **Synergies removed from the docs** (#53); they were never implemented.
- **Copilot scaffolding** (#55): `.github/copilot-instructions.md`, instructions, prompts and the setup workflow.
- **Release prep** (#56): version 1.0.0, meta tags, three favicon options.
- **Prestige:** castle requirements retuned to 5 / 8 / 10 / 12 / 15 / 20 (#58). Prestige-available badge (#59). Build-speed perk (#32, so the panel shows 4 bonuses).
- **Dev mode** (#60): the Clear Grid / Clear Resources buttons are hidden behind `localStorage.devMode`.
- **Food removed, grid 5×5 → 5×4, Forge buffed to 6 ore/s with max 2** (#67).
- **Castle pre-placed at (2,0)** on a new game; selector order changed (#68, #69).
- **ConfirmDialog** replaced every `window.confirm` (#70).

### What's broken/missing
- The docs drifted from the code during this period (fixed in Session 4.0)
- No visual effects or sound; the `copilot/add-sounds-graphic-effects` branch was created but is empty

---

## Session 2.1 — 2026-03-25
### Goals
- Replace the planned Achievement system with Time Reduction Upgrades

### What got done
- **Feature:** Time Reduction Upgrades replace the Achievement system (P2 Polish). Two tiers available inside the **BuildingDetail modal** while a building is under active construction:
  - **⏩ Quick Boost** — pay 💰50 🌲25 to reduce the timer by 1 minute
  - **⏩ Rush Boost** — pay 💰200 🌲100 🪨50 to reduce the timer by 5 minutes
- **New file:** `src/config/timeBoosts.ts` — `TimeBoostTier` interface and `TIME_BOOST_TIERS` constant
- **Hook:** `useTimer` — added `reduceTime(ms)` function that shifts `startTime` back in localStorage; handles overflow (immediate completion) when the reduction exceeds remaining time
- **Component:** `BuildingDetail` — shows "⏩ Speed Up" section (boost buttons) only during active construction; buttons disabled when player cannot afford the cost; cost displayed inline
- **Docs:** `docs/DESIGN.md` updated — Achievement system replaced by Time Reduction Upgrades section with tier table, mechanics, and implementation file list

### What's broken/missing
- Mobile-responsive layout polish

### Next session priorities
- Mobile-responsive layout polish

---

## Session 2.0 — 2026-03-21
### Goals
- Update session log and start 2.0 session
- Remove "Tap to start" idle label from building cells
- Fix ResourceBar mobile overflow (resources clipped/cut off on narrow screens)

### What got done
- **Chore:** Removed the "Tap to start" idle label shown on unstarted building cells — buildings now auto-start on placement, so the label is no longer needed
- **Chore:** Updated SESSION_LOG.md with latest changes and started 2.0 session
- **Bug fix:** ResourceBar mobile overflow — three layout options were evaluated; **Option 3 is now active**:
  - **Option 1 (commented in CSS):** `flex-wrap: wrap` — on screens ≤600 px resources wrap onto a second row and the `|` separators are hidden; all values are always visible
  - **Option 2 (commented in CSS):** Horizontal scroll — keeps the single row and adds `overflow-x: auto`; user swipes to see all resources; no height change but resources hidden until scrolled
  - **Option 3 (active):** Scale-down — `font-size: 0.75rem` + tighter gap/padding at ≤600 px so all 5 items fit on one line; most compact but can feel tight
- **Feature:** Building detail modal — clicking a building icon now opens a full-screen overlay modal showing: building name, current level & icon, grid position, current production rate (scaled by level), construction status with progress bar, and available actions (Start Construction / Finish Now / Acknowledge & Level Up)
- **Feature:** Upgrade cost scales with level — each level-up costs `ceil(baseCost × upgradeCostMultiplier^currentLevel)` (e.g. a Wooden House costs 🌲18 to go from Lv 1→2, 🌲32 for Lv 2→3); cost is deducted from resources when construction starts; the modal shows the upcoming cost in red when the player cannot afford it and disables the Start Construction button accordingly

### What's broken/missing
- No prestige system

### Next session priorities
- Prestige system

---

## Session 1.2 — 2026-03-20 → 2026-03-21
### Goals
- Bug fixes and QoL improvements to the building timer and placement flow

### What got done
- **Bug fix:** Buildings completing via the natural timer tick no longer stay stuck — the tick now increments `level` on completion (was only setting `isComplete: true`, leaving level at 0)
- **Bug fix:** Fixed React 18 Strict Mode double-invocation corrupting `localStorage` inside a state updater; moved `saveToStorage` on completion into a `useEffect` so it runs as a proper side effect
- **Bug fix:** All buildings now correctly display their persisted level after a page reload (the `initialState` fallback in `useTimer` was returning `level: 0` for idle-between-builds state instead of reading `stored.level`)
- **Feature:** Buildings now auto-start construction immediately when placed (if under the concurrent build limit)
- **Feature:** Added "Clear Resources" button next to "Clear Grid" — resets resources to starting values with a confirmation dialog
- **Feature:** Added resource labels above each counter in the ResourceBar: 💰 Gold, 🌲 Wood, 🪨 Stone, 🔩 Ore, 🍖 Food
- **Feature:** Updated wood emoji to 🌲 and stone emoji to 🪨 for broader platform compatibility; fixed stone production emoji in BuildingSelector (was incorrectly showing ⛏️)
- **Feature:** Production info added to BuildingSelector cards (base rate before placing) and to placed building cells (current rate scaled by level)
- **Feature:** Concurrent build slots now count completed-but-unacknowledged buildings — you must click "✔ Complete" before a new building slot opens; the badge shows `⚒ X/3 slots`
- **Feature:** Added Ore (🔩) and Food (🍖) as new resource types; all buildings updated with ore/food costs and production where appropriate; ResourceBar, BuildingSelector, and GridCell production displays all updated
- **Feature:** Added Lumber Yard as a 10th building — produces wood (🌲 +3/s), icons: 🪺 / 🌳 / 🏭; removed the short-lived lumber resource that was introduced alongside it

### What's broken/missing
- No prestige system
- No building detail/info panel (icon click is wired but renders nothing)

### Next session priorities
- Building detail modal (show full stats, upgrade cost, production at next level)
- Prestige system

---

## Session 1 — 2026-03-19
### Goals
- Scaffold new repo
- Port grid + timer system from idle-builder-ui
- Get core building placement working

### What got done
- Created idle-builder-v2 repo
- Full project scaffold: package.json, tsconfig, vite.config, eslint config
- All core types (Resources, BuildingTimer, GridCell, BuildingInstance, etc.)
- Building config with 9 building types
- useTimer hook (localStorage persistence, offline progress, level scaling)
- useGridSystem hook (5×5 grid, placement, removal, persistence)
- Grid, GridCell, BuildingSelector, ResourceBar components
- GitHub Actions deploy workflow for GitHub Pages

### What's broken/missing
- ResourceBar is a stub (no live resource counts)
- No resource tick engine (buildings don't actually produce resources yet)
- No building costs deducted on placement
- No prestige system

### Next session priorities
- Session 2: Resource system, building costs, production ticks
  - Implement useResources hook
  - Wire building costs to placement
  - Implement production tick engine (gold/wood/stone per completed building)
  - Connect ResourceBar to live resource state

