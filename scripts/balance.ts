/**
 * Balance report — Idle Builder v2 (scaffold, NEXT_STEPS Phase 2).
 *
 *   pnpm balance                 # current values
 *   pnpm balance --growth 1.35   # try a different per-level duration growth
 *
 * Reads building data straight from src/config/buildings.ts and the prestige
 * gates from src/hooks/usePrestige.ts. The duration growth (2.5) still lives
 * in src/hooks/useTimer.ts. Phase 2 step 1 moves it to src/config/, and this
 * script should then import it instead of using DEFAULT_GROWTH.
 *
 * Current scope: build-time tables + a castle critical-path estimate.
 * TODO (Phase 2 step 3): greedy simulation with 3 build slots, resource
 * gating against production, the castle matching-level gate and prestige bonuses.
 */
import { buildings } from '../src/config/buildings.ts';
import {
  computeRequiredCastleLevel,
  computeBuildSpeedDiscount,
  MAX_PRESTIGES,
} from '../src/hooks/usePrestige.ts';

const DEFAULT_GROWTH = 2.5; // keep in sync with getLevelAdjustedDuration in useTimer.ts
const TARGET_HOURS = 10; // Decision 13

function argNumber(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = Number(process.argv[i + 1]);
  if (!Number.isFinite(v) || v <= 0) throw new Error(`--${name} needs a positive number`);
  return v;
}

const growth = argNumber('growth', DEFAULT_GROWTH);

function fmt(ms: number): string {
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(0)}s`;
  if (s < 3600) return `${(s / 60).toFixed(1)}m`;
  if (s < 86_400) return `${(s / 3600).toFixed(1)}h`;
  if (s < 31_536_000) return `${(s / 86_400).toFixed(1)}d`;
  return `${(s / 31_536_000).toFixed(1)}y`;
}

/** Duration of the build from `level` to `level + 1`. */
function buildMs(baseMs: number, level: number, speedDiscount = 0): number {
  return Math.floor(baseMs * (1 - speedDiscount) * Math.pow(growth, level));
}

// --- Per-building duration table -------------------------------------------
const LEVELS = [0, 4, 9, 11, 14, 19];
console.log(`\nBuild time per level (growth x${growth})\n`);
console.log(['Building'.padEnd(14), ...LEVELS.map(l => `Lv${l}->${l + 1}`.padStart(10))].join(''));
for (const b of buildings) {
  console.log([b.name.padEnd(14), ...LEVELS.map(l => fmt(buildMs(b.duration, l)).padStart(10))].join(''));
}

// --- Castle critical path across all prestiges ------------------------------
const castle = buildings.find(b => b.isFoundation);
if (!castle) throw new Error('No foundation building in config');

console.log(`\nCastle critical path to prestige ${MAX_PRESTIGES} (build time only, no resource gating)\n`);
let totalMs = 0;
for (let p = 1; p <= MAX_PRESTIGES; p++) {
  const required = computeRequiredCastleLevel(p);
  const speed = computeBuildSpeedDiscount(p - 1);
  let runMs = 0;
  for (let l = 0; l < required; l++) runMs += buildMs(castle.duration, l, speed);
  totalMs += runMs;
  console.log(`  Prestige ${String(p).padStart(2)}  castle Lv${String(required).padStart(2)}  run ${fmt(runMs).padStart(8)}  cumulative ${fmt(totalMs).padStart(8)}`);
}

const totalHours = totalMs / 3_600_000;
const verdict = totalHours <= TARGET_HOURS ? 'within' : 'OVER';
console.log(`\nTotal: ${fmt(totalMs)} (${totalHours.toFixed(1)} h), ${verdict} the ${TARGET_HOURS} h target.`);
console.log('Note: a lower bound. Waiting on resources and other buildings comes on top of this.\n');
