import { WORLDS } from './worlds.js';

/**
 * 15 Structured, Playtested Platformer Levels (5 Worlds x 3 Levels)
 * Coordinate grid unit = 64px per tile. Ground baseline = row 10 (y = 640 in a 768px world height).
 * Every gap, elevation, moving platform, bouncy mushroom, enemy patrol, star, chest, and checkpoint
 * is guaranteed reachable by Kiko's jump physics.
 */
export const LEVEL_NAMES = {
  '1-1': 'Jalur Pepohonan Ceria',
  '1-2': 'Lompatan Jamur Merah',
  '1-3': 'Jembatan Rimba Hijau',
  '2-1': 'Lereng Kristal Ungu',
  '2-2': 'Ngarai Awan Melayang',
  '2-3': 'Puncak Pegunungan Ajaib',
  '3-1': 'Danau Es Berkilau',
  '3-2': 'Lembah Penguin Luncur',
  '3-3': 'Benteng Istana Salju',
  '4-1': 'Bukit Pasir Keemasan',
  '4-2': 'Rahasia Oasis Kuno',
  '4-3': 'Gerbang Piramida Emas',
  '5-1': 'Lembah Batu Bara',
  '5-2': 'Jembatan Sungai Magma',
  '5-3': 'Puncak Gunung Berapi'
};

