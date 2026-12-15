---
name: add-building
description: Add a new building type, or change an existing one's identity (name, icons, production role), in Idle Builder v2. Use when the user asks for a new building, wants to rework or rename one, or wants to change what a building produces.
---

# Add or rework a building

A building touches config, icons, balance and docs. Work through every step.

## 1. Check the design first

- Read `docs/DECISIONS.md`. Food and its buildings were removed on purpose (Decision 14), synergies were cut (Decisions 9 and 10), and population and energy are out of scope (Decision 8). Don't bring them back without the owner's agreement.
- Every building has **one** production role: wood comes only from the Lumber Yard, stone only from the Quarry, and so on. Say how the new building fits, or what it competes with.
- The grid has 20 tiles and `maxCount`s already add up to 30. A new building competes for space, so pick its `maxCount` with that in mind.

## 2. Icons: 3 SVGs

Create `src/assets/icons/buildings/<id>_base.svg`, `<id>_enhanced.svg` and `<id>_ultra.svg`. Match the style of the existing files: open two or three of them and copy their viewBox, size and palette approach. Each tier must look different (PR #66). Register them in `src/config/buildingIcons.ts`.

## 3. Config

Add an entry to `buildings` in `src/config/buildings.ts`. The array order is the selector order. Required fields: `id` (snake_case, equal to the icon prefix), `name`, `duration` (ms at level 0), `maxCount`, `icon`/`enhancedIcon`/`ultraIcon`, `cost`, `upgradeCostMultiplier` (1.8 unless there's a reason), `production` (per second at Lv1), and `productionMultiplier` (1.5).

There's only one foundation building, so don't set `isFoundation` or `upgradeRequiresMatchingLevel` on a new one.

## 4. Things that are keyed by id

`grep -rn "stone_castle\|buildingTypeId ===" src` finds logic keyed by building id. Check whether the new building needs to be handled there.

## 5. Balance

Run the `balance-check` skill. Make sure the building's level timings sit sensibly beside the others and that the pacing target still holds.

## 6. Validate

```bash
pnpm lint && pnpm build
pnpm dev   # place it, level it to Lv2 and Lv5 to see the icon tiers, check its production in the ResourceBar
```

Saves can break freely, since there are no real players yet (Decision 16). Clear localStorage if an old save gets in the way.

## 7. Docs

Run the `sync-docs` skill: update the DESIGN.md Buildings table and the README if needed, add a SESSION_LOG entry, and add a DECISIONS entry explaining why the building exists.
