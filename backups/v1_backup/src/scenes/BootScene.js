import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    const { width, height } = this.scale;

    // Cheerful loading UI
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1e90ff, 0x1e90ff, 0x70e1f5, 0x70e1f5, 1);
    bg.fillRect(0, 0, width, height);

    const title = this.add.text(width / 2, height / 2 - 60, 'PETUALANGAN SI KIKO', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 8
    }).setOrigin(0.5);

    const sub = this.add.text(width / 2, height / 2 - 12, 'Memuat dunia petualangan...', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      stroke: '#163859',
      strokeThickness: 4
    }).setOrigin(0.5);

    const barBox = this.add.graphics();
    barBox.fillStyle(0x163859, 0.7);
    barBox.fillRoundedRect(width / 2 - 210, height / 2 + 24, 420, 30, 15);
    barBox.lineStyle(3, 0xffffff, 0.9);
    barBox.strokeRoundedRect(width / 2 - 210, height / 2 + 24, 420, 30, 15);

    const barFill = this.add.graphics();
    this.load.on('progress', (val) => {
      barFill.clear();
      barFill.fillStyle(0x5cd82a, 1);
      barFill.fillRoundedRect(width / 2 - 204, height / 2 + 30, Math.max(20, 408 * val), 18, 9);
    });

    this.load.on('complete', () => {
      title.destroy();
      sub.destroy();
      barBox.destroy();
      barFill.destroy();
    });

    // Characters & Accessories
    this.load.spritesheet('kiko', 'assets/characters/kiko_sheet.png', { frameWidth: 96, frameHeight: 96 });
    this.load.spritesheet('fox', 'assets/characters/fox_sheet.png', { frameWidth: 72, frameHeight: 72 });
    this.load.image('hat_explorer', 'assets/characters/hat_explorer.png');
    this.load.image('hat_crown', 'assets/characters/hat_crown.png');
    this.load.image('fox_bow', 'assets/characters/fox_bow.png');

    // Enemies
    const enemyKeys = [
      'slime_green',
      'goblin_forest',
      'bee_happy',
      'golem_rock',
      'bird_wind',
      'penguin_slide',
      'yeti_cute',
      'mummy_cute',
      'scarab_gold',
      'magma_imp',
      'bat_ember'
    ];
    enemyKeys.forEach((key) => {
      this.load.spritesheet(key, `assets/enemies/${key}.png`, { frameWidth: 72, frameHeight: 72 });
    });
    this.load.spritesheet('fireball_lava', 'assets/enemies/fireball_lava.png', { frameWidth: 48, frameHeight: 48 });

    // Tiles & Obstacles
    for (let w = 1; w <= 5; w++) {
      this.load.image(`tile_world${w}`, `assets/tiles/tile_world${w}.png`);
      this.load.image(`spikes_world${w}`, `assets/tiles/spikes_world${w}.png`);
      this.load.image(`hills_world${w}`, `assets/backgrounds/hills_world${w}.png`);
      this.load.image(`trees_world${w}`, `assets/backgrounds/trees_world${w}.png`);
      this.load.image(`island_${w}`, `assets/ui/island_${w}.png`);
    }
    this.load.image('platform_moving', 'assets/tiles/platform_moving.png');
    this.load.image('crate_wood', 'assets/tiles/crate_wood.png');
    this.load.spritesheet('mushroom_bounce', 'assets/tiles/mushroom_bounce.png', { frameWidth: 64, frameHeight: 64 });

    // Items
    this.load.spritesheet('coin_sheet', 'assets/items/coin_sheet.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('star_sheet', 'assets/items/star_sheet.png', { frameWidth: 56, frameHeight: 56 });
    this.load.image('heart_item', 'assets/items/heart_item.png');
    this.load.image('shield_bubble', 'assets/items/shield_bubble.png');
    this.load.spritesheet('chest_sheet', 'assets/items/chest_sheet.png', { frameWidth: 72, frameHeight: 64 });
    this.load.spritesheet('checkpoint_sheet', 'assets/items/checkpoint_sheet.png', { frameWidth: 72, frameHeight: 96 });
    this.load.spritesheet('exit_door', 'assets/items/exit_door.png', { frameWidth: 96, frameHeight: 120 });

    // Backgrounds & UI
    this.load.image('clouds_layer', 'assets/backgrounds/clouds_layer.png');
    this.load.image('bg_far_castle', 'assets/backgrounds/bg_far_castle.png');
    this.load.image('logo_kiko', 'assets/ui/logo_kiko.png');
    this.load.spritesheet('kiko_face', 'assets/ui/kiko_face.png', { frameWidth: 72, frameHeight: 72 });
    this.load.image('lock_icon', 'assets/ui/lock_icon.png');

    // Audio WAV files (also backed by rich Web Audio API synthesizer)
    ['jump', 'coin', 'star', 'hurt', 'chest', 'win'].forEach((sfx) => {
      this.load.audio(`sfx_${sfx}`, `assets/audio/${sfx}.wav`);
    });
  }

  create() {
    this.createParticleTextures();
    this.createGlobalAnimations();
    this.scene.start('MenuScene');
  }

  createParticleTextures() {
    // Soft glowing circle particle
    const gGlow = this.make.graphics({ x: 0, y: 0, add: false });
    gGlow.fillStyle(0xffffff, 0.25);
    gGlow.fillCircle(16, 16, 16);
    gGlow.fillStyle(0xffffff, 0.6);
    gGlow.fillCircle(16, 16, 10);
    gGlow.fillStyle(0xffffff, 1);
    gGlow.fillCircle(16, 16, 5);
    gGlow.generateTexture('particle_glow', 32, 32);
    gGlow.destroy();

    // Cartoon dust puff particle
    const gDust = this.make.graphics({ x: 0, y: 0, add: false });
    gDust.fillStyle(0xfff7e6, 0.9);
    gDust.fillCircle(10, 10, 9);
    gDust.generateTexture('particle_dust', 20, 20);
    gDust.destroy();

    // Confetti square particle
    const gConf = this.make.graphics({ x: 0, y: 0, add: false });
    gConf.fillStyle(0xffffff, 1);
    gConf.fillRoundedRect(0, 0, 12, 8, 2);
    gConf.generateTexture('particle_confetti', 12, 8);
    gConf.destroy();
  }

  createGlobalAnimations() {
    if (this.anims.exists('kiko-idle')) return;

    // All 8 required Kiko animations + special wave
    this.anims.create({
      key: 'kiko-idle',
      frames: this.anims.generateFrameNumbers('kiko', { start: 0, end: 3 }),
      frameRate: 5,
      repeat: -1
    });
    this.anims.create({
      key: 'kiko-walk',
      frames: this.anims.generateFrameNumbers('kiko', { start: 4, end: 7 }),
      frameRate: 9,
      repeat: -1
    });
    this.anims.create({
      key: 'kiko-run',
      frames: this.anims.generateFrameNumbers('kiko', { start: 8, end: 11 }),
      frameRate: 14,
      repeat: -1
    });
    this.anims.create({
      key: 'kiko-jump',
      frames: this.anims.generateFrameNumbers('kiko', { start: 12, end: 13 }),
      frameRate: 8,
      repeat: -1
    });
    this.anims.create({
      key: 'kiko-fall',
      frames: this.anims.generateFrameNumbers('kiko', { start: 14, end: 15 }),
      frameRate: 8,
      repeat: -1
    });
    this.anims.create({
      key: 'kiko-land',
      frames: this.anims.generateFrameNumbers('kiko', { start: 16, end: 17 }),
      frameRate: 14,
      repeat: 0
    });
    this.anims.create({
      key: 'kiko-win',
      frames: this.anims.generateFrameNumbers('kiko', { start: 18, end: 20 }),
      frameRate: 7,
      repeat: -1
    });
    this.anims.create({
      key: 'kiko-hurt',
      frames: this.anims.generateFrameNumbers('kiko', { start: 21, end: 22 }),
      frameRate: 10,
      repeat: -1
    });
    this.anims.create({
      key: 'kiko-wave',
      frames: this.anims.generateFrameNumbers('kiko', { frames: [0, 23, 19, 23] }),
      frameRate: 6,
      repeat: -1
    });

    // Companion Fox animations
    this.anims.create({
      key: 'fox-idle',
      frames: this.anims.generateFrameNumbers('fox', { start: 0, end: 2 }),
      frameRate: 5,
      repeat: -1
    });
    this.anims.create({
      key: 'fox-run',
      frames: this.anims.generateFrameNumbers('fox', { start: 3, end: 6 }),
      frameRate: 12,
      repeat: -1
    });
    this.anims.create({
      key: 'fox-jump',
      frames: this.anims.generateFrameNumbers('fox', { start: 7, end: 8 }),
      frameRate: 8,
      repeat: -1
    });
    this.anims.create({
      key: 'fox-win',
      frames: this.anims.generateFrameNumbers('fox', { start: 9, end: 10 }),
      frameRate: 7,
      repeat: -1
    });
    this.anims.create({
      key: 'fox-worried',
      frames: [{ key: 'fox', frame: 11 }],
      frameRate: 1
    });

    // Collectibles & Portals
    this.anims.create({
      key: 'coin-spin',
      frames: this.anims.generateFrameNumbers('coin_sheet', { start: 0, end: 3 }),
      frameRate: 9,
      repeat: -1
    });
    this.anims.create({
      key: 'portal-glow',
      frames: this.anims.generateFrameNumbers('exit_door', { start: 0, end: 1 }),
      frameRate: 4,
      repeat: -1
    });
    this.anims.create({
      key: 'fireball-burn',
      frames: this.anims.generateFrameNumbers('fireball_lava', { start: 0, end: 1 }),
      frameRate: 8,
      repeat: -1
    });

    // Enemy move & squish animations
    const enemyKeys = [
      'slime_green',
      'goblin_forest',
      'bee_happy',
      'golem_rock',
      'bird_wind',
      'penguin_slide',
      'yeti_cute',
      'mummy_cute',
      'scarab_gold',
      'magma_imp',
      'bat_ember'
    ];
    enemyKeys.forEach((key) => {
      this.anims.create({
        key: `${key}-move`,
        frames: this.anims.generateFrameNumbers(key, { start: 0, end: 1 }),
        frameRate: 6,
        repeat: -1
      });
      this.anims.create({
        key: `${key}-squish`,
        frames: [{ key, frame: 2 }],
        frameRate: 1
      });
    });
  }
}
