export const GAME_TITLE = 'PETUALANGAN SI KIKO — ADVENTURE WORLD';

export const WORLDS = [
  {
    id: 1,
    name: 'Hutan Ceria',
    subtitle: 'Level 1–10 • Bukit, Sungai & Kastil Kecil',
    levelRange: [1, 10],
    bossName: 'Raja Slime',
    bossSprite: 'boss_1',
    skyTop: 0x2eb6ff,
    skyBottom: 0xbaf5ff,
    badgeColor: 0x4cd137,
    buttonStroke: 0x1e5c0a,
    tileKey: 'tile_world1',
    spikeKey: 'spikes_world1',
    hillsKey: 'hills_world1',
    treesKey: 'trees_world1',
    musicKey: 'world1',
    weather: 'forest', // Falling leaves + animated butterflies!
    icePhysics: false,
    description: 'Jelajahi hutan hijau, air terjun, jembatan kayu, dan kalahkan Raja Slime!'
  },
  {
    id: 2,
    name: 'Pegunungan Ajaib',
    subtitle: 'Level 11–20 • Tebing, Gua & Jembatan Gantung',
    levelRange: [11, 20],
    bossName: 'Monster Batu Raksasa',
    bossSprite: 'boss_2',
    skyTop: 0x574b90,
    skyBottom: 0xf8a5c2,
    badgeColor: 0x8c7ae6,
    buttonStroke: 0x2f2463,
    tileKey: 'tile_world2',
    spikeKey: 'spikes_world2',
    hillsKey: 'hills_world2',
    treesKey: 'trees_world2',
    musicKey: 'world2',
    weather: 'sparkle',
    icePhysics: false,
    description: 'Taklukkan batu berguling, hembusan angin gunung, dan Monster Batu Raksasa!'
  },
  {
    id: 3,
    name: 'Negeri Es',
    subtitle: 'Level 21–30 • Danau Beku, Gua Kristal & Istana Es',
    levelRange: [21, 30],
    bossName: 'Naga Es',
    bossSprite: 'boss_3',
    skyTop: 0x0abde3,
    skyBottom: 0xdff9fb,
    badgeColor: 0x00a8ff,
    buttonStroke: 0x0c4266,
    tileKey: 'tile_world3',
    spikeKey: 'spikes_world3',
    hillsKey: 'hills_world3',
    treesKey: 'trees_world3',
    musicKey: 'world3',
    weather: 'snow',
    icePhysics: true,
    description: 'Meluncur di es licin, hindari bola salju & es jatuh, lalu hadapi Naga Es!'
  },
  {
    id: 4,
    name: 'Gurun Misterius',
    subtitle: 'Level 31–40 • Piramida, Oasis & Kuil Kuno',
    levelRange: [31, 40],
    bossName: 'Penjaga Piramida',
    bossSprite: 'boss_4',
    skyTop: 0xf0932b,
    skyBottom: 0xffeaa7,
    badgeColor: 0xe58e26,
    buttonStroke: 0x593206,
    tileKey: 'tile_world4',
    spikeKey: 'spikes_world4',
    hillsKey: 'hills_world4',
    treesKey: 'trees_world4',
    musicKey: 'world4',
    weather: 'sandstorm',
    icePhysics: false,
    description: 'Lewati pasir hisap, tombak jebakan kuil, badai pasir, dan Penjaga Piramida!'
  },
  {
    id: 5,
    name: 'Gunung Berapi',
    subtitle: 'Level 41–50 • Sungai Lava & Kastil Naga Api',
    levelRange: [41, 50],
    bossName: 'Final Boss Naga Api',
    bossSprite: 'boss_5',
    skyTop: 0x781226,
    skyBottom: 0xff9f43,
    badgeColor: 0xff5252,
    buttonStroke: 0x5c0e0e,
    tileKey: 'tile_world5',
    spikeKey: 'spikes_world5',
    hillsKey: 'hills_world5',
    treesKey: 'trees_world5',
    musicKey: 'world5',
    weather: 'ember',
    icePhysics: false,
    description: 'Tantangan puncak! Lompati semburan api & sungai magma menuju Naga Api!'
  }
];

export const SHOP_ITEMS = [
  {
    id: 'hat_explorer',
    name: 'Topi Petualang',
    desc: 'Topi koboi petualang pemberani untuk Kiko!',
    price: 25,
    type: 'hat',
    iconKey: 'hat_explorer'
  },
  {
    id: 'hat_dino',
    name: 'Hoodie Dino Ceria',
    desc: 'Kostum topi dinosaurus hijau super lucu!',
    price: 45,
    type: 'hat',
    iconKey: 'hat_dino'
  },
  {
    id: 'hat_wizard',
    name: 'Topi Penyihir Bintang',
    desc: 'Topi ajaib biru bertabur bintang emas!',
    price: 65,
    type: 'hat',
    iconKey: 'hat_wizard'
  },
  {
    id: 'hat_crown',
    name: 'Mahkota Raja Juara',
    desc: 'Mahkota emas berkilau sang penakluk 50 level!',
    price: 110,
    type: 'hat',
    iconKey: 'hat_crown'
  },
  {
    id: 'fox_bow',
    name: 'Pita Merah Rubi',
    desc: 'Pita cantik untuk rubah kecil sahabat setiamu!',
    price: 30,
    type: 'fox_accessory',
    iconKey: 'fox_bow'
  },
  {
    id: 'extra_heart_1',
    name: 'Hati Awal +1',
    desc: 'Menambah nyawa awal Kiko secara permanen (+1 Hati)!',
    price: 50,
    type: 'upgrade',
    iconKey: 'heart_item'
  },
  {
    id: 'coin_magnet',
    name: 'Kalung Magnet Koin',
    desc: 'Menarik koin terdekat secara otomatis sepanjang level!',
    price: 75,
    type: 'ability',
    iconKey: 'powerup_magnet'
  },
  {
    id: 'start_shield',
    name: 'Perisai Awal Level',
    desc: 'Mulai setiap level dengan Magic Shield pelindung!',
    price: 85,
    type: 'ability',
    iconKey: 'powerup_shield'
  }
];

