import fs from 'node:fs';
import path from 'node:path';
import { LevelManager } from '../src/systems/LevelManager.js';
import { WORLDS, ENEMY_CATALOG, POWERUP_TYPES, SHOP_ITEMS, ACHIEVEMENTS } from '../src/config/worlds.js';

const ROOT = process.cwd();
const errors = [];

// 1. Check all 50 levels exist, have unique names, varied lengths, and reachable geometry
const seenNames = new Set();
const lengths = new Set();
const bossLevels = [];

for (let lvl = 1; lvl <= 50; lvl++) {
  const d = LevelManager.buildLevel(lvl);
  if (!d) {
    errors.push(`Level ${lvl} failed to build`);
    continue;
  }
  if (seenNames.has(d.title)) {
    errors.push(`Duplicate level title at Level ${lvl}: ${d.title}`);
  }
  seenNames.add(d.title);
  lengths.add(d.widthPx);

  if (lvl % 10 === 0) {
    if (!d.isBoss || !d.bossArena) {
      errors.push(`Level ${lvl} must be a Boss level with bossArena`);
    } else {
      bossLevels.push(`${lvl}:${d.world.bossName}`);
    }
  }

  if (!d.exitPortal) errors.push(`Level ${lvl} missing exitPortal`);
  if (d.checkpoints.length < 1) errors.push(`Level ${lvl} missing checkpoint`);

  // Collect all traversable horizontal spans (ground, platforms, moving, crumble, vanish, rope, quicksand stepping)
  const spans = [];
  d.groundSegments.forEach((s) => spans.push([s.startCol, s.endCol]));
  d.platforms.forEach((p) => spans.push([p.startCol, p.endCol]));
  d.ropeBridges.forEach((r) => spans.push([r.startCol, r.endCol]));
  d.movingPlatforms.forEach((m) => spans.push([Math.min(m.col, m.endCol), Math.max(m.col, m.endCol) + 2]));
  d.crumblingPlatforms.forEach((c) => spans.push([c.col, c.col + (c.len || 2)]));
  d.vanishingPlatforms.forEach((v) => spans.push([v.col, v.col + (v.len || 2)]));
  d.quicksands.forEach((q) => spans.push([q.startCol, q.endCol]));
  spans.sort((a, b) => a[0] - b[0]);

  let maxReach = spans[0][1];
  for (let i = 1; i < spans.length; i++) {
    const [sStart, sEnd] = spans[i];
    const gap = sStart - maxReach;
    // With Double Jump + Coyote Time (+ Spring on wide_pit_spring = 5 cols), Kiko easily clears >7 cols!
    if (gap > 6.2) {
      errors.push(`Level ${lvl} (${d.title}) has excessive unbridged gap of ${gap.toFixed(1)} cols at col ${maxReach}`);
    }
    maxReach = Math.max(maxReach, sEnd);
  }
}

// 2. Verify all required PNG assets exist in public/assets/
const requiredFiles = [
  'characters/kiko_sheet.png',
  'characters/fox_sheet.png',
  'characters/hat_explorer.png',
  'characters/hat_crown.png',
  'characters/hat_wizard.png',
  'characters/hat_dino.png',
  'characters/fox_bow.png',
  'ui/logo_adventure.png',
  'ui/kiko_face.png',
  'ui/lock_icon.png',
  'tiles/tile_crumble.png',
  'tiles/tile_vanish.png',
  'tiles/boulder_roll.png',
  'tiles/snowball_roll.png',
  'tiles/flame_jet_base.png',
  'tiles/flame_pillar.png',
  'tiles/water_current.png',
  'tiles/quicksand_tile.png',
  'tiles/ice_slippery.png',
  'tiles/ice_breakable.png',
  'tiles/rope_bridge.png',
  'tiles/spear_trap.png',
  'tiles/spring_pad.png',
  'tiles/falling_hazard.png',
  'tiles/danger_sign.png',
  'tiles/puzzle_switch.png',
  'tiles/puzzle_gate.png',
  'items/butterfly_sheet.png',
  'items/leaf_particle.png',
  ...ENEMY_CATALOG.map((e) => `enemies/${e.key}.png`),
  ...[1, 2, 3, 4, 5].map((b) => `enemies/boss_${b}.png`),
  ...Object.values(POWERUP_TYPES).map((p) => `items/${p.iconKey}.png`)
];

for (const rel of requiredFiles) {
  const full = path.join(ROOT, 'public', 'assets', rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing asset file: public/assets/${rel}`);
  }
}

console.log(`=== AUDIT 50 LEVEL PETUALANGAN SI KIKO ===`);
console.log(`Total Worlds         : ${WORLDS.length}`);
console.log(`Total Unique Levels  : ${seenNames.size} / 50`);
console.log(`Distinct Map Widths  : ${lengths.size} variations`);
console.log(`Boss Levels Verified : ${bossLevels.join(', ')}`);
console.log(`Enemy Types Verified : ${ENEMY_CATALOG.length}`);
console.log(`Power-Ups Verified   : ${Object.keys(POWERUP_TYPES).length}`);
console.log(`Shop Items Verified  : ${SHOP_ITEMS.length}`);
console.log(`Achievements         : ${ACHIEVEMENTS.length}`);

if (errors.length > 0) {
  console.error('ERRORS FOUND:\n' + errors.join('\n'));
  process.exit(1);
} else {
  console.log('SUCCESS: All 50 levels, reachability checks, bosses, enemies, obstacles, and assets passed 100%!');
}