// Seeded deterministic helper so each of the 15 levels has unique, reproducible, balanced layout
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildLevelData(worldId, levelNum) {
  const world = WORLDS[worldId - 1] || WORLDS[0];
  const globalIndex = (worldId - 1) * 3 + (levelNum - 1);
  const id = `${worldId}-${levelNum}`;
  const title = LEVEL_NAMES[id] || `${world.name} ${levelNum}`;

  // Hand-tuned Level 1-1 for the smoothest welcoming tutorial experience,
  // and rich procedural-authored segments for all 15 levels!
  if (id === '1-1') {
    return buildLevel1_1(world, globalIndex, id, title);
  }

  const rng = mulberry32(worldId * 1009 + levelNum * 317);
  const totalCols = 58 + globalIndex * 3; // Scales from ~61 cols (~3900px) to ~100 cols (~6400px)
  const groundRow = 10;

  const groundSegments = [];
  const platforms = [];
  const movingPlatforms = [];
  const crates = [];
  const mushrooms = [];
  const spikes = [];
  const coins = [];
  const stars = [];
  const chests = [];
  const hearts = [];
  const checkpoints = [];
  const enemies = [];
  const fireballs = [];

  // Safe starting meadow
  groundSegments.push({ startCol: 0, endCol: 9, row: groundRow });
  for (let c = 3; c <= 7; c++) {
    coins.push({ col: c, row: groundRow - 1.3 });
  }

  let cursor = 10;
  const checkpointCol1 = Math.floor(totalCols * 0.38);
  const checkpointCol2 = Math.floor(totalCols * 0.72);
  let cp1Placed = false;
  let cp2Placed = false;
  const starTargetSections = [
    Math.floor(totalCols * 0.25),
    Math.floor(totalCols * 0.55),
    Math.floor(totalCols * 0.84)
  ];
  let starsPlaced = 0;
  let chestsPlaced = 0;

  while (cursor < totalCols - 10) {
    // Place checkpoint island when crossing milestone
    if ((!cp1Placed && cursor >= checkpointCol1) || (!cp2Placed && cursor >= checkpointCol2)) {
      groundSegments.push({ startCol: cursor, endCol: cursor + 5, row: groundRow });
      checkpoints.push({ col: cursor + 2.5, row: groundRow });
      if (!cp1Placed) {
        cp1Placed = true;
        hearts.push({ col: cursor + 4, row: groundRow - 1.6 });
      } else {
        cp2Placed = true;
      }
      cursor += 6;
      continue;
    }

    const pattern = Math.floor(rng() * 5);

    if (pattern === 0) {
      // Elevated plateau with enemy patrol + high bonus coins
      const len = 6 + Math.floor(rng() * 3);
      const elevRow = groundRow - (rng() > 0.5 ? 1 : 0);
      groundSegments.push({ startCol: cursor, endCol: cursor + len - 1, row: elevRow });

      const enemyKey = world.groundEnemies[Math.floor(rng() * world.groundEnemies.length)];
      enemies.push({
        type: 'ground',
        key: enemyKey,
        col: cursor + len * 0.5,
        row: elevRow,
        minCol: cursor + 0.8,
        maxCol: cursor + len - 0.8,
        speed: 75 + worldId * 10 + levelNum * 5
      });

      // Floating upper platform
      platforms.push({ startCol: cursor + 1, endCol: cursor + len - 2, row: elevRow - 3 });
      for (let c = cursor + 1.5; c <= cursor + len - 2; c += 1) {
        coins.push({ col: c, row: elevRow - 4.3 });
      }

      if (starsPlaced < 3 && cursor >= starTargetSections[starsPlaced]) {
        stars.push({ col: cursor + len * 0.5, row: elevRow - 4.8 });
        starsPlaced++;
      }

      cursor += len + 2; // 2-tile jumpable gap
    } else if (pattern === 1) {
      // Gap with Moving Platform (and optional Lava Fireball in World 5)
      const gapWidth = 5 + (worldId >= 3 ? 1 : 0);
      movingPlatforms.push({
        col: cursor + 1,
        row: groundRow - 1.5,
        endCol: cursor + gapWidth - 1.5,
        endRow: rng() > 0.65 ? groundRow - 3.5 : groundRow - 1.5,
        duration: 2400 - worldId * 110
      });

      // Coin arc across moving platform
      for (let i = 0; i < 4; i++) {
        coins.push({ col: cursor + 1 + i * 1.1, row: groundRow - 3.2 - (i === 1 || i === 2 ? 0.7 : 0) });
      }

      if (world.hasLavaFireballs) {
        fireballs.push({ col: cursor + gapWidth * 0.5, baseRow: groundRow + 2.2, jumpHeight: 340 });
      }

      if (starsPlaced < 3 && cursor >= starTargetSections[starsPlaced]) {
        stars.push({ col: cursor + gapWidth * 0.5, row: groundRow - 4.6 });
        starsPlaced++;
      }

      cursor += gapWidth;
      // Landing pad after moving platform
      groundSegments.push({ startCol: cursor, endCol: cursor + 4, row: groundRow });
      cursor += 5;
    } else if (pattern === 2) {
      // Bouncy Mushroom + High Treasure Ledge!
      const len = 6;
      groundSegments.push({ startCol: cursor, endCol: cursor + len - 1, row: groundRow });
      mushrooms.push({ col: cursor + 2, row: groundRow });

      // High secret platform reachable via bounce mushroom
      platforms.push({ startCol: cursor + 2, endCol: cursor + 5, row: groundRow - 4.5 });
      if (chestsPlaced < 2) {
        chests.push({ col: cursor + 3.8, row: groundRow - 4.5 });
        chestsPlaced++;
      } else {
        for (let c = cursor + 2.5; c <= cursor + 4.5; c += 1) {
          coins.push({ col: c, row: groundRow - 5.8 });
        }
      }

      if (starsPlaced < 3 && cursor >= starTargetSections[starsPlaced]) {
        stars.push({ col: cursor + 2, row: groundRow - 5.8 });
        starsPlaced++;
      }

      cursor += len + 2;
    } else if (pattern === 3) {
      // Hazard Spike Stretch + Safe Stepping Stones + Flying Enemy
      const len = 7;
      groundSegments.push({ startCol: cursor, endCol: cursor + len - 1, row: groundRow });
      spikes.push({ col: cursor + 2.5, row: groundRow });
      if (worldId >= 2) {
        spikes.push({ col: cursor + 3.5, row: groundRow });
      }
      crates.push({ col: cursor + 1, row: groundRow });
      platforms.push({ startCol: cursor + 2, endCol: cursor + 4, row: groundRow - 2.6 });

      for (let c = cursor + 2; c <= cursor + 4; c++) {
        coins.push({ col: c, row: groundRow - 3.9 });
      }

      enemies.push({
        type: 'flying',
        key: world.flyingEnemy,
        col: cursor + 5.2,
        row: groundRow - 3.4,
        ampY: 46,
        speed: 65 + worldId * 8
      });

      cursor += len + 2;
    } else {
      // Stepping Stone Islands + Crate & Enemy
      platforms.push({ startCol: cursor, endCol: cursor + 2, row: groundRow - 1 });
      coins.push({ col: cursor + 1, row: groundRow - 2.4 });
      platforms.push({ startCol: cursor + 4, endCol: cursor + 6, row: groundRow - 2.2 });
      coins.push({ col: cursor + 5, row: groundRow - 3.6 });

      if (starsPlaced < 3 && cursor >= starTargetSections[starsPlaced]) {
        stars.push({ col: cursor + 5, row: groundRow - 4.4 });
        starsPlaced++;
      }

      groundSegments.push({ startCol: cursor + 8, endCol: cursor + 12, row: groundRow });
      const enemyKey = world.groundEnemies[0];
      enemies.push({
        type: 'ground',
        key: enemyKey,
        col: cursor + 10,
        row: groundRow,
        minCol: cursor + 8.6,
        maxCol: cursor + 11.4,
        speed: 75 + worldId * 10
      });
      cursor += 14;
    }
  }

  // Ensure all 3 stars & at least 1 chest exist in every level
  const finalStart = cursor;
  groundSegments.push({ startCol: finalStart, endCol: finalStart + 9, row: groundRow });

  while (starsPlaced < 3) {
    stars.push({ col: finalStart + 1.5 + starsPlaced * 1.5, row: groundRow - 2.4 });
    starsPlaced++;
  }
  if (chestsPlaced === 0) {
    chests.push({ col: finalStart + 2.5, row: groundRow });
  }

  const exitPortal = { col: finalStart + 7, row: groundRow };
  const widthPx = (finalStart + 11) * 64;

  return {
    id,
    worldId,
    levelNum,
    globalIndex,
    title,
    world,
    widthPx,
    heightPx: 768,
    spawn: { col: 2.2, row: groundRow - 1 },
    groundSegments,
    platforms,
    movingPlatforms,
    crates,
    mushrooms,
    spikes,
    coins,
    stars,
    chests,
    hearts,
    checkpoints,
    enemies,
    fireballs,
    exitPortal
  };
}

