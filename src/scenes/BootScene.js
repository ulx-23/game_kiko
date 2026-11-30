import Phaser from 'phaser';
import { ENEMY_CATALOG } from '../config/worlds.js';
import { bindSceneResize } from '../systems/UIHelper.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    let progressVal = 0;

    const bg = this.add.graphics();
    const title = this.add.text(0, 0, 'PETUALANGAN SI KIKO', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 8,
      align: 'center'
    }).setOrigin(0.5);

    const sub = this.add.text(0, 0, 'Memuat Adventure World (50 Level)...', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      stroke: '#163859',
      strokeThickness: 4,
      align: 'center'
    }).setOrigin(0.5);

    const barBox = this.add.graphics();
    const barFill = this.add.graphics();

    const drawBootUI = (w, h) => {
      const barW = Math.min(440, w - 64);
      const titleSize = Math.min(44, Math.max(26, Math.round(w * 0.055)));
      const subSize = Math.min(20, Math.max(14, Math.round(w * 0.028)));

      bg.clear();
      bg.fillGradientStyle(0x1a8cff, 0x1a8cff, 0x6dd5fa, 0x6dd5fa, 1);
      bg.fillRect(0, 0, w, h);

      title.setFontSize(titleSize);
      title.setWordWrapWidth(w - 40);
      title.setPosition(w / 2, h / 2 - 64);

      sub.setFontSize(subSize);
      sub.setWordWrapWidth(w - 40);
      sub.setPosition(w / 2, h / 2 - 14);

      barBox.clear();
      barBox.fillStyle(0x163859, 0.72);
      barBox.fillRoundedRect(w / 2 - barW / 2, h / 2 + 24, barW, 30, 15);
      barBox.lineStyle(3, 0xffffff, 0.9);
      barBox.strokeRoundedRect(w / 2 - barW / 2, h / 2 + 24, barW, 30, 15);

      barFill.clear();
      barFill.fillStyle(0x5cd82a, 1);
      barFill.fillRoundedRect(
        w / 2 - (barW - 12) / 2,
        h / 2 + 30,
        Math.max(20, (barW - 12) * progressVal),
        18,
        9
      );
    };

    drawBootUI(this.scale.width, this.scale.height);
    bindSceneResize(this, drawBootUI);

    this.load.on('progress', (val) => {
      progressVal = val;
      const w = this.scale.width;
      const h = this.scale.height;
      const barW = Math.min(440, w - 64);
      barFill.clear();
      barFill.fillStyle(0x5cd82a, 1);
      barFill.fillRoundedRect(
        w / 2 - (barW - 12) / 2,
        h / 2 + 30,
        Math.max(20, (barW - 12) * val),
        18,
        9
      );
    });

    this.load.on('complete', () => {
      title.destroy();
      sub.destroy();
      barBox.destroy();
      barFill.destroy();
    });

    // Characters & Costumes
    this.load.spritesheet('kiko', 'assets/characters/kiko_sheet.png', { frameWidth: 96, frameHeight: 96 });
    this.load.spritesheet('fox', 'assets/characters/fox_sheet.png', { frameWidth: 72, frameHeight: 72 });
    this.load.image('hat_explorer', 'assets/characters/hat_explorer.png');
    this.load.image('hat_crown', 'assets/characters/hat_crown.png');
    this.load.image('hat_wizard', 'assets/characters/hat_wizard.png');
    this.load.image('hat_dino', 'assets/characters/hat_dino.png');
    this.load.image('fox_bow', 'assets/characters/fox_bow.png');

    // All 10 Upgraded 6-frame Enemies + 5 World Bosses
    ENEMY_CATALOG.forEach((en) => {
      this.load.spritesheet(en.key, `assets/enemies/${en.key}.png`, { frameWidth: 80, frameHeight: 80 });
    });
    for (let b = 1; b <= 5; b++) {
      this.load.spritesheet(`boss_${b}`, `assets/enemies/boss_${b}.png`, { frameWidth: 160, frameHeight: 160 });
    }
    this.load.spritesheet('fireball_lava', 'assets/enemies/fireball_lava.png', { frameWidth: 48, frameHeight: 48 });

    // World Tiles, Backgrounds & Islands
    for (let w = 1; w <= 5; w++) {
      this.load.image(`tile_world${w}`, `assets/tiles/tile_world${w}.png`);
      this.load.image(`spikes_world${w}`, `assets/tiles/spikes_world${w}.png`);
      this.load.image(`hills_world${w}`, `assets/backgrounds/hills_world${w}.png`);
      this.load.image(`trees_world${w}`, `assets/backgrounds/trees_world${w}.png`);
      this.load.image(`island_${w}`, `assets/ui/island_${w}.png`);
    }

    // 15+ Obstacles & Puzzle Assets
    this.load.image('platform_moving', 'assets/tiles/platform_moving.png');
    this.load.image('crate_wood', 'assets/tiles/crate_wood.png');
    this.load.spritesheet('mushroom_bounce', 'assets/tiles/mushroom_bounce.png', { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('tile_crumble', 'assets/tiles/tile_crumble.png', { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('tile_vanish', 'assets/tiles/tile_vanish.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('boulder_roll', 'assets/tiles/boulder_roll.png');
    this.load.image('snowball_roll', 'assets/tiles/snowball_roll.png');
    this.load.image('flame_jet_base', 'assets/tiles/flame_jet_base.png');
    this.load.spritesheet('flame_pillar', 'assets/tiles/flame_pillar.png', { frameWidth: 48, frameHeight: 112 });
    this.load.image('water_current', 'assets/tiles/water_current.png');
    this.load.image('quicksand_tile', 'assets/tiles/quicksand_tile.png');
    this.load.image('ice_slippery', 'assets/tiles/ice_slippery.png');
    this.load.spritesheet('ice_breakable', 'assets/tiles/ice_breakable.png', { frameWidth: 64, frameHeight: 64 });
    this.load.image('rope_bridge', 'assets/tiles/rope_bridge.png');
    this.load.spritesheet('spear_trap', 'assets/tiles/spear_trap.png', { frameWidth: 48, frameHeight: 80 });
    this.load.spritesheet('spring_pad', 'assets/tiles/spring_pad.png', { frameWidth: 64, frameHeight: 48 });
    this.load.spritesheet('falling_hazard', 'assets/tiles/falling_hazard.png', { frameWidth: 48, frameHeight: 64 });
    this.load.image('danger_sign', 'assets/tiles/danger_sign.png');
    this.load.spritesheet('puzzle_switch', 'assets/tiles/puzzle_switch.png', { frameWidth: 56, frameHeight: 48 });
    this.load.image('puzzle_gate', 'assets/tiles/puzzle_gate.png');

    // Collectibles, 6 Power-Ups & Ambient Nature
    this.load.spritesheet('coin_sheet', 'assets/items/coin_sheet.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('star_sheet', 'assets/items/star_sheet.png', { frameWidth: 56, frameHeight: 56 });
    this.load.image('heart_item', 'assets/items/heart_item.png');
    this.load.image('shield_bubble', 'assets/items/shield_bubble.png');
    this.load.spritesheet('chest_sheet', 'assets/items/chest_sheet.png', { frameWidth: 72, frameHeight: 64 });
    this.load.spritesheet('checkpoint_sheet', 'assets/items/checkpoint_sheet.png', { frameWidth: 72, frameHeight: 96 });
    this.load.spritesheet('exit_door', 'assets/items/exit_door.png', { frameWidth: 96, frameHeight: 120 });
    this.load.image('powerup_shield', 'assets/items/powerup_shield.png');
    this.load.image('powerup_super_jump', 'assets/items/powerup_super_jump.png');
    this.load.image('powerup_magnet', 'assets/items/powerup_magnet.png');
    this.load.image('powerup_speed', 'assets/items/powerup_speed.png');
    this.load.image('powerup_extra_heart', 'assets/items/powerup_extra_heart.png');
    this.load.image('powerup_star_power', 'assets/items/powerup_star_power.png');
    this.load.spritesheet('butterfly_sheet', 'assets/items/butterfly_sheet.png', { frameWidth: 36, frameHeight: 36 });
    this.load.image('leaf_particle', 'assets/items/leaf_particle.png');

    // UI & Backgrounds
    this.load.image('clouds_layer', 'assets/backgrounds/clouds_layer.png');
    this.load.image('bg_far_castle', 'assets/backgrounds/bg_far_castle.png');
    this.load.image('logo_kiko', 'assets/ui/logo_kiko.png');
    this.load.image('logo_adventure', 'assets/ui/logo_adventure.png');
    this.load.spritesheet('kiko_face', 'assets/ui/kiko_face.png', { frameWidth: 72, frameHeight: 72 });
    this.load.image('lock_icon', 'assets/ui/lock_icon.png');

    ['jump', 'coin', 'star', 'hurt', 'chest', 'win'].forEach((sfx) => {
      this.load.audio(`sfx_${sfx}`, `assets/audio/${sfx}.wav`);
    });
  }

  create() {
    this.createParticleTextures();
    this.createGlobalAnimations();

    const params = new URLSearchParams(window.location.search);
    const directLevel = Number(params.get('level'));
    if (directLevel >= 1 && directLevel <= 50) {
      this.scene.start('GameScene', { levelNumber: directLevel });
    } else {
      this.scene.start('MenuScene');
    }
  }

  createParticleTextures() {
    const gGlow = this.make.graphics({ x: 0, y: 0, add: false });
    gGlow.fillStyle(0xffffff, 0.25);
    gGlow.fillCircle(16, 16, 16);
    gGlow.fillStyle(0xffffff, 0.6);
    gGlow.fillCircle(16, 16, 10);
    gGlow.fillStyle(0xffffff, 1);
    gGlow.fillCircle(16, 16, 5);
    gGlow.generateTexture('particle_glow', 32, 32);
    gGlow.destroy();

    const gDust = this.make.graphics({ x: 0, y: 0, add: false });
    gDust.fillStyle(0xfff7e6, 0.9);
    gDust.fillCircle(10, 10, 9);
    gDust.generateTexture('particle_dust', 20, 20);
    gDust.destroy();

    const gConf = this.make.graphics({ x: 0, y: 0, add: false });
    gConf.fillStyle(0xffffff, 1);
    gConf.fillRoundedRect(0, 0, 12, 8, 2);
    gConf.generateTexture('particle_confetti', 12, 8);
    gConf.destroy();
  }

  createGlobalAnimations() {
    if (this.anims.exists('kiko-idle')) return;

    // 9 Kiko Animations (including Double Jump!)
    this.anims.create({ key: 'kiko-idle', frames: this.anims.generateFrameNumbers('kiko', { start: 0, end: 3 }), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'kiko-walk', frames: this.anims.generateFrameNumbers('kiko', { start: 4, end: 7 }), frameRate: 9, repeat: -1 });
    this.anims.create({ key: 'kiko-run', frames: this.anims.generateFrameNumbers('kiko', { start: 8, end: 11 }), frameRate: 14, repeat: -1 });
    this.anims.create({ key: 'kiko-jump', frames: this.anims.generateFrameNumbers('kiko', { start: 12, end: 13 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'kiko-double-jump', frames: this.anims.generateFrameNumbers('kiko', { start: 24, end: 27 }), frameRate: 14, repeat: 0 });
    this.anims.create({ key: 'kiko-fall', frames: this.anims.generateFrameNumbers('kiko', { start: 14, end: 15 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'kiko-land', frames: this.anims.generateFrameNumbers('kiko', { start: 16, end: 17 }), frameRate: 14, repeat: 0 });
    this.anims.create({ key: 'kiko-win', frames: this.anims.generateFrameNumbers('kiko', { start: 18, end: 20 }), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'kiko-hurt', frames: this.anims.generateFrameNumbers('kiko', { start: 21, end: 22 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'kiko-wave', frames: this.anims.generateFrameNumbers('kiko', { frames: [0, 23, 19, 23] }), frameRate: 6, repeat: -1 });

    // Fox Companion Animations (including Coin Alert!)
    this.anims.create({ key: 'fox-idle', frames: this.anims.generateFrameNumbers('fox', { start: 0, end: 2 }), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'fox-run', frames: this.anims.generateFrameNumbers('fox', { start: 3, end: 6 }), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'fox-jump', frames: this.anims.generateFrameNumbers('fox', { start: 7, end: 8 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'fox-win', frames: this.anims.generateFrameNumbers('fox', { start: 9, end: 10 }), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'fox-worried', frames: [{ key: 'fox', frame: 11 }], frameRate: 1 });
    this.anims.create({ key: 'fox-coin-react', frames: this.anims.generateFrameNumbers('fox', { start: 12, end: 15 }), frameRate: 7, repeat: -1 });

    // Props & Nature
    this.anims.create({ key: 'coin-spin', frames: this.anims.generateFrameNumbers('coin_sheet', { start: 0, end: 3 }), frameRate: 9, repeat: -1 });
    this.anims.create({ key: 'portal-glow', frames: this.anims.generateFrameNumbers('exit_door', { start: 0, end: 1 }), frameRate: 4, repeat: -1 });
    this.anims.create({ key: 'fireball-burn', frames: this.anims.generateFrameNumbers('fireball_lava', { start: 0, end: 1 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'butterfly-flap', frames: this.anims.generateFrameNumbers('butterfly_sheet', { start: 0, end: 1 }), frameRate: 9, repeat: -1 });

    // All 10 Enemies: 5 distinct animations each (idle, walk, attack, hit, defeat)
    ENEMY_CATALOG.forEach(({ key }) => {
      this.anims.create({ key: `${key}-idle`, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 1 }), frameRate: 4, repeat: -1 });
      this.anims.create({ key: `${key}-walk`, frames: this.anims.generateFrameNumbers(key, { start: 1, end: 2 }), frameRate: 7, repeat: -1 });
      this.anims.create({ key: `${key}-attack`, frames: [{ key, frame: 3 }], frameRate: 8 });
      this.anims.create({ key: `${key}-hit`, frames: [{ key, frame: 4 }], frameRate: 8 });
      this.anims.create({ key: `${key}-defeat`, frames: [{ key, frame: 5 }], frameRate: 8 });
    });
  }
}