export const POWERUP_TYPES = {
  shield: {
    id: 'shield',
    name: 'Magic Shield',
    iconKey: 'powerup_shield',
    durationMs: 0, // Lasts until 1 hit
    color: '#48dbfb'
  },
  super_jump: {
    id: 'super_jump',
    name: 'Super Jump',
    iconKey: 'powerup_super_jump',
    durationMs: 10000,
    color: '#2ed573'
  },
  magnet: {
    id: 'magnet',
    name: 'Magnet Coin',
    iconKey: 'powerup_magnet',
    durationMs: 12000,
    color: '#ff6b81'
  },
  speed: {
    id: 'speed',
    name: 'Speed Boost',
    iconKey: 'powerup_speed',
    durationMs: 9000,
    color: '#ffe047'
  },
  extra_heart: {
    id: 'extra_heart',
    name: 'Extra Heart',
    iconKey: 'powerup_extra_heart',
    durationMs: 0,
    color: '#ff4757'
  },
  star_power: {
    id: 'star_power',
    name: 'Star Power',
    iconKey: 'powerup_star_power',
    durationMs: 8500,
    color: '#e056fd'
  }
};

export const ACHIEVEMENTS = [
  { id: 'first_win', title: 'Langkah Pertama', desc: 'Selesaikan Level 1 di Hutan Ceria', rewardCoins: 25 },
  { id: 'coins_150', title: 'Penabung Cilik', desc: 'Kumpulkan kumulatif 150 Koin', rewardCoins: 40 },
  { id: 'boss_1', title: 'Pahlawan Hutan', desc: 'Kalahkan Boss Raja Slime (Level 10)', rewardCoins: 60 },
  { id: 'secret_3', title: 'Detektif Rahasia', desc: 'Temukan 3 Ruang Bonus Rahasia', rewardCoins: 50 },
  { id: 'stars_30', title: 'Pemburu Bintang', desc: 'Kumpulkan total 30 Bintang', rewardCoins: 75 },
  { id: 'boss_3', title: 'Keren Tanpa Beku', desc: 'Kalahkan Boss Naga Es (Level 30)', rewardCoins: 100 },
  { id: 'fashion_3', title: 'Kolektor Gaya', desc: 'Miliki 3 Kostum atau Item di Toko', rewardCoins: 55 },
  { id: 'boss_5', title: 'Juara Adventure World', desc: 'Kalahkan Final Boss Naga Api (Level 50)!', rewardCoins: 250 }
];

export const DAILY_REWARDS = [25, 35, 50, 65, 80, 100, 150];

export const ENEMY_CATALOG = [
  { key: 'enemy_green_slime', name: 'Green Slime', world: 'Hutan Ceria', role: 'Patroli santai & lompat ringan' },
  { key: 'enemy_purple_slime', name: 'Purple Slime', world: 'Hutan & Gunung', role: 'Lompat lincah saat Kiko mendekat' },
  { key: 'enemy_walking_mushroom', name: 'Walking Mushroom', world: 'Hutan Ceria', role: 'Jamur penjaga jembatan kayu' },
  { key: 'enemy_flying_bat', name: 'Flying Bat', world: 'Pegunungan Ajaib', role: 'Terbang bergelombang di tebing' },
  { key: 'enemy_rock_monster', name: 'Rock Monster', world: 'Pegunungan Ajaib', role: 'Kuat! Butuh 2x lompatan di atasnya' },
  { key: 'enemy_snow_monster', name: 'Snow Monster', world: 'Negeri Es', role: 'Melempar bola salju kecil' },
  { key: 'enemy_ice_bat', name: 'Ice Bat', world: 'Negeri Es', role: 'Kelelawar cepat penghuni gua kristal' },
  { key: 'enemy_desert_scorpion', name: 'Desert Scorpion', world: 'Gurun Misterius', role: 'Menyerbu cepat jarak dekat' },
  { key: 'enemy_fire_monster', name: 'Fire Monster', world: 'Gunung Berapi', role: 'Melompat berapi di tepi lava' },
  { key: 'enemy_mini_dragon', name: 'Mini Dragon', world: 'Gunung Berapi', role: 'Menyemburkan bola api mini' }
];