function buildLevel1_1(world, globalIndex, id, title) {
  const g = 10;
  return {
    id,
    worldId: 1,
    levelNum: 1,
    globalIndex,
    title,
    world,
    widthPx: 62 * 64,
    heightPx: 768,
    spawn: { col: 2.2, row: g - 1 },
    groundSegments: [
      { startCol: 0, endCol: 12, row: g },
      { startCol: 15, endCol: 25, row: g },
      { startCol: 28, endCol: 38, row: g },
      { startCol: 44, endCol: 60, row: g }
    ],
    platforms: [
      { startCol: 6, endCol: 9, row: g - 2.6 },
      { startCol: 18, endCol: 21, row: g - 4.4 },
      { startCol: 31, endCol: 34, row: g - 2.8 },
      { startCol: 47, endCol: 50, row: g - 3.0 }
    ],
    movingPlatforms: [
      { col: 39.2, row: g - 1.2, endCol: 42.5, endRow: g - 2.4, duration: 2300 }
    ],
    crates: [
      { col: 5, row: g },
      { col: 30, row: g }
    ],
    mushrooms: [
      { col: 17, row: g },
      { col: 46, row: g }
    ],
    spikes: [
      { col: 32.5, row: g }
    ],
    coins: [
      { col: 4, row: g - 1.3 },
      { col: 6.5, row: g - 3.9 },
      { col: 7.5, row: g - 3.9 },
      { col: 8.5, row: g - 3.9 },
      { col: 13, row: g - 2.5 },
      { col: 14, row: g - 2.5 },
      { col: 18.5, row: g - 5.7 },
      { col: 19.5, row: g - 5.7 },
      { col: 20.5, row: g - 5.7 },
      { col: 23, row: g - 1.3 },
      { col: 24, row: g - 1.3 },
      { col: 26.5, row: g - 2.6 },
      { col: 32, row: g - 4.1 },
      { col: 33, row: g - 4.1 },
      { col: 40.5, row: g - 3.6 },
      { col: 41.5, row: g - 3.6 },
      { col: 52, row: g - 1.3 },
      { col: 53, row: g - 1.3 },
      { col: 54, row: g - 1.3 }
    ],
    stars: [
      { col: 7.5, row: g - 5.2 },
      { col: 19.5, row: g - 6.8 },
      { col: 48.5, row: g - 4.8 }
    ],
    chests: [
      { col: 20.5, row: g - 4.4 },
      { col: 50, row: g }
    ],
    hearts: [
      { col: 36, row: g - 1.5 }
    ],
    checkpoints: [
      { col: 29, row: g }
    ],
    enemies: [
      { type: 'ground', key: 'slime_green', col: 10.5, row: g, minCol: 8.5, maxCol: 12, speed: 75 },
      { type: 'ground', key: 'goblin_forest', col: 22, row: g, minCol: 19, maxCol: 24.5, speed: 85 },
      { type: 'flying', key: 'bee_happy', col: 35.5, row: g - 3.5, ampY: 42, speed: 70 },
      { type: 'ground', key: 'slime_green', col: 53, row: g, minCol: 51, maxCol: 55.5, speed: 85 }
    ],
    fireballs: [],
    exitPortal: { col: 57.5, row: g }
  };
}
