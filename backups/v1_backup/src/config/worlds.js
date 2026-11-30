export const WORLDS = [
  {
    id: 1,
    name: 'Hutan Ceria',
    subtitle: 'Pepohonan Rimbun & Jamur Pantul',
    skyTop: 0x38b6ff,
    skyBottom: 0xb8f2ff,
    badgeColor: 0x4cd137,
    buttonStroke: 0x1e5c0a,
    tileKey: 'tile_world1',
    spikeKey: 'spikes_world1',
    hillsKey: 'hills_world1',
    treesKey: 'trees_world1',
    musicKey: 'world1',
    weather: 'leaf',
    icePhysics: false,
    groundEnemies: ['slime_green', 'goblin_forest'],
    flyingEnemy: 'bee_happy',
    description: 'Jelajahi hutan hijau penuh bunga, jamur merah pelontar, dan slime lucu!'
  },
  {
    id: 2,
    name: 'Pegunungan Ajaib',
    subtitle: 'Lembah Kristal & Puncak Awan',
    skyTop: 0x5f4bb6,
    skyBottom: 0xf7b2ff,
    badgeColor: 0x8c7ae6,
    buttonStroke: 0x2f2463,
    tileKey: 'tile_world2',
    spikeKey: 'spikes_world2',
    hillsKey: 'hills_world2',
    treesKey: 'trees_world2',
    musicKey: 'world2',
    weather: 'sparkle',
    icePhysics: false,
    groundEnemies: ['golem_rock'],
    flyingEnemy: 'bird_wind',
    description: 'Mendaki tebing kristal bercahaya dan lompati jembatan awan ajaib!'
  },
  {
    id: 3,
    name: 'Negeri Es',
    subtitle: 'Danau Beku & Istana Salju',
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
    groundEnemies: ['penguin_slide', 'yeti_cute'],
    flyingEnemy: 'bird_wind',
    description: 'Hati-hati lantai es yang licin! Hindari penguin peluncur dan yeti salju.'
  },
  {
    id: 4,
    name: 'Gurun Misterius',
    subtitle: 'Bukit Pasir Emas & Piramida Kuno',
    skyTop: 0xf0932b,
    skyBottom: 0xffeaa7,
    badgeColor: 0xe58e26,
    buttonStroke: 0x593206,
    tileKey: 'tile_world4',
    spikeKey: 'spikes_world4',
    hillsKey: 'hills_world4',
    treesKey: 'trees_world4',
    musicKey: 'world4',
    weather: 'sand',
    icePhysics: false,
    groundEnemies: ['mummy_cute'],
    flyingEnemy: 'scarab_gold',
    description: 'Temukan peti harta karun kuno di antara piramida emas dan kumbang scarab!'
  },
  {
    id: 5,
    name: 'Gunung Berapi',
    subtitle: 'Jembatan Magma & Puncak Bara',
    skyTop: 0x83142c,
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
    hasLavaFireballs: true,
    groundEnemies: ['magma_imp'],
    flyingEnemy: 'bat_ember',
    description: 'Ujian terakhir Kiko! Lompati bola api magma dan raih mahkota petualang!'
  }
];

export const SHOP_ITEMS = [
  {
    id: 'hat_explorer',
    name: 'Topi Petualang',
    desc: 'Topi koboi petualang keren yang dipakai Kiko!',
    price: 20,
    type: 'hat',
    iconKey: 'hat_explorer'
  },
  {
    id: 'hat_crown',
    name: 'Mahkota Emas',
    desc: 'Mahkota berkilau untuk sang juara Kiko!',
    price: 55,
    type: 'hat',
    iconKey: 'hat_crown'
  },
  {
    id: 'fox_bow',
    name: 'Pita Rubi',
    desc: 'Pita merah manis untuk rubah kecil sahabatmu!',
    price: 25,
    type: 'fox_accessory',
    iconKey: 'fox_bow'
  },
  {
    id: 'extra_heart_1',
    name: 'Hati Ekstra +1',
    desc: 'Menambah nyawa maksimal Kiko menjadi 4 hati!',
    price: 35,
    type: 'upgrade',
    iconKey: 'heart_item'
  },
  {
    id: 'coin_magnet',
    name: 'Magnet Koin',
    desc: 'Menarik koin di dekat Kiko secara otomatis!',
    price: 45,
    type: 'ability',
    iconKey: 'coin_sheet'
  },
  {
    id: 'start_shield',
    name: 'Perisai Ajaib',
    desc: 'Mulai setiap level dengan gelembung pelindung!',
    price: 60,
    type: 'ability',
    iconKey: 'shield_bubble'
  }
];
