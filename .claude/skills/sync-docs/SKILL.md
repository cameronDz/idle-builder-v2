---
name: sync-docs
description: Update this repo's docs after a code change so they don't drift again. Use after any change to gameplay, balance, persistence, UI flow or tooling, before committing or opening a PR, or when the user says "update the docs", "log this session" or "/sync-docs".
---

# Sync docs

About 35 PRs in this repo changed the game without touching the docs, and Phase 0 (2026-12-15) had to reconstruct them. This skill exists to stop that happening again. Run it at the end of every change that alters behavior.

## 1. Work out what changed

```bash
git diff master...HEAD --stat   # or: git diff --stat (uncommitted work)
git diff master...HEAD -- src/config src/hooks src/types
```

Group the changes by area: buildings/config, formulas, prestige, boosts, offline, persistence keys, UI flow, tooling.

## 2. Update each document that's affected

| Doc | Update when | What to write |
|---|---|---|
| `docs/DESIGN.md` | Any player-visible behavior, number, formula, localStorage key or file layout changed | Edit the matching section (Buildings table, Formulas, Prestige, Time Reduction Boosts, Persistence, Known Issues). It describes the game **as built**, so don't put plans here |
| `docs/SESSION_LOG.md` | Always | Add to the newest session entry, or start `## Session X.Y — YYYY-MM-DD` with Goals / What got done / What's broken/missing / Next session priorities. Prefix items with **Feature:**, **Bug fix:**, **Chore:** or **Docs:** |
| `docs/DECISIONS.md` | A design or architecture *choice* was made (not just a bug fix) | Add `## Decision N — title` with Date, Decision, Rationale (and Context or Status if useful). Never renumber. To supersede one, add `**Status:** SUPERSEDED by Decision M` to the old entry |
| `docs/NEXT_STEPS.md` | A roadmap item started, finished or changed | Tick it off (✅ + date) or adjust it. Don't delete history |
| `README.md` | Run, build or deploy steps, the project tree or the core loop changed | Keep it short and link to DESIGN.md for detail |
| `CLAUDE.md` **and** `.github/copilot-instructions.md` | A workflow rule, command, toolchain version or gotcha changed | Update **both**. They must agree (Decision 16) |

## 3. Rules

- Get every number from the code (`src/config/*`, `src/hooks/*`). Never copy a number from an older doc.
- Use dates in `YYYY-MM-DD` form. Use today's date, not a relative one.
- Put doc updates in the same PR as the code change.
- Keep the voice of the existing entries: short bullets, bold lead-ins.

## 4. Check

- `git diff --stat` shows the docs updated together with the code.
- For a large change, ask the `docs-drift-auditor` agent to confirm nothing was missed.
