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

    AudioManager.playMusic('menu');
    this.input.once('pointerdown', () => {
      AudioManager.init();
      AudioManager.playMusic('menu');
    });

    // 1. Moving Forest Sky + Parallax Castle & Hills
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x28a8ff, 0x28a8ff, 0xc4f5ff, 0xfff5c0, 1);
    sky.fillRect(0, 0, width, height);

    const sunGlow = this.add.image(width * 0.82, 115, 'particle_glow').setScale(10.5).setAlpha(0.45).setTint(0xfff59d);
    this.tweens.add({ targets: sunGlow, scale: 12, alpha: 0.62, duration: 2400, yoyo: true, repeat: -1 });

    this.clouds = this.add.tileSprite(width / 2, 145, width, 260, 'clouds_layer').setAlpha(0.92);
    this.castle = this.add.tileSprite(width / 2, height - 250, width, 420, 'bg_far_castle');
    this.hills = this.add.tileSprite(width / 2, height - 195, width, 360, 'hills_world1');
    this.trees = this.add.tileSprite(width / 2, height - 150, width, 320, 'trees_world1');

    for (let x = 32; x < width + 64; x += 64) {
      this.add.image(x, height - 32, 'tile_world1');
    }

    // Falling forest leaves + glowing fireflies + fluttering butterflies!
    this.add.particles(0, 0, 'leaf_particle', {
      x: { min: 0, max: width },
      y: -15,
      scale: { start: 0.85, end: 0.45 },
      rotate: { min: 0, max: 360 },
      speedY: { min: 28, max: 58 },
      speedX: { min: -25, max: 30 },
      lifespan: 6500,
      frequency: 420
    });

    this.butterflies = [];
    for (let i = 0; i < 3; i++) {
      const bf = this.add.sprite(160 + i * 260, height - 185 - i * 35, 'butterfly_sheet').play('butterfly-flap');
      this.butterflies.push({ sprite: bf, bx: bf.x, by: bf.y, phase: i * 1.7 });
    }

    // 2. Left Stage: Animated Kiko (Idle + Clickable Double Jump!) & Rubi the Fox
    const stageX = Math.max(205, width * 0.23);
    const groundY = height - 64;

    this.add.image(stageX - 125, groundY - 30, 'mushroom_bounce', 0);
    const chest = this.add.image(stageX + 128, groundY - 28, 'chest_sheet', 1).setInteractive({ useHandCursor: true });
    const coin = this.add.sprite(stageX + 128, groundY - 82, 'coin_sheet').play('coin-spin');
    this.tweens.add({ targets: coin, y: groundY - 96, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.foxSprite = this.add.sprite(stageX - 58, groundY - 30, 'fox').setScale(1.28).play('fox-idle');
    if (SaveManager.data.shop.foxBowEquipped) {
      this.foxBow = this.add.image(stageX - 54, groundY - 62, 'fox_bow').setScale(1.05);
    }

    this.kikoSprite = this.add.sprite(stageX + 18, groundY - 40, 'kiko').setScale(1.42).play('kiko-idle');
    const equippedHat = SaveManager.data.shop.equippedHat;
    if (equippedHat) {
      this.kikoHat = this.add.image(stageX + 18, groundY - 68, equippedHat).setScale(1.18);
    }

    this.kikoSprite.setInteractive({ useHandCursor: true });
    this.kikoSprite.on('pointerdown', () => {
      AudioManager.playDoubleJump();
      createFloatingText(this, this.kikoSprite.x, this.kikoSprite.y - 75, 'Siap Taklukkan 50 Level!', '#fff275', 22);
      this.kikoSprite.play('kiko-win');
      this.foxSprite.play('fox-win');
      this.tweens.add({
        targets: [this.kikoSprite, this.kikoHat].filter(Boolean),
        y: '-=45',
        duration: 240,
        yoyo: true,
        onComplete: () => {
          this.kikoSprite.play('kiko-idle');
          this.foxSprite.play('fox-idle');
        }
      });
    });

    chest.on('pointerdown', () => {
      AudioManager.playCoin();
      createFloatingText(this, chest.x, chest.y - 45, 'Cek Hadiah Harian di KOLEKSI!', '#ffe047', 19);
    });

    // 3. Big Upgraded Logo: PETUALANGAN SI KIKO — ADVENTURE WORLD
    const logoY = 126;
    const logoGlow = this.add.image(width / 2, logoY, 'particle_glow').setScale(13, 5.5).setAlpha(0.35).setTint(0xffe066);
    const logo = this.add.image(width / 2, logoY, 'logo_adventure').setScale(0.84);
    this.tweens.add({
      targets: [logo, logoGlow],
      y: logoY - 6,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // 4. Top Bar: Coins, Total Stars (out of 150!), & Mute Button
    this.createTopBar(width);

    // 5. All 5 Main Menu Buttons (MULAI, PILIH DUNIA, TOKO, KOLEKSI, PENGATURAN)
    const menuCenterX = width > 900 ? width * 0.63 : width * 0.5;
    const curLevel = SaveManager.data.unlockedLevel || 1;
    const curWorld = Math.ceil(curLevel / 10);

    // Primary Big Green MULAI button
    createCartoonButton(this, {
      x: menuCenterX,
      y: 282,
      width: 556,
      height: 70,
      label: `▶  MULAI PETUALANGAN (LEVEL ${curLevel})`,
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 26,
      onClick: () => fadeToScene(this, 'GameScene', { levelNumber: curLevel })
    });

    // 2x2 Grid below MULAI: PILIH DUNIA, TOKO, KOLEKSI, PENGATURAN
    const gapX = 144;
    const row1Y = 368;
    const row2Y = 450;

    createCartoonButton(this, {
      x: menuCenterX - gapX,
      y: row1Y,
      width: 268,
      height: 66,
      label: '🗺️  PILIH DUNIA',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x7a3703,
      fontSize: 24,
      onClick: () => fadeToScene(this, 'LevelSelectScene', { worldId: curWorld })
    });

    createCartoonButton(this, {
      x: menuCenterX + gapX,
      y: row1Y,
      width: 268,
      height: 66,
      label: '🛍️  TOKO',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x7a3703,
      fontSize: 24,
      onClick: () => fadeToScene(this, 'ShopScene')
    });

    const hasClaimable =
      SaveManager.canClaimDailyReward() ||
      SaveManager.data.achievements.unlocked.some((id) => !SaveManager.data.achievements.claimed.includes(id));

    createCartoonButton(this, {
      x: menuCenterX - gapX,
      y: row2Y,
      width: 268,
      height: 66,
      label: hasClaimable ? '🏆  KOLEKSI 🎁' : '🏆  KOLEKSI',
      fillTop: 0xa55eea,
      fillBottom: 0x6c34bd,
      strokeColor: 0x311163,
      shadowColor: 0x311163,
      fontSize: 23,
      onClick: () => fadeToScene(this, 'CollectionScene')
    });

    createCartoonButton(this, {
      x: menuCenterX + gapX,
      y: row2Y,
      width: 268,
      height: 66,
      label: '⚙️  PENGATURAN',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 23,
      onClick: () => fadeToScene(this, 'SettingsScene', { returnScene: 'MenuScene' })
    });

    // Footer tip
    const footer = this.add.container(menuCenterX, 522);
    const fBg = this.add.graphics();
    fBg.fillStyle(0x10253b, 0.68);
    fBg.fillRoundedRect(-278, -20, 556, 40, 20);
    const fTxt = this.add.text(0, 0, '✨ Fitur Baru: 50 Level • Double Jump (2x Spasi) • 5 Boss • Hadiah Harian!', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '15px',
      color: '#fff9db'
    }).setOrigin(0.5);
    footer.add([fBg, fTxt]);
  }

  createTopBar(width) {
    const panel = this.add.graphics();
    panel.fillStyle(0x132f4c, 0.82);
    panel.fillRoundedRect(20, 18, 325, 50, 25);
    panel.lineStyle(3, 0xffffff, 0.85);
    panel.strokeRoundedRect(20, 18, 325, 50, 25);

    this.add.sprite(50, 43, 'coin_sheet').setScale(0.75).play('coin-spin');
    this.add.text(74, 43, `${SaveManager.getCoins()}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#2c1604',
      strokeThickness: 4
    }).setOrigin(0, 0.5);

    this.add.image(175, 43, 'star_sheet', 0).setScale(0.66);
    this.add.text(202, 43, `${SaveManager.getTotalStars()} / 150`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#2c1604',
      strokeThickness: 4
    }).setOrigin(0, 0.5);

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

  update(time) {
    this.clouds.tilePositionX += 0.28;
    this.castle.tilePositionX += 0.05;
    this.hills.tilePositionX += 0.1;
    this.trees.tilePositionX += 0.18;

    for (const b of this.butterflies) {
      b.sprite.x = b.bx + Math.sin(time * 0.002 + b.phase) * 45;
      b.sprite.y = b.by + Math.cos(time * 0.0035 + b.phase) * 18;
    }
  }
}
