# Idle Builder v2

**Idle Builder v2** — A settlement-building idle game with resource production and prestige resets. Built with React 19 + TypeScript + Vite 7.

Place buildings on a 5×4 grid, manage resources, level up your settlement, and eventually prestige for permanent multipliers. Progress persists even when you're away.

---

## How to Run

Requires **Node 24** and **pnpm 10** (pinned via `packageManager` in `package.json`).

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173/idle-builder-v2/](http://localhost:5173/idle-builder-v2/) in your browser.

## How to Build

```bash
pnpm build
```

Output is written to `dist/`.

## How to Deploy

GitHub Pages auto-deploys on every push to `master` via GitHub Actions. The live URL is:

[https://camerondz.github.io/idle-builder-v2/](https://camerondz.github.io/idle-builder-v2/)

For public release (Session 5), the built `dist/` folder will be uploaded to [itch.io](https://itch.io).

---

## Dev Mode

A hidden dev mode is available for testing and debugging. It exposes extra buttons in the Building Grid header:

- **Clear Resources** — resets all resources to starting values
- **Clear Grid** — removes all buildings from the grid (with confirmation)

To enable dev mode, open the browser console and run:

```js
localStorage.setItem('devMode', 'true');
location.reload();
```

To disable:

```js
localStorage.removeItem('devMode');
location.reload();
```

Dev mode is read once on mount and is never enabled in production by default.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 19 |
| Language | TypeScript ~5.8 |
| Build Tool | Vite 7 |
| Runtime | Node 24 (see `.nvmrc`) |
| Package Manager | pnpm 10 |
| Styling | CSS Modules |
| Persistence | localStorage |
| Deployment | GitHub Pages (dev), itch.io (release) |

---

## Project Structure

```
idle-builder-v2/
├── .claude/                # Claude Code skills and agents (see CLAUDE.md)
├── .github/
│   ├── copilot-instructions.md, instructions/, prompts/   # Copilot guidance
│   └── workflows/          # deploy.yml (GitHub Pages), copilot-setup-steps.yml
├── docs/
│   ├── DESIGN.md           # Game design as currently built
│   ├── DECISIONS.md        # Numbered design and architecture decisions
│   ├── NEXT_STEPS.md       # Roadmap
│   └── SESSION_LOG.md      # Session-by-session progress notes
├── public/                 # favicon(s)
├── scripts/                # balance.ts (pnpm balance): pacing report
├── src/
│   ├── assets/icons/       # SVG building (base/enhanced/ultra) and resource icons
│   ├── components/         # Grid, GridCell, BuildingDetail, BuildingSelector, PrestigePanel,
│   │                       # ResourceBar, OfflineProgressModal, ConfirmDialog, ResourceIcon
│   ├── config/             # buildings.ts, timeBoosts.ts, icon maps (balance data lives here)
│   ├── hooks/              # useGridSystem, useTimer, useResources, useProductionTick,
│   │                       # useOfflineProgress, usePrestige, useBodyScrollLock
│   ├── types/game.ts       # Core interfaces
│   ├── utils/              # buildingUtils (costs, discounts, number format), timeUtils
│   ├── App.tsx
│   └── main.tsx
├── CLAUDE.md               # Guide for Claude Code
├── .nvmrc                  # Node 24
└── package.json            # pnpm 10 (packageManager)
```

---

## Game Overview

See [docs/DESIGN.md](docs/DESIGN.md) for the full game design document.

**Core loop:**
1. Start with the Stone Castle already placed and under construction
2. Place buildings on the grid (costs resources; construction starts if a slot is free)
3. Wait. Timers keep running while you're away, and up to 3 h of production is awarded on return
4. Acknowledge completion, and the building starts producing
5. Level up (costs more, takes longer, produces more). Other buildings can't pass the castle's level
6. Get the castle to the required level, then prestige for permanent bonuses (up to 10 times)

**Status and roadmap:** see [docs/NEXT_STEPS.md](docs/NEXT_STEPS.md).
