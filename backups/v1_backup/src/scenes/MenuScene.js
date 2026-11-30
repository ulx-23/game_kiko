import Phaser from 'phaser';
import { AudioManager } from '../systems/AudioManager.js';
import { SaveManager } from '../systems/SaveManager.js';
import { createCartoonButton, fadeToScene, createFloatingText } from '../systems/UIHelper.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this._isTransitioning = false;
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(300, 15, 25, 45);

    // Start menu music upon first user gesture or immediately if AudioContext is unlocked
    AudioManager.playMusic('menu');
    this.input.once('pointerdown', () => {
      AudioManager.init();
      AudioManager.playMusic('menu');
    });

    // 1. Fantasy Sky Gradient + Warm Sun Glow
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x28a8ff, 0x28a8ff, 0xc4f5ff, 0xfff5c0, 1);
    sky.fillRect(0, 0, width, height);

    const sunGlow = this.add.image(width * 0.82, 120, 'particle_glow').setScale(10).setAlpha(0.45).setTint(0xfff59d);
    this.tweens.add({ targets: sunGlow, scale: 11.5, alpha: 0.6, duration: 2400, yoyo: true, repeat: -1 });

    // 2. Parallax Fantasy Scenery
    this.clouds = this.add.tileSprite(width / 2, 145, width, 260, 'clouds_layer').setAlpha(0.92);
    this.castle = this.add.tileSprite(width / 2, height - 250, width, 420, 'bg_far_castle');
    this.hills = this.add.tileSprite(width / 2, height - 195, width, 360, 'hills_world1');
    this.trees = this.add.tileSprite(width / 2, height - 150, width, 320, 'trees_world1');

    // Ground platform tiles across bottom
    for (let x = 32; x < width + 64; x += 64) {
      this.add.image(x, height - 32, 'tile_world1');
    }

    // Floating magical fireflies/sparkles
    this.add.particles(0, 0, 'particle_glow', {
      x: { min: 40, max: width - 40 },
      y: { min: 140, max: height - 90 },
      scale: { start: 0.35, end: 0 },
      alpha: { start: 0.75, end: 0 },
      tint: [0xfff275, 0xa8ffdb, 0xffffff],
      speedY: { min: -28, max: -10 },
      speedX: { min: -12, max: 12 },
      lifespan: 3200,
      frequency: 180,
      blendMode: 'ADD'
    });

    // 3. Left Showcase Stage: Animated Kiko + Companion Fox Rubi!
    const stageX = Math.max(195, width * 0.22);
    const groundY = height - 64;

    // Decorative props on stage
    this.add.image(stageX - 115, groundY - 32, 'mushroom_bounce', 0);
    const chest = this.add.image(stageX + 125, groundY - 28, 'chest_sheet', 1);
    const floatingCoin = this.add.sprite(stageX + 125, groundY - 82, 'coin_sheet').play('coin-spin');
    this.tweens.add({ targets: floatingCoin, y: groundY - 96, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Companion Fox
    this.foxSprite = this.add.sprite(stageX - 58, groundY - 30, 'fox').setScale(1.25).play('fox-idle');
    if (SaveManager.data.shop.foxBowEquipped) {
      this.foxBow = this.add.image(stageX - 54, groundY - 62, 'fox_bow').setScale(1.05);
    }

    // Kiko Character (Interactive!)
    this.kikoSprite = this.add.sprite(stageX + 16, groundY - 40, 'kiko').setScale(1.38).play('kiko-wave');
    const equippedHat = SaveManager.data.shop.equippedHat;
    if (equippedHat) {
      this.kikoHat = this.add.image(stageX + 16, groundY - 106, equippedHat).setScale(1.28);
    }

    this.kikoSprite.setInteractive({ useHandCursor: true });
    this.kikoSprite.on('pointerdown', () => {
      AudioManager.playJump();
      createFloatingText(this, this.kikoSprite.x, this.kikoSprite.y - 70, 'Ayo Berpetualang!', '#fff275', 22);
      this.kikoSprite.play('kiko-win');
      this.foxSprite.play('fox-win');
      this.tweens.add({
        targets: [this.kikoSprite, this.kikoHat].filter(Boolean),
        y: '-=42',
        duration: 240,
        yoyo: true,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.kikoSprite.play('kiko-wave');
          this.foxSprite.play('fox-idle');
        }
      });
    });

    // Speech welcome bubble above Kiko
    const bubble = this.add.container(stageX + 12, groundY - 155);
    const bBg = this.add.graphics();
    bBg.fillStyle(0xffffff, 0.94);
    bBg.fillRoundedRect(-105, -22, 210, 40, 16);
    bBg.lineStyle(3, 0x1fb5ad, 1);
    bBg.strokeRoundedRect(-105, -22, 210, 40, 16);
    const bTxt = this.add.text(0, -2, 'Halo! Aku Kiko & Rubi!', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#1b4f72'
    }).setOrigin(0.5);
    bubble.add([bBg, bTxt]);
    this.tweens.add({ targets: bubble, y: bubble.y - 6, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // 4. Logo PETUALANGAN SI KIKO
    const logoY = 128;
    const logoGlow = this.add.image(width / 2, logoY, 'particle_glow').setScale(12, 5).setAlpha(0.35).setTint(0xffe066);
    const logo = this.add.image(width / 2, logoY, 'logo_kiko').setScale(0.86);
    this.tweens.add({
      targets: [logo, logoGlow],
      y: logoY - 7,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 5. Top Bar: Player Progress Pill & Quick Mute Button
    this.createTopBar(width);

    // 6. Main Menu Buttons (2x2 or vertical stack matching reference!)
    const menuCenterX = width > 900 ? width * 0.62 : width * 0.5;
    const startY = 295;
    const gapX = 148;
    const gapY = 86;

    // Calculate target level for MULAI (latest unlocked level)
    const nextIdx = SaveManager.data.unlockedIndex || 0;
    const startWorld = Math.floor(nextIdx / 3) + 1;
    const startLvl = (nextIdx % 3) + 1;

    createCartoonButton(this, {
      x: menuCenterX - gapX,
      y: startY,
      width: 268,
      height: 70,
      label: '▶  MULAI',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 28,
      onClick: () => fadeToScene(this, 'GameScene', { worldId: startWorld, levelNum: startLvl })
    });

    createCartoonButton(this, {
      x: menuCenterX + gapX,
      y: startY,
      width: 268,
      height: 70,
      label: '🗺️  PILIH LEVEL',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x7a3703,
      fontSize: 25,
      onClick: () => fadeToScene(this, 'LevelSelectScene', { worldId: startWorld })
    });

    createCartoonButton(this, {
      x: menuCenterX - gapX,
      y: startY + gapY,
      width: 268,
      height: 70,
      label: '🛍️  TOKO',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x7a3703,
      fontSize: 26,
      onClick: () => fadeToScene(this, 'ShopScene')
    });

    createCartoonButton(this, {
      x: menuCenterX + gapX,
      y: startY + gapY,
      width: 268,
      height: 70,
      label: '⚙️  PENGATURAN',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x7a3703,
      fontSize: 24,
      onClick: () => fadeToScene(this, 'SettingsScene', { returnScene: 'MenuScene' })
    });

    // Helpful controls footer badge
    const footer = this.add.container(menuCenterX, startY + gapY * 2 + 12);
    const fBg = this.add.graphics();
    fBg.fillStyle(0x13293d, 0.62);
    fBg.fillRoundedRect(-275, -22, 550, 44, 22);
    const fTxt = this.add.text(0, 0, '⌨️ Panah Kiri/Kanan: Jalan  •  Spasi: Lompat  •  📱 Layar Sentuh Aktif', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '16px',
      color: '#fff9db'
    }).setOrigin(0.5);
    footer.add([fBg, fTxt]);

    chest.setInteractive({ useHandCursor: true });
    chest.on('pointerdown', () => {
      AudioManager.playCoin();
      createFloatingText(this, chest.x, chest.y - 40, 'Kumpulkan Koin & Bintang!', '#ffe047', 19);
    });
  }

  createTopBar(width) {
    // Stats pill on top-left
    const panel = this.add.graphics();
    panel.fillStyle(0x1b3b5a, 0.78);
    panel.fillRoundedRect(20, 18, 285, 50, 25);
    panel.lineStyle(3, 0xffffff, 0.8);
    panel.strokeRoundedRect(20, 18, 285, 50, 25);

    this.add.sprite(50, 43, 'coin_sheet').setScale(0.75).play('coin-spin');
    this.add.text(74, 43, `${SaveManager.getCoins()}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#2c1604',
      strokeThickness: 4
    }).setOrigin(0, 0.5);

    this.add.image(168, 43, 'star_sheet', 0).setScale(0.68);
    this.add.text(194, 43, `${SaveManager.getTotalStars()} / 45`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#2c1604',
      strokeThickness: 4
    }).setOrigin(0, 0.5);

    // Quick Mute button on top-right
    const muteBtn = createCartoonButton(this, {
      x: width - 64,
      y: 43,
      width: 84,
      height: 50,
      radius: 24,
      label: AudioManager.muted ? '🔇' : '🔊',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 24,
      onClick: () => {
        const nowMuted = AudioManager.toggleMute();
        muteBtn.setLabel(nowMuted ? '🔇' : '🔊');
      }
    });
  }

  update() {
    this.clouds.tilePositionX += 0.28;
    this.hills.tilePositionX += 0.08;
    this.trees.tilePositionX += 0.16;
  }
}
