import Phaser from 'phaser';
import { AudioManager } from '../systems/AudioManager.js';
import { SaveManager } from '../systems/SaveManager.js';
import {
  createCartoonButton,
  createFullscreenButton,
  fadeToScene,
  createFloatingText,
  bindSceneResize
} from '../systems/UIHelper.js';
import { getSafeInsets, isFullscreenAvailable } from '../systems/ResponsiveHelper.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this._isTransitioning = false;
    this.cameras.main.fadeIn(300, 15, 25, 45);

    AudioManager.playMusic('menu');
    this.input.once('pointerdown', () => {
      AudioManager.init();
      AudioManager.playMusic('menu');
    });

    // Persistent animated background layers
    this.sky = this.add.graphics();
    this.sunGlow = this.add.image(0, 0, 'particle_glow').setScale(10.5).setAlpha(0.45).setTint(0xfff59d);
    this.tweens.add({ targets: this.sunGlow, scale: 12, alpha: 0.62, duration: 2400, yoyo: true, repeat: -1 });

    this.clouds = this.add.tileSprite(0, 0, 1600, 260, 'clouds_layer').setAlpha(0.92);
    this.castle = this.add.tileSprite(0, 0, 1600, 420, 'bg_far_castle');
    this.hills = this.add.tileSprite(0, 0, 1600, 360, 'hills_world1');
    this.trees = this.add.tileSprite(0, 0, 1600, 320, 'trees_world1');

    this.groundGroup = this.add.container(0, 0);
    this.leafEmitter = null;

    this.butterflies = [];
    for (let i = 0; i < 3; i++) {
      const bf = this.add.sprite(160 + i * 260, 480 - i * 35, 'butterfly_sheet').play('butterfly-flap');
      this.butterflies.push({ sprite: bf, bx: bf.x, by: bf.y, phase: i * 1.7 });
    }

    // Animated stage characters
    this.stageGroup = this.add.container(0, 0);
    this.mushroomImg = this.add.image(-125, -30, 'mushroom_bounce', 0);
    this.chestImg = this.add.image(128, -28, 'chest_sheet', 1).setInteractive({ useHandCursor: true });
    this.coinSprite = this.add.sprite(128, -82, 'coin_sheet').play('coin-spin');
    this.tweens.add({ targets: this.coinSprite, y: -96, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.foxSprite = this.add.sprite(-58, -30, 'fox').setScale(1.28).play('fox-idle');
    this.foxBow = SaveManager.data.shop.foxBowEquipped
      ? this.add.image(-54, -62, 'fox_bow').setScale(1.05)
      : null;

    this.kikoSprite = this.add.sprite(18, -40, 'kiko').setScale(1.42).play('kiko-idle');
    const equippedHat = SaveManager.data.shop.equippedHat;
    this.kikoHat = equippedHat
      ? this.add.image(18, -68, equippedHat).setScale(1.18)
      : null;

    this.stageGroup.add([
      this.mushroomImg,
      this.chestImg,
      this.coinSprite,
      this.foxSprite,
      this.foxBow,
      this.kikoSprite,
      this.kikoHat
    ].filter(Boolean));

    this.kikoSprite.setInteractive({ useHandCursor: true });
    this.kikoSprite.on('pointerdown', () => {
      AudioManager.playDoubleJump();
      const worldX = this.stageGroup.x + this.kikoSprite.x * this.stageGroup.scaleX;
      const worldY = this.stageGroup.y + this.kikoSprite.y * this.stageGroup.scaleY;
      createFloatingText(this, worldX, worldY - 75, 'Siap Taklukkan 50 Level!', '#fff275', 22);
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

    this.chestImg.on('pointerdown', () => {
      AudioManager.playCoin();
      const worldX = this.stageGroup.x + this.chestImg.x * this.stageGroup.scaleX;
      const worldY = this.stageGroup.y + this.chestImg.y * this.stageGroup.scaleY;
      createFloatingText(this, worldX, worldY - 45, 'Cek Hadiah Harian di KOLEKSI!', '#ffe047', 19);
    });

    // Logo
    this.logoGlow = this.add.image(0, 0, 'particle_glow').setScale(13, 5.5).setAlpha(0.35).setTint(0xffe066);
    this.logo = this.add.image(0, 0, 'logo_adventure').setScale(0.84);
    this.logoTween = null;

    // Dynamic UI container (top bar + menu buttons + footer)
    this.uiContainer = this.add.container(0, 0).setDepth(30);

    this.layoutScene(this.scale.width, this.scale.height);
    bindSceneResize(this, (w, h) => this.layoutScene(w, h));
  }

  layoutScene(width, height) {
    const safe = getSafeInsets(this);
    const leftPad = Math.max(16, safe.left + 12);
    const rightPad = Math.max(16, safe.right + 12);
    const topPad = Math.max(14, safe.top + 10);
    const bottomPad = Math.max(0, safe.bottom);
    const isPortrait = height > width;
    const isSideBySide = !isPortrait && width >= 860;

    // 1. Sky & Horizon Parallax
    this.sky.clear();
    this.sky.fillGradientStyle(0x28a8ff, 0x28a8ff, 0xc4f5ff, 0xfff5c0, 1);
    this.sky.fillRect(0, 0, width, height);

    this.sunGlow.setPosition(width * 0.82, topPad + Math.min(115, height * 0.16));

    const groundY = height - bottomPad - 64;
    this.clouds.setPosition(width / 2, topPad + Math.min(130, height * 0.18));
    this.clouds.setSize(width + 128, 260);

    this.castle.setPosition(width / 2, groundY - 186);
    this.castle.setSize(width + 128, 420);

    this.hills.setPosition(width / 2, groundY - 131);
    this.hills.setSize(width + 128, 360);

    this.trees.setPosition(width / 2, groundY - 86);
    this.trees.setSize(width + 128, 320);

    // Ground tiles across bottom
    this.groundGroup.removeAll(true);
    for (let x = 32; x < width + 64; x += 64) {
      this.groundGroup.add(this.add.image(x, height - bottomPad - 32, 'tile_world1'));
    }

    // Leaf emitter span
    if (this.leafEmitter) this.leafEmitter.destroy();
    this.leafEmitter = this.add.particles(0, 0, 'leaf_particle', {
      x: { min: 0, max: width },
      y: -15,
      scale: { start: 0.85, end: 0.45 },
      rotate: { min: 0, max: 360 },
      speedY: { min: 28, max: 58 },
      speedX: { min: -25, max: 30 },
      lifespan: 6500,
      frequency: 420
    }).setDepth(5);

    this.butterflies.forEach((b, i) => {
      b.bx = Math.min(width - 60, 110 + i * (width / 3.4));
      b.by = Math.max(topPad + 160, groundY - 120 - i * 35);
    });

    // 2. Top Bar: Coins, Stars, Fullscreen & Mute
    this.uiContainer.removeAll(true);
    const showFs = isFullscreenAvailable(this);
    const rightBtnsW = showFs ? 154 : 88;
    const pillMaxW = Math.max(220, width - leftPad - rightPad - rightBtnsW - 14);
    const pillW = Math.min(325, pillMaxW);
    const pillH = 48;

    const panel = this.add.graphics();
    panel.fillStyle(0x132f4c, 0.82);
    panel.fillRoundedRect(leftPad, topPad, pillW, pillH, 24);
    panel.lineStyle(3, 0xffffff, 0.85);
    panel.strokeRoundedRect(leftPad, topPad, pillW, pillH, 24);
    this.uiContainer.add(panel);

    const pillCy = topPad + pillH / 2;
    const compactPill = pillW < 280;
    const coinSprite = this.add.sprite(leftPad + 28, pillCy, 'coin_sheet').setScale(compactPill ? 0.64 : 0.74).play('coin-spin');
    const coinTxt = this.add.text(leftPad + 50, pillCy, `${SaveManager.getCoins()}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: compactPill ? '18px' : '21px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#2c1604',
      strokeThickness: 4
    }).setOrigin(0, 0.5);

    const starIconX = leftPad + Math.round(pillW * 0.48);
    const starIcon = this.add.image(starIconX, pillCy, 'star_sheet', 0).setScale(compactPill ? 0.56 : 0.65);
    const starTxt = this.add.text(starIconX + 24, pillCy, `${SaveManager.getTotalStars()} / 150`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: compactPill ? '18px' : '21px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#2c1604',
      strokeThickness: 4
    }).setOrigin(0, 0.5);
    this.uiContainer.add([coinSprite, coinTxt, starIcon, starTxt]);

    let rx = width - rightPad;
    const muteBtn = createCartoonButton(this, {
      x: rx - 38,
      y: pillCy,
      width: 76,
      height: 48,
      radius: 22,
      label: AudioManager.muted ? '🔇' : '🔊',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 22,
      onClick: () => {
        const nowMuted = AudioManager.toggleMute();
        muteBtn.setLabel(nowMuted ? '🔇' : '🔊');
      }
    });
    this.uiContainer.add(muteBtn);
    rx -= 84;

    if (showFs) {
      const fsBtn = createFullscreenButton(this, {
        x: rx - 31,
        y: pillCy,
        width: 62,
        height: 48,
        radius: 22,
        fontSize: 22,
        iconOnly: true
      });
      if (fsBtn) this.uiContainer.add(fsBtn);
    }

    // 3. Logo & Stage & Main Menu Buttons
    const curLevel = SaveManager.data.unlockedLevel || 1;
    const curWorld = Math.ceil(curLevel / 10);
    const hasClaimable =
      SaveManager.canClaimDailyReward() ||
      SaveManager.data.achievements.unlocked.some((id) => !SaveManager.data.achievements.claimed.includes(id));

    if (isSideBySide) {
      // Desktop / Tablet / Phone Landscape side-by-side layout
      const compactH = height < 660;
      const logoScale = Math.min(0.84, (width - 64) / 680, compactH ? 0.68 : 0.84);
      const pillRight = leftPad + pillW + 14;
      const fsLeft = width - rightPad - rightBtnsW - 14;
      const topRowGap = Math.max(0, Math.min(width / 2 - pillRight, fsLeft - width / 2) * 2);
      const fitsBetweenTopBars = 680 * logoScale <= topRowGap;
      const minLogoY = fitsBetweenTopBars
        ? topPad + 112
        : topPad + pillH + 6 + Math.round((225 * logoScale) / 2);
      const logoY = compactH && fitsBetweenTopBars ? topPad + 88 : Math.max(topPad + (compactH ? 88 : 112), minLogoY);

      if (this.logoTween) this.logoTween.stop();
      this.logo.setPosition(width / 2, logoY).setScale(logoScale);
      this.logoGlow.setPosition(width / 2, logoY).setScale(13 * (logoScale / 0.84), 5.5 * (logoScale / 0.84));
      this.logoTween = this.tweens.add({
        targets: [this.logo, this.logoGlow],
        y: logoY - 6,
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      const stageScale = Math.min(1, height / 700, width / 1120);
      const stageX = Math.max(leftPad + 165 * stageScale, width * 0.22);
      this.stageGroup.setPosition(stageX, groundY).setScale(stageScale);

      const rightAvail = width - rightPad - (stageX + 160 * stageScale);
      const btnTotalW = Math.min(556, Math.max(380, rightAvail - 20));
      const menuCenterX = Math.max(width * 0.63, stageX + 160 * stageScale + btnTotalW / 2 + 12);

      const startY = Math.max(logoY + 108 * logoScale + 26, compactH ? 236 : 280);
      const availBtnH = Math.max(240, height - bottomPad - 20 - startY);
      const vScale = Math.min(1, availBtnH / 285);

      const mainH = Math.round(70 * vScale);
      const subH = Math.round(64 * vScale);
      const gapY = Math.round(82 * vScale);
      const subW = Math.round((btnTotalW - 20) / 2);
      const gapX = subW / 2 + 10;

      const startBtn = createCartoonButton(this, {
        x: menuCenterX,
        y: startY,
        width: btnTotalW,
        height: mainH,
        label: `▶  MULAI PETUALANGAN (LEVEL ${curLevel})`,
        fillTop: 0x6ee03b,
        fillBottom: 0x35a112,
        strokeColor: 0x1d5c07,
        shadowColor: 0x1d5c07,
        fontSize: Math.round(Math.min(26, btnTotalW / 22) * Math.max(0.82, vScale)),
        onClick: () => fadeToScene(this, 'GameScene', { levelNumber: curLevel })
      });

      const row1Y = startY + gapY;
      const row2Y = row1Y + Math.round(78 * vScale);
      const subFont = Math.round(Math.min(23, subW / 11.5) * Math.max(0.84, vScale));

      const btnWorld = createCartoonButton(this, {
        x: menuCenterX - gapX,
        y: row1Y,
        width: subW,
        height: subH,
        label: '🗺️  PILIH DUNIA',
        fillTop: 0xffb338,
        fillBottom: 0xe66b0b,
        strokeColor: 0x612b02,
        shadowColor: 0x7a3703,
        fontSize: subFont,
        onClick: () => fadeToScene(this, 'LevelSelectScene', { worldId: curWorld })
      });

      const btnShop = createCartoonButton(this, {
        x: menuCenterX + gapX,
        y: row1Y,
        width: subW,
        height: subH,
        label: '🛍️  TOKO',
        fillTop: 0xffb338,
        fillBottom: 0xe66b0b,
        strokeColor: 0x612b02,
        shadowColor: 0x7a3703,
        fontSize: subFont,
        onClick: () => fadeToScene(this, 'ShopScene')
      });

      const btnCol = createCartoonButton(this, {
        x: menuCenterX - gapX,
        y: row2Y,
        width: subW,
        height: subH,
        label: hasClaimable ? '🏆  KOLEKSI 🎁' : '🏆  KOLEKSI',
        fillTop: 0xa55eea,
        fillBottom: 0x6c34bd,
        strokeColor: 0x311163,
        shadowColor: 0x311163,
        fontSize: subFont - 1,
        onClick: () => fadeToScene(this, 'CollectionScene')
      });

      const btnSet = createCartoonButton(this, {
        x: menuCenterX + gapX,
        y: row2Y,
        width: subW,
        height: subH,
        label: '⚙️  PENGATURAN',
        fillTop: 0x48dbfb,
        fillBottom: 0x0abde3,
        strokeColor: 0x084c61,
        shadowColor: 0x084c61,
        fontSize: subFont - 1,
        onClick: () => fadeToScene(this, 'SettingsScene', { returnScene: 'MenuScene' })
      });

      const footerY = Math.min(height - bottomPad - 28, row2Y + Math.round(70 * vScale));
      const footer = this.add.container(menuCenterX, footerY);
      const fBg = this.add.graphics();
      fBg.fillStyle(0x10253b, 0.68);
      fBg.fillRoundedRect(-btnTotalW / 2, -20, btnTotalW, 40, 20);
      const fTxt = this.add.text(0, 0, '✨ Fitur Baru: 50 Level • Double Jump (2x Spasi) • 5 Boss • Hadiah Harian!', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: btnTotalW < 470 ? '13px' : '15px',
        color: '#fff9db',
        align: 'center',
        wordWrap: { width: btnTotalW - 24 }
      }).setOrigin(0.5);
      footer.add([fBg, fTxt]);

      this.uiContainer.add([startBtn, btnWorld, btnShop, btnCol, btnSet, footer]);
    } else {
      // Portrait or Narrow Window Layout: Logo top, Buttons centered, Kiko & Rubi stage on bottom grass!
      const usableW = width - leftPad - rightPad;
      const logoScale = Math.min(0.84, (usableW - 12) / 680);
      const logoY = topPad + pillH + Math.round(112 * logoScale) + 8;

      if (this.logoTween) this.logoTween.stop();
      this.logo.setPosition(width / 2, logoY).setScale(logoScale);
      this.logoGlow.setPosition(width / 2, logoY).setScale(13 * (logoScale / 0.84), 5.5 * (logoScale / 0.84));
      this.logoTween = this.tweens.add({
        targets: [this.logo, this.logoGlow],
        y: logoY - 6,
        duration: 1800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      const stageScale = Math.min(1.02, usableW / 440, (height - bottomPad) / 1000);
      this.stageGroup.setPosition(width / 2, groundY).setScale(Math.max(0.74, stageScale));

      const menuCenterX = width / 2;
      const btnTotalW = Math.min(520, usableW - 8);
      const startY = logoY + Math.round(115 * logoScale) + 34;
      const stageTopY = groundY - 125 * Math.max(0.74, stageScale);
      const availBtnH = Math.max(240, stageTopY - startY - 18);
      const vScale = Math.min(1.06, availBtnH / 310);

      const mainH = Math.round(68 * vScale);
      const subH = Math.round(64 * vScale);
      const gapY = Math.round(80 * vScale);
      const subW = Math.round((btnTotalW - 14) / 2);
      const gapX = subW / 2 + 7;

      const startBtn = createCartoonButton(this, {
        x: menuCenterX,
        y: startY,
        width: btnTotalW,
        height: mainH,
        label: `▶  MULAI (LEVEL ${curLevel})`,
        fillTop: 0x6ee03b,
        fillBottom: 0x35a112,
        strokeColor: 0x1d5c07,
        shadowColor: 0x1d5c07,
        fontSize: Math.round(Math.min(25, btnTotalW / 18)),
        onClick: () => fadeToScene(this, 'GameScene', { levelNumber: curLevel })
      });

      const row1Y = startY + gapY;
      const row2Y = row1Y + Math.round(76 * vScale);
      const subFont = Math.round(Math.min(22, subW / 11));

      const btnWorld = createCartoonButton(this, {
        x: menuCenterX - gapX,
        y: row1Y,
        width: subW,
        height: subH,
        label: '🗺️ PILIH DUNIA',
        fillTop: 0xffb338,
        fillBottom: 0xe66b0b,
        strokeColor: 0x612b02,
        shadowColor: 0x7a3703,
        fontSize: subFont,
        onClick: () => fadeToScene(this, 'LevelSelectScene', { worldId: curWorld })
      });

      const btnShop = createCartoonButton(this, {
        x: menuCenterX + gapX,
        y: row1Y,
        width: subW,
        height: subH,
        label: '🛍️ TOKO',
        fillTop: 0xffb338,
        fillBottom: 0xe66b0b,
        strokeColor: 0x612b02,
        shadowColor: 0x7a3703,
        fontSize: subFont,
        onClick: () => fadeToScene(this, 'ShopScene')
      });

      const btnCol = createCartoonButton(this, {
        x: menuCenterX - gapX,
        y: row2Y,
        width: subW,
        height: subH,
        label: hasClaimable ? '🏆 KOLEKSI 🎁' : '🏆 KOLEKSI',
        fillTop: 0xa55eea,
        fillBottom: 0x6c34bd,
        strokeColor: 0x311163,
        shadowColor: 0x311163,
        fontSize: subFont - 1,
        onClick: () => fadeToScene(this, 'CollectionScene')
      });

      const btnSet = createCartoonButton(this, {
        x: menuCenterX + gapX,
        y: row2Y,
        width: subW,
        height: subH,
        label: '⚙️ PENGATURAN',
        fillTop: 0x48dbfb,
        fillBottom: 0x0abde3,
        strokeColor: 0x084c61,
        shadowColor: 0x084c61,
        fontSize: subFont - 1,
        onClick: () => fadeToScene(this, 'SettingsScene', { returnScene: 'MenuScene' })
      });

      const footerY = row2Y + Math.round(70 * vScale);
      const footer = this.add.container(menuCenterX, footerY);
      const fBg = this.add.graphics();
      fBg.fillStyle(0x10253b, 0.68);
      fBg.fillRoundedRect(-btnTotalW / 2, -24, btnTotalW, 48, 20);
      const fTxt = this.add.text(0, 0, '✨ 50 Level • Double Jump • 5 Boss • Hadiah Harian!', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: btnTotalW < 440 ? '13px' : '15px',
        color: '#fff9db',
        align: 'center',
        wordWrap: { width: btnTotalW - 24 }
      }).setOrigin(0.5);
      footer.add([fBg, fTxt]);

      this.uiContainer.add([startBtn, btnWorld, btnShop, btnCol, btnSet, footer]);
    }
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
