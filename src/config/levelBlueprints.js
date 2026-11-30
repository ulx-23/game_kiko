/**
 * 50 Unique Level Blueprints across 5 Worlds (10 Levels per World).
 * Every single level specifies its own title, length scale, segment composition,
 * featured obstacles, enemy roster, power-up, secret bonus room, and optional bonus mission!
 *
 * Segment Module Codes:
 *  'flat_coins'      : Meadow / flat run with coin arcs
 *  'small_pit'       : Jumpable gap (2-3 cols) with coin guide arc
 *  'wide_pit_spring' : Wide chasm with spring pad / mushroom launcher
 *  'tiers'           : Multi-level stepped platforms (exploration + upper coins)
 *  'spikes_chest'    : Ground spikes + safe elevated chest ledge
 *  'moving_h'        : Horizontal moving platform across chasm
 *  'moving_v'        : Vertical elevator moving platform to high ledge
 *  'crumble_run'     : Crumbling / breaking ice bridge over pit
 *  'vanish_steps'    : Rhythmic vanishing magic platforms
 *  'rope_canyon'     : Suspension rope bridge with flying enemy
 *  'boulder_slope'   : Rolling boulder / giant snowball corridor with safe alcove
 *  'falling_ceiling' : Ceiling stalactites / icicles / lava rocks with '!' indicator
 *  'wind_river'      : River current / mountain wind / sandstorm push stretch
 *  'quicksand_pit'   : Desert quicksand basin with stepping stones
 *  'spear_corridor'  : Timed spear traps emerging from ground
 *  'flame_gauntlet'  : Timed flame jets + safe stone pillars
 *  'fireball_chasm'  : Jumping lava fireballs between small islands
 *  'puzzle_gate'     : Kid-friendly switch puzzle opening golden barrier + secret stash
 *  'enemy_arena'     : Multi-enemy combat platform with spring tactical bounce
 *  'boss_arena'      : Dedicated Boss Battle Arena!
 */

