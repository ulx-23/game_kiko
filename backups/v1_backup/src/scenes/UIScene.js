import Phaser from 'phaser';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton } from '../systems/UIHelper.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  init(data) {
    this.worldId = data?.worldId || 1;
    this.levelNum = data?.levelNum || 1;
    this.levelTitle = data?.title || '';
    this.worldName = data?.worldName || '';
    this.maxLives = data?.maxLives || 3;
    this.isPaused = false;
    this.hasModal = false;
  }

  create() {
    const { width, height } = this.scale;
    this.gameScene = this.scene.get('GameScene');

    // Ensure multi-touch works simultaneously for Left/Right + Jump!
    this.input.addPointer(2);

    // 1. Top-Left HUD Capsule: Kiko Portrait + Hearts + Coins + Stars
    this.buildTopHUD(width);

    // 2. Level Title Intro Toast
    this.showLevelBanner(width);

    // 3. Mobile / On-Screen Touch Controls (Left, Right, Jump)
    this.buildTouchControls(width, height);

    // 4. Modal Overlay Container (Pause / Win / Game Over)
    this.modalContainer = this.add.container(0, 0).setDepth(300).setVisible(false);

    // 5. Subscribe to GameScene Events
    const onHudUpdate = (stats) => this.updateHUD(stats);
    const onLevelWin = (res) => this.showWinModal(res);
    const onGameOver = (res) => this.showGameOverModal(res);

    this.gameScene.events.on('hud-update', onHudUpdate);
    this.gameScene.events.on('level-win', onLevelWin);
    this.gameScene.events.on('game-over', onGameOver);

    // Escape / P key toggles Pause seamlessly!
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.pKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    this.escKey.on('down', () => this.togglePause());
    this.pKey.on('down', () => this.togglePause());

    this.events.once('shutdown', () => {
      this.gameScene.events.off('hud-update', onHudUpdate);
      this.gameScene.events.off('level-win', onLevelWin);
      this.gameScene.events.off('game-over', onGameOver);
    });
  }

  buildTopHUD(width) {
    // Left pill behind Kiko face, hearts, coins, stars
    const hudBg = this.add.graphics();
    hudBg.fillStyle(0x13293d, 0.78);
    hudBg.fillRoundedRect(18, 14, 520, 62, 31);
    hudBg.lineStyle(3.5, 0xffffff, 0.85);
    hudBg.strokeRoundedRect(18, 14, 520, 62, 31);

    // Kiko Portrait Icon
    this.kikoFace = this.add.sprite(52, 45, 'kiko_face', 0).setScale(0.78);

    // Hearts Row
    this.heartIcons = [];
    for (let i = 0; i < this.maxLives; i++) {
      const h = this.add.image(106 + i * 34, 45, 'heart_item').setScale(0.68);
      this.heartIcons.push(h);
    }

    // Coin Counter
    const coinStartX = 114 + this.maxLives * 34 + 18;
    this.hudCoinIcon = this.add.sprite(coinStartX, 45, 'coin_sheet', 0).setScale(0.74).play('coin-spin');
    this.coinTxt = this.add.text(coinStartX + 22, 45, '0', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '23px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#2b1603',
      strokeThickness: 4
    }).setOrigin(0, 0.5);

    // 3 Level Stars HUD
    const starStartX = coinStartX + 95;
    this.starIcons = [];
    for (let s = 0; s < 3; s++) {
      const st = this.add.image(starStartX + s * 36, 45, 'star_sheet', 1).setScale(0.6);
      this.starIcons.push(st);
    }

    // Top-Center Score & Level Pill
    const centerPill = this.add.graphics();
    centerPill.fillStyle(0x13293d, 0.72);
    centerPill.fillRoundedRect(width / 2 - 120, 14, 240, 52, 26);
    centerPill.lineStyle(2.5, 0xffffff, 0.7);
    centerPill.strokeRoundedRect(width / 2 - 120, 14, 240, 52, 26);

    this.add.text(width / 2, 29, `DUNIA ${this.worldId}-${this.levelNum}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#7ed6df'
    }).setOrigin(0.5);

    this.scoreTxt = this.add.text(width / 2, 49, 'Skor: 0', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Top-Right Quick Mute + Pause Buttons
    this.muteBtn = createCartoonButton(this, {
      x: width - 142,
      y: 44,
      width: 64,
      height: 54,
      radius: 24,
      label: AudioManager.muted ? '🔇' : '🔊',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 22,
      onClick: () => {
        const m = AudioManager.toggleMute();
        this.muteBtn.setLabel(m ? '🔇' : '🔊');
      }
    });

    this.pauseBtn = createCartoonButton(this, {
      x: width - 58,
      y: 44,
      width: 74,
      height: 54,
      radius: 24,
      label: '❚❚',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 22,
      onClick: () => this.togglePause()
    });
  }

  showLevelBanner(width) {
    const banner = this.add.container(width / 2, 130).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(0x8c521e, 0.94);
    bg.fillRoundedRect(-230, -34, 460, 68, 22);
    bg.lineStyle(4, 0xffe047, 1);
    bg.strokeRoundedRect(-230, -34, 460, 68, 22);

    const t1 = this.add.text(0, -10, `${this.worldName.toUpperCase()} — LEVEL ${this.worldId}-${this.levelNum}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0.5);

    const t2 = this.add.text(0, 14, this.levelTitle, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    banner.add([bg, t1, t2]);
    this.tweens.add({
      targets: banner,
      alpha: 1,
      y: 118,
      duration: 320,
      hold: 1700,
      yoyo: true,
      onComplete: () => banner.destroy()
    });
  }

  buildTouchControls(width, height) {
    const mode = SaveManager.getSettings().touchControls;
    const isTouchDevice =
      this.sys.game.device.input.touch ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth <= 960;

    const shouldShow = mode === 'always' || (mode === 'auto' && isTouchDevice);
    if (!shouldShow) return;

    const btnY = height - 78;
    this.leftPad = this.createTouchPad(86, btnY, 52, '◀', 0x48dbfb);
    this.rightPad = this.createTouchPad(206, btnY, 52, '▶', 0x48dbfb);
    this.jumpPad = this.createTouchPad(width - 96, btnY, 58, '▲\nLOMPAT', 0x6ee03b, 17);

    const evaluatePointers = () => {
      if (this.isPaused || this.hasModal) {
        this.gameScene.setTouchState({ left: false, right: false, jump: false });
        return;
      }
      const pointers = [this.input.pointer1, this.input.pointer2, this.input.mousePointer];
      let left = false;
      let right = false;
      let jump = false;

      for (const p of pointers) {
        if (!p || !p.isDown) continue;
        if (Phaser.Math.Distance.Between(p.x, p.y, this.leftPad.x, this.leftPad.y) <= 68) left = true;
        if (Phaser.Math.Distance.Between(p.x, p.y, this.rightPad.x, this.rightPad.y) <= 68) right = true;
        if (Phaser.Math.Distance.Between(p.x, p.y, this.jumpPad.x, this.jumpPad.y) <= 76) jump = true;
      }

      this.leftPad.setAlpha(left ? 0.95 : 0.62);
      this.rightPad.setAlpha(right ? 0.95 : 0.62);
      this.jumpPad.setAlpha(jump ? 0.95 : 0.68);
      this.gameScene.setTouchState({ left, right, jump });
    };

    this.input.on('pointerdown', () => {
      AudioManager.init();
      evaluatePointers();
    });
    this.input.on('pointermove', evaluatePointers);
    this.input.on('pointerup', evaluatePointers);
  }

  createTouchPad(x, y, radius, label, color, fontSize = 30) {
    const c = this.add.container(x, y).setAlpha(0.65).setDepth(200);
    const circle = this.add.circle(0, 0, radius, color, 0.85).setStrokeStyle(4, 0xffffff, 0.95);
    const txt = this.add.text(0, 0, label, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      align: 'center',
      color: '#ffffff',
      stroke: '#163859',
      strokeThickness: 4
    }).setOrigin(0.5);
    c.add([circle, txt]);
    return c;
  }

  updateHUD({ lives, coins, stars, score, faceFrame }) {
    this.coinTxt.setText(`${coins}`);
    this.scoreTxt.setText(`Skor: ${score}`);

    // Pop coin animation
    this.tweens.add({ targets: this.hudCoinIcon, scale: 0.95, duration: 90, yoyo: true });

    // Update hearts
    this.heartIcons.forEach((icon, idx) => {
      if (idx < lives) {
        icon.clearTint().setAlpha(1);
      } else {
        icon.setTint(0x2f3640).setAlpha(0.45);
      }
    });

    // Update 3 stars
    this.starIcons.forEach((st, idx) => {
      const earned = idx < stars;
      st.setFrame(earned ? 0 : 1);
      if (earned && !st._popped) {
        st._popped = true;
        this.tweens.add({ targets: st, scale: 0.88, duration: 150, yoyo: true, ease: 'Back.easeOut' });
      }
    });

    // Reactive Kiko Face Portrait
    this.kikoFace.setFrame(faceFrame || 0);
    if (faceFrame !== 0) {
      if (this.faceTimer) this.faceTimer.remove(false);
      this.faceTimer = this.time.delayedCall(650, () => {
        if (this.kikoFace.active) this.kikoFace.setFrame(0);
      });
    }
  }

  togglePause() {
    if (this.hasModal) return;

    if (!this.isPaused) {
      this.isPaused = true;
      AudioManager.playClick();
      this.scene.pause('GameScene');
      this.showPauseModal();
    } else {
      this.resumeGameplay();
    }
  }

  resumeGameplay() {
    this.isPaused = false;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(false);
    this.scene.resume('GameScene');
  }

  showPauseModal() {
    const { width, height } = this.scale;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x0b1728, 0.68).setInteractive();
    const cx = width / 2;
    const cy = height / 2;

    const box = this.add.graphics();
    box.fillStyle(0xfffdf6, 1);
    box.fillRoundedRect(cx - 230, cy - 220, 460, 440, 32);
    box.lineStyle(6, 0xc97a2b, 1);
    box.strokeRoundedRect(cx - 230, cy - 220, 460, 440, 32);

    const title = this.add.text(cx, cy - 165, '⏸️  PERMAINAN DIJEDA', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#d35400'
    }).setOrigin(0.5);

    const btnResume = createCartoonButton(this, {
      x: cx,
      y: cy - 85,
      width: 290,
      height: 56,
      label: '▶  LANJUTKAN',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 22,
      onClick: () => this.resumeGameplay()
    });

    const btnRestart = createCartoonButton(this, {
      x: cx,
      y: cy - 12,
      width: 290,
      height: 56,
      label: '🔄  ULANGI LEVEL',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 21,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { worldId: this.worldId, levelNum: this.levelNum });
      }
    });

    const btnMap = createCartoonButton(this, {
      x: cx,
      y: cy + 61,
      width: 290,
      height: 56,
      label: '🗺️  PETA LEVEL',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 21,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId: this.worldId });
      }
    });

    const btnMenu = createCartoonButton(this, {
      x: cx,
      y: cy + 134,
      width: 290,
      height: 56,
      label: '🏠  MENU UTAMA',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 21,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('MenuScene');
      }
    });

    this.modalContainer.add([dimmer, box, title, btnResume, btnRestart, btnMap, btnMenu]);
  }

  showWinModal({ worldId, levelNum, globalIndex, stars, coins, score }) {
    this.hasModal = true;
    const { width, height } = this.scale;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x0b1728, 0.72).setInteractive();
    const cx = width / 2;
    const cy = height / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfffdf6, 1);
    card.fillRoundedRect(cx - 270, cy - 235, 540, 470, 34);
    card.lineStyle(6, 0xffb338, 1);
    card.strokeRoundedRect(cx - 270, cy - 235, 540, 470, 34);

    const isFinalLevel = globalIndex >= 14;
    const headerTxt = this.add.text(
      cx,
      cy - 180,
      isFinalLevel ? '🏆 PETUALANGAN TAMAT! 🏆' : `🎉 LEVEL ${worldId}-${levelNum} SELESAI! 🎉`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#e67e22'
      }
    ).setOrigin(0.5);

    this.modalContainer.add([dimmer, card, headerTxt]);

    // Animated 3 Stars Pop-in
    for (let s = 1; s <= 3; s++) {
      const earned = s <= stars;
      const starSprite = this.add.image(cx + (s - 2) * 86, cy - 98, 'star_sheet', earned ? 0 : 1).setScale(0);
      this.modalContainer.add(starSprite);
      this.tweens.add({
        targets: starSprite,
        scale: earned ? 1.35 : 1.05,
        duration: 360,
        delay: s * 170,
        ease: 'Back.easeOut'
      });
    }

    const summary = this.add.text(
      cx,
      cy - 12,
      `🪙 Koin Diperoleh: +${coins}     🏅 Skor Akhir: ${score}`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#2d3436'
      }
    ).setOrigin(0.5);
    this.modalContainer.add(summary);

    // Next level calculation
    const nextIdx = Math.min(14, globalIndex + 1);
    const nextWorld = Math.floor(nextIdx / 3) + 1;
    const nextLevel = (nextIdx % 3) + 1;

    const nextBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 68,
      width: 320,
      height: 60,
      label: isFinalLevel ? '🗺️  LIHAT PETA JUARA' : `▶  LANJUT LEVEL ${nextWorld}-${nextLevel}`,
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 22,
      onClick: () => {
        this.scene.stop('GameScene');
        if (isFinalLevel) {
          this.scene.start('LevelSelectScene', { worldId: 5 });
        } else {
          this.scene.start('GameScene', { worldId: nextWorld, levelNum: nextLevel });
        }
      }
    });

    const replayBtn = createCartoonButton(this, {
      x: cx - 115,
      y: cy + 150,
      width: 210,
      height: 52,
      label: '🔄 ULANGI',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 19,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { worldId, levelNum });
      }
    });

    const mapBtn = createCartoonButton(this, {
      x: cx + 115,
      y: cy + 150,
      width: 210,
      height: 52,
      label: '🗺️ PETA LEVEL',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 19,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId: nextWorld });
      }
    });

    this.modalContainer.add([nextBtn, replayBtn, mapBtn]);
  }

  showGameOverModal({ worldId, levelNum, score }) {
    this.hasModal = true;
    const { width, height } = this.scale;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x140d1f, 0.74).setInteractive();
    const cx = width / 2;
    const cy = height / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfffdf6, 1);
    card.fillRoundedRect(cx - 245, cy - 200, 490, 400, 32);
    card.lineStyle(6, 0xff7675, 1);
    card.strokeRoundedRect(cx - 245, cy - 200, 490, 400, 32);

    const face = this.add.image(cx, cy - 130, 'kiko_face', 2).setScale(1.1);
    const title = this.add.text(cx, cy - 64, 'Yah, Nyawa Kiko Habis!', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '27px',
      fontStyle: 'bold',
      color: '#d63031'
    }).setOrigin(0.5);

    const sub = this.add.text(cx, cy - 24, `Jangan menyerah! Skor kamu: ${score}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '19px',
      color: '#57606f'
    }).setOrigin(0.5);

    const retryBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 48,
      width: 280,
      height: 58,
      label: '🔄  COBA LAGI',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 23,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { worldId, levelNum });
      }
    });

    const mapBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 124,
      width: 280,
      height: 52,
      label: '🗺️  PILIH LEVEL',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 20,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId });
      }
    });

    this.modalContainer.add([dimmer, card, face, title, sub, retryBtn, mapBtn]);
  }
}