export const LEVEL_BLUEPRINTS = [
  // ================= WORLD 1: HUTAN CERIA (1–10) =================
  {
    level: 1, worldId: 1, name: 'Langkah Pertama di Hutan',
    segments: ['flat_coins', 'tiers', 'flat_coins', 'tiers'],
    enemies: [], powerUp: 'super_jump', secretAt: 1,
    mission: { type: 'time', target: 65, desc: 'Selesaikan dalam 65 detik' }
  },
  {
    level: 2, worldId: 1, name: 'Lompatan Sungai Kecil',
    segments: ['small_pit', 'wind_river', 'small_pit', 'tiers', 'small_pit'],
    enemies: [], powerUp: 'magnet', secretAt: 3,
    mission: { type: 'chest', target: 1, desc: 'Buka Peti Harta Karun' }
  },
  {
    level: 3, worldId: 1, name: 'Lembah Slime Hijau',
    segments: ['flat_coins', 'enemy_arena', 'small_pit', 'enemy_arena', 'tiers'],
    enemies: ['enemy_green_slime'], powerUp: 'shield', secretAt: 2,
    mission: { type: 'stomp', target: 2, desc: 'Kalahkan minimal 2 monster' }
  },
  {
    level: 4, worldId: 1, name: 'Bukit Platform Bertingkat',
    segments: ['tiers', 'small_pit', 'tiers', 'puzzle_gate', 'tiers'],
    enemies: ['enemy_green_slime', 'enemy_walking_mushroom'], powerUp: 'super_jump', secretAt: 2,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Bonus Rahasia' }
  },
  {
    level: 5, worldId: 1, name: 'Paku Hutan & Peti Emas',
    segments: ['spikes_chest', 'small_pit', 'enemy_arena', 'spikes_chest', 'tiers'],
    enemies: ['enemy_walking_mushroom', 'enemy_green_slime'], powerUp: 'shield', secretAt: 3,
    mission: { type: 'chest', target: 2, desc: 'Buka 2 Peti Harta Karun' }
  },
  {
    level: 6, worldId: 1, name: 'Lintasan Platform Melayang',
    segments: ['moving_h', 'tiers', 'moving_v', 'moving_h', 'enemy_arena'],
    enemies: ['enemy_green_slime', 'enemy_purple_slime'], powerUp: 'magnet', secretAt: 1,
    mission: { type: 'no_damage', target: 1, desc: 'Selesaikan tanpa kehilangan nyawa' }
  },
  {
    level: 7, worldId: 1, name: 'Jembatan Kayu Rapuh',
    segments: ['rope_canyon', 'crumble_run', 'tiers', 'crumble_run', 'rope_canyon'],
    enemies: ['enemy_walking_mushroom', 'enemy_flying_bat'], powerUp: 'speed', secretAt: 2,
    mission: { type: 'time', target: 75, desc: 'Selesaikan dalam 75 detik' }
  },
  {
    level: 8, worldId: 1, name: 'Ngarai Monster & Jurang',
    segments: ['small_pit', 'enemy_arena', 'wide_pit_spring', 'enemy_arena', 'moving_h', 'spikes_chest'],
    enemies: ['enemy_purple_slime', 'enemy_walking_mushroom'], powerUp: 'star_power', secretAt: 4,
    mission: { type: 'stomp', target: 3, desc: 'Kalahkan minimal 3 monster' }
  },
  {
    level: 9, worldId: 1, name: 'Benteng Kecil Hutan Ceria',
    segments: ['spikes_chest', 'moving_h', 'crumble_run', 'puzzle_gate', 'wind_river', 'enemy_arena'],
    enemies: ['enemy_purple_slime', 'enemy_walking_mushroom', 'enemy_flying_bat'], powerUp: 'extra_heart', secretAt: 3,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Bonus Rahasia' }
  },
  {
    level: 10, worldId: 1, name: 'Istana Raja Slime (BOSS)', isBoss: true,
    segments: ['tiers', 'moving_h', 'boss_arena'],
    enemies: ['enemy_green_slime'], powerUp: 'shield',
    mission: { type: 'boss', target: 1, desc: 'Kalahkan Boss Raja Slime!' }
  },

  // ================= WORLD 2: PEGUNUNGAN AJAIB (11–20) =================
  {
    level: 11, worldId: 2, name: 'Gerbang Tebing Tinggi',
    segments: ['tiers', 'rope_canyon', 'moving_v', 'enemy_arena', 'tiers'],
    enemies: ['enemy_flying_bat', 'enemy_purple_slime'], powerUp: 'super_jump', secretAt: 2,
    mission: { type: 'time', target: 80, desc: 'Selesaikan dalam 80 detik' }
  },
  {
    level: 12, worldId: 2, name: 'Lembah Batu Berguling',
    segments: ['boulder_slope', 'tiers', 'boulder_slope', 'wide_pit_spring', 'spikes_chest'],
    enemies: ['enemy_rock_monster', 'enemy_flying_bat'], powerUp: 'shield', secretAt: 1,
    mission: { type: 'no_damage', target: 1, desc: 'Hindari semua batu berguling tanpa luka' }
  },
  {
    level: 13, worldId: 2, name: 'Jembatan Gantung Berangin',
    segments: ['rope_canyon', 'wind_river', 'moving_h', 'wind_river', 'rope_canyon', 'tiers'],
    enemies: ['enemy_flying_bat'], powerUp: 'magnet', secretAt: 3,
    mission: { type: 'chest', target: 1, desc: 'Buka Peti Harta di Tebing' }
  },
  {
    level: 14, worldId: 2, name: 'Gua Stalaktit Kristal',
    segments: ['falling_ceiling', 'enemy_arena', 'falling_ceiling', 'puzzle_gate', 'falling_ceiling'],
    enemies: ['enemy_rock_monster', 'enemy_flying_bat'], powerUp: 'shield', secretAt: 3,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Kristal Rahasia' }
  },
  {
    level: 15, worldId: 2, name: 'Tebing Platform Jatuh',
    segments: ['crumble_run', 'moving_v', 'crumble_run', 'wide_pit_spring', 'crumble_run'],
    enemies: ['enemy_flying_bat', 'enemy_purple_slime'], powerUp: 'super_jump', secretAt: 1,
    mission: { type: 'time', target: 80, desc: 'Selesaikan dalam 80 detik' }
  },
  {
    level: 16, worldId: 2, name: 'Air Terjun Angin Ajaib',
    segments: ['wind_river', 'wide_pit_spring', 'moving_h', 'wind_river', 'spikes_chest', 'moving_v'],
    enemies: ['enemy_rock_monster', 'enemy_flying_bat'], powerUp: 'speed', secretAt: 2,
    mission: { type: 'stomp', target: 2, desc: 'Kalahkan minimal 2 monster gunung' }
  },
  {
    level: 17, worldId: 2, name: 'Labirin Kristal Menghilang',
    segments: ['vanish_steps', 'tiers', 'vanish_steps', 'puzzle_gate', 'vanish_steps'],
    enemies: ['enemy_purple_slime', 'enemy_flying_bat'], powerUp: 'magnet', secretAt: 3,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Bonus Rahasia' }
  },
  {
    level: 18, worldId: 2, name: 'Puncak Batu & Kelelawar',
    segments: ['boulder_slope', 'rope_canyon', 'enemy_arena', 'falling_ceiling', 'moving_h', 'spikes_chest'],
    enemies: ['enemy_rock_monster', 'enemy_flying_bat'], powerUp: 'star_power', secretAt: 2,
    mission: { type: 'stomp', target: 3, desc: 'Kalahkan minimal 3 monster' }
  },
  {
    level: 19, worldId: 2, name: 'Tanjakan Awan Terakhir',
    segments: ['moving_v', 'crumble_run', 'wind_river', 'vanish_steps', 'boulder_slope', 'wide_pit_spring'],
    enemies: ['enemy_rock_monster', 'enemy_flying_bat', 'enemy_purple_slime'], powerUp: 'extra_heart', secretAt: 4,
    mission: { type: 'no_damage', target: 1, desc: 'Selesaikan tanpa kehilangan nyawa' }
  },
  {
    level: 20, worldId: 2, name: 'Puncak Monster Batu Raksasa (BOSS)', isBoss: true,
    segments: ['boulder_slope', 'moving_v', 'boss_arena'],
    enemies: ['enemy_rock_monster'], powerUp: 'shield',
    mission: { type: 'boss', target: 1, desc: 'Kalahkan Boss Monster Batu Raksasa!' }
  },

  // ================= WORLD 3: NEGERI ES (21–30) =================
  {
    level: 21, worldId: 3, name: 'Tepi Danau Beku', slipperyAll: true,
    segments: ['flat_coins', 'small_pit', 'tiers', 'moving_h', 'spikes_chest'],
    enemies: ['enemy_snow_monster', 'enemy_ice_bat'], powerUp: 'shield', secretAt: 2,
    mission: { type: 'time', target: 75, desc: 'Meluncur sampai finish dalam 75 detik' }
  },
  {
    level: 22, worldId: 3, name: 'Lembah Bola Salju', slipperyAll: true,
    segments: ['boulder_slope', 'enemy_arena', 'boulder_slope', 'tiers', 'wide_pit_spring'],
    enemies: ['enemy_snow_monster'], powerUp: 'super_jump', secretAt: 3,
    mission: { type: 'stomp', target: 2, desc: 'Kalahkan 2 Snow Monster' }
  },
  {
    level: 23, worldId: 3, name: 'Jembatan Es Tipis', slipperyAll: true, iceBreak: true,
    segments: ['crumble_run', 'small_pit', 'crumble_run', 'puzzle_gate', 'crumble_run'],
    enemies: ['enemy_ice_bat', 'enemy_snow_monster'], powerUp: 'magnet', secretAt: 3,
    mission: { type: 'secret', target: 1, desc: 'Temukan Gua Bonus Rahasia' }
  },
  {
    level: 24, worldId: 3, name: 'Gua Kristal Es Jatuh', slipperyAll: true,
    segments: ['falling_ceiling', 'moving_h', 'falling_ceiling', 'enemy_arena', 'falling_ceiling', 'tiers'],
    enemies: ['enemy_ice_bat', 'enemy_snow_monster'], powerUp: 'shield', secretAt: 1,
    mission: { type: 'no_damage', target: 1, desc: 'Lewati es jatuh tanpa terkena luka' }
  },
  {
    level: 25, worldId: 3, name: 'Lintasan Balok Es Melayang', slipperyAll: true,
    segments: ['moving_h', 'moving_v', 'crumble_run', 'moving_h', 'wide_pit_spring', 'spikes_chest'],
    enemies: ['enemy_ice_bat'], powerUp: 'speed', secretAt: 4,
    mission: { type: 'chest', target: 1, desc: 'Buka Peti Harta Kristal' }
  },
  {
    level: 26, worldId: 3, name: 'Angin Badai Salju', slipperyAll: true,
    segments: ['wind_river', 'boulder_slope', 'wind_river', 'moving_h', 'enemy_arena', 'tiers'],
    enemies: ['enemy_snow_monster', 'enemy_ice_bat'], powerUp: 'star_power', secretAt: 2,
    mission: { type: 'stomp', target: 3, desc: 'Kalahkan minimal 3 monster es' }
  },
  {
    level: 27, worldId: 3, name: 'Menara Kristal Berkedip', slipperyAll: true, iceBreak: true,
    segments: ['vanish_steps', 'crumble_run', 'puzzle_gate', 'vanish_steps', 'moving_v'],
    enemies: ['enemy_ice_bat', 'enemy_snow_monster'], powerUp: 'super_jump', secretAt: 2,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Bonus Rahasia' }
  },
  {
    level: 28, worldId: 3, name: 'Ngarai Monster Salju', slipperyAll: true,
    segments: ['enemy_arena', 'falling_ceiling', 'boulder_slope', 'enemy_arena', 'wide_pit_spring', 'spikes_chest'],
    enemies: ['enemy_snow_monster', 'enemy_ice_bat'], powerUp: 'magnet', secretAt: 5,
    mission: { type: 'stomp', target: 3, desc: 'Kalahkan minimal 3 monster' }
  },
  {
    level: 29, worldId: 3, name: 'Gerbang Istana Es', slipperyAll: true, iceBreak: true,
    segments: ['crumble_run', 'falling_ceiling', 'vanish_steps', 'wind_river', 'boulder_slope', 'moving_h', 'tiers'],
    enemies: ['enemy_snow_monster', 'enemy_ice_bat'], powerUp: 'extra_heart', secretAt: 3,
    mission: { type: 'time', target: 95, desc: 'Selesaikan dalam 95 detik' }
  },
  {
    level: 30, worldId: 3, name: 'Tahta Naga Es (BOSS)', isBoss: true, slipperyAll: true,
    segments: ['falling_ceiling', 'moving_h', 'boss_arena'],
    enemies: ['enemy_ice_bat'], powerUp: 'shield',
    mission: { type: 'boss', target: 1, desc: 'Kalahkan Boss Naga Es!' }
  },

  // ================= WORLD 4: GURUN MISTERIUS (31–40) =================
  {
    level: 31, worldId: 4, name: 'Bukit Pasir Hisap',
    segments: ['quicksand_pit', 'tiers', 'quicksand_pit', 'enemy_arena', 'spikes_chest'],
    enemies: ['enemy_desert_scorpion'], powerUp: 'super_jump', secretAt: 1,
    mission: { type: 'stomp', target: 2, desc: 'Kalahkan 2 Desert Scorpion' }
  },
  {
    level: 32, worldId: 4, name: 'Reruntuhan Batu Gelinding',
    segments: ['boulder_slope', 'quicksand_pit', 'boulder_slope', 'puzzle_gate', 'tiers'],
    enemies: ['enemy_desert_scorpion', 'enemy_flying_bat'], powerUp: 'shield', secretAt: 3,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Harta Kuil' }
  },
  {
    level: 33, worldId: 4, name: 'Jembatan Pasir Rapuh',
    segments: ['crumble_run', 'rope_canyon', 'quicksand_pit', 'crumble_run', 'wide_pit_spring', 'tiers'],
    enemies: ['enemy_desert_scorpion', 'enemy_rock_monster'], powerUp: 'speed', secretAt: 2,
    mission: { type: 'time', target: 85, desc: 'Selesaikan dalam 85 detik' }
  },
  {
    level: 34, worldId: 4, name: 'Lorong Tombak Kuno',
    segments: ['spear_corridor', 'tiers', 'spear_corridor', 'moving_h', 'spear_corridor', 'spikes_chest'],
    enemies: ['enemy_desert_scorpion'], powerUp: 'shield', secretAt: 1,
    mission: { type: 'no_damage', target: 1, desc: 'Lewati lorong tombak tanpa terluka' }
  },
  {
    level: 35, worldId: 4, name: 'Oasis Badai Pasir',
    segments: ['wind_river', 'quicksand_pit', 'wind_river', 'moving_v', 'enemy_arena', 'wide_pit_spring'],
    enemies: ['enemy_desert_scorpion', 'enemy_flying_bat'], powerUp: 'magnet', secretAt: 3,
    mission: { type: 'chest', target: 1, desc: 'Buka Peti Harta Oasis' }
  },
  {
    level: 36, worldId: 4, name: 'Kuil Blok Menghilang',
    segments: ['vanish_steps', 'spear_corridor', 'puzzle_gate', 'vanish_steps', 'quicksand_pit', 'tiers'],
    enemies: ['enemy_desert_scorpion', 'enemy_rock_monster'], powerUp: 'super_jump', secretAt: 2,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Rahasia Piramida' }
  },
  {
    level: 37, worldId: 4, name: 'Perangkap Lantai Berantai',
    segments: ['spear_corridor', 'crumble_run', 'flame_gauntlet', 'spear_corridor', 'moving_h', 'spikes_chest'],
    enemies: ['enemy_desert_scorpion'], powerUp: 'star_power', secretAt: 4,
    mission: { type: 'time', target: 90, desc: 'Selesaikan dalam 90 detik' }
  },
  {
    level: 38, worldId: 4, name: 'Lembah Kalajengking Emas',
    segments: ['enemy_arena', 'quicksand_pit', 'boulder_slope', 'enemy_arena', 'spear_corridor', 'wide_pit_spring'],
    enemies: ['enemy_desert_scorpion', 'enemy_rock_monster'], powerUp: 'magnet', secretAt: 1,
    mission: { type: 'stomp', target: 4, desc: 'Kalahkan minimal 4 monster gurun' }
  },
  {
    level: 39, worldId: 4, name: 'Tangga Agung Piramida',
    segments: ['vanish_steps', 'wind_river', 'spear_corridor', 'boulder_slope', 'puzzle_gate', 'crumble_run', 'moving_v'],
    enemies: ['enemy_desert_scorpion', 'enemy_rock_monster', 'enemy_flying_bat'], powerUp: 'extra_heart', secretAt: 4,
    mission: { type: 'no_damage', target: 1, desc: 'Selesaikan tanpa kehilangan nyawa' }
  },
  {
    level: 40, worldId: 4, name: 'Ruang Penjaga Piramida (BOSS)', isBoss: true,
    segments: ['spear_corridor', 'quicksand_pit', 'boss_arena'],
    enemies: ['enemy_desert_scorpion'], powerUp: 'shield',
    mission: { type: 'boss', target: 1, desc: 'Kalahkan Boss Penjaga Piramida!' }
  },

  // ================= WORLD 5: GUNUNG BERAPI (41–50) =================
  {
    level: 41, worldId: 5, name: 'Tepi Sungai Lava', hasLavaTide: true,
    segments: ['small_pit', 'enemy_arena', 'moving_h', 'tiers', 'fireball_chasm', 'spikes_chest'],
    enemies: ['enemy_fire_monster'], powerUp: 'shield', secretAt: 3,
    mission: { type: 'stomp', target: 2, desc: 'Kalahkan 2 Fire Monster' }
  },
  {
    level: 42, worldId: 5, name: 'Lembah Api Menyembur', hasLavaTide: true,
    segments: ['flame_gauntlet', 'tiers', 'flame_gauntlet', 'moving_h', 'flame_gauntlet', 'wide_pit_spring'],
    enemies: ['enemy_fire_monster', 'enemy_mini_dragon'], powerUp: 'super_jump', secretAt: 1,
    mission: { type: 'no_damage', target: 1, desc: 'Lewati semburan api tanpa terluka' }
  },
  {
    level: 43, worldId: 5, name: 'Lompatan Bola Api Magma', hasLavaTide: true,
    segments: ['fireball_chasm', 'crumble_run', 'fireball_chasm', 'puzzle_gate', 'fireball_chasm'],
    enemies: ['enemy_fire_monster', 'enemy_mini_dragon'], powerUp: 'magnet', secretAt: 3,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Harta Magma' }
  },
  {
    level: 44, worldId: 5, name: 'Gua Batu Panas Jatuh', hasLavaTide: true,
    segments: ['falling_ceiling', 'enemy_arena', 'falling_ceiling', 'fireball_chasm', 'falling_ceiling', 'tiers'],
    enemies: ['enemy_mini_dragon', 'enemy_rock_monster'], powerUp: 'shield', secretAt: 5,
    mission: { type: 'stomp', target: 3, desc: 'Kalahkan minimal 3 monster' }
  },
  {
    level: 45, worldId: 5, name: 'Platform Kilat di Atas Lava', hasLavaTide: true, fastPlatforms: true,
    segments: ['moving_h', 'fireball_chasm', 'moving_v', 'moving_h', 'flame_gauntlet', 'moving_h'],
    enemies: ['enemy_mini_dragon', 'enemy_fire_monster'], powerUp: 'star_power', secretAt: 2,
    mission: { type: 'time', target: 85, desc: 'Selesaikan dalam 85 detik' }
  },
  {
    level: 46, worldId: 5, name: 'Jembatan Runtuh Kawah', hasLavaTide: true,
    segments: ['rope_canyon', 'crumble_run', 'fireball_chasm', 'crumble_run', 'boulder_slope', 'wide_pit_spring'],
    enemies: ['enemy_fire_monster', 'enemy_mini_dragon'], powerUp: 'speed', secretAt: 1,
    mission: { type: 'chest', target: 1, desc: 'Buka Peti Harta Kawah' }
  },
  {
    level: 47, worldId: 5, name: 'Benteng Tombak & Api', hasLavaTide: true,
    segments: ['flame_gauntlet', 'spear_corridor', 'puzzle_gate', 'vanish_steps', 'flame_gauntlet', 'spikes_chest'],
    enemies: ['enemy_fire_monster', 'enemy_mini_dragon'], powerUp: 'super_jump', secretAt: 2,
    mission: { type: 'secret', target: 1, desc: 'Temukan Ruang Bonus Kastil' }
  },
  {
    level: 48, worldId: 5, name: 'Sarang Mini Dragon', hasLavaTide: true,
    segments: ['enemy_arena', 'fireball_chasm', 'enemy_arena', 'falling_ceiling', 'moving_h', 'enemy_arena'],
    enemies: ['enemy_mini_dragon', 'enemy_fire_monster'], powerUp: 'magnet', secretAt: 4,
    mission: { type: 'stomp', target: 4, desc: 'Kalahkan minimal 4 monster api' }
  },
  {
    level: 49, worldId: 5, name: 'Gerbang Kastil Naga Api', hasLavaTide: true, fastPlatforms: true,
    segments: ['flame_gauntlet', 'moving_h', 'crumble_run', 'spear_corridor', 'fireball_chasm', 'vanish_steps', 'wide_pit_spring'],
    enemies: ['enemy_mini_dragon', 'enemy_fire_monster', 'enemy_rock_monster'], powerUp: 'extra_heart', secretAt: 3,
    mission: { type: 'no_damage', target: 1, desc: 'Selesaikan ujian gerbang tanpa luka' }
  },
  {
    level: 50, worldId: 5, name: 'PUNCAK FINAL BOSS NAGA API', isBoss: true, hasLavaTide: false,
    segments: ['flame_gauntlet', 'fireball_chasm', 'boss_arena'],
    enemies: ['enemy_mini_dragon'], powerUp: 'shield',
    mission: { type: 'boss', target: 1, desc: 'Kalahkan FINAL BOSS NAGA API!' }
  }
];
