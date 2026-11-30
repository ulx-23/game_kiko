import Phaser from 'phaser';
import { UIManager } from '../systems/UIManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { WORLDS } from '../config/worlds.js';
import { createCartoonButton, createFullscreenButton, bindSceneResize } from '../systems/UIHelper.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  init(data) {
    this.initData = data || {};
    this.levelNumber = data?.levelNumber || 1;
    this.worldId = data?.worldId || 1;
    this.isPaused = false;
    this.hasModal = false;
    this.activeModal = null;
  }

  create() {
    const { width } = this.scale;
    this.gameScene = this.scene.get('GameScene');
    this.input.addPointer(2);

    // Delegate HUD, Boss Bar, Power-Up Bars & Virtual Joystick to UIManager
    this.uiManager = new UIManager(this, this.gameScene, this.initData);
    this.uiManager.buildHUD();

    this.showLevelIntroBanner(width);

    this.modalContainer = this.add.container(0, 0).setDepth(300).setVisible(false);

    const onHud = (stats) => this.uiManager.updateHUD(stats);
    const onPowerUps = (list) => this.uiManager.updatePowerUps(list);
    const onBoss = (info) => this.uiManager.updateBossBar(info);
    const onWin = (res) => this.showWinModal(res);
    const onOver = (res) => this.showGameOverModal(res);

    this.gameScene.events.on('hud-update', onHud);
    this.gameScene.events.on('powerup-hud', onPowerUps);
    this.gameScene.events.on('boss-hud', onBoss);
    this.gameScene.events.on('level-win', onWin);
    this.gameScene.events.on('game-over', onOver);

    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.pKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    this.escKey.on('down', () => this.togglePause());
    this.pKey.on('down', () => this.togglePause());

    bindSceneResize(this, () => {
      this.uiManager.handleResize();
      if (this.activeModal) {
        if (this.activeModal.type === 'pause') this.showPauseModal();
        else if (this.activeModal.type === 'win') this.showWinModal(this.activeModal.res, true);
        else if (this.activeModal.type === 'gameover') this.showGameOverModal(this.activeModal.res);
      }
    });

    this.events.once('shutdown', () => {
      this.gameScene.events.off('hud-update', onHud);
      this.gameScene.events.off('powerup-hud', onPowerUps);
      this.gameScene.events.off('boss-hud', onBoss);
      this.gameScene.events.off('level-win', onWin);
      this.gameScene.events.off('game-over', onOver);
    });
  }

  showLevelIntroBanner(width) {
    const bannerW = Math.min(500, width - 36);
    const banner = this.add.container(width / 2, 175).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(this.initData.isBoss ? 0x6e1423 : 0x8c521e, 0.94);
    bg.fillRoundedRect(-bannerW / 2, -36, bannerW, 72, 22);
    bg.lineStyle(4, 0xffe047, 1);
    bg.strokeRoundedRect(-bannerW / 2, -36, bannerW, 72, 22);

    const t1 = this.add.text(
      0,
      -12,
      `${(this.initData.worldName || '').toUpperCase()} • LEVEL ${this.levelNumber}/50`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: bannerW < 380 ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffe047'
      }
    ).setOrigin(0.5);

    const t2 = this.add.text(0, 14, this.initData.title || '', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: bannerW < 380 ? '18px' : '22px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    banner.add([bg, t1, t2]);
    this.tweens.add({
      targets: banner,
      alpha: 1,
      y: 162,
      duration: 300,
      hold: 1750,
      yoyo: true,
      onComplete: () => banner.destroy()
    });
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
    this.activeModal = null;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(false);
    this.scene.resume('GameScene');
  }

  showPauseModal() {
    this.activeModal = { type: 'pause' };
    const { width, height } = this.scale;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x0b1728, 0.68).setInteractive();
    const cx = width / 2;
    const cy = height / 2;

    const fsBtnSample = createFullscreenButton(this, {
      x: cx,
      y: cy,
      width: 260,
      height: 50,
      radius: 20,
      fontSize: 19,
      iconOnly: false
    });
    const hasFs = Boolean(fsBtnSample);

    const boxW = Math.min(460, width - 32);
    const targetH = hasFs ? 495 : 440;
    const boxH = Math.min(targetH, height - 32);
    const s = boxH / targetH;
    const btnW = Math.min(290, boxW - 56);
    const btnH = Math.round(52 * Math.max(0.82, s));
    const step = Math.round(68 * Math.max(0.82, s));

    const box = this.add.graphics();
    box.fillStyle(0xfffdf6, 1);
    box.fillRoundedRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH, 30);
    box.lineStyle(6, 0xc97a2b, 1);
    box.strokeRoundedRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH, 30);

    const title = this.add.text(cx, cy - boxH / 2 + 44 * s, '⏸️  PERMAINAN DIJEDA', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${Math.round(26 * Math.max(0.82, s))}px`,
      fontStyle: 'bold',
      color: '#d35400'
    }).setOrigin(0.5);

    let btnY = cy - boxH / 2 + 108 * s;

    const btnResume = createCartoonButton(this, {
      x: cx, y: btnY, width: btnW, height: btnH,
      label: '▶  LANJUTKAN',
      fillTop: 0x6ee03b, fillBottom: 0x35a112, strokeColor: 0x1d5c07, shadowColor: 0x1d5c07, fontSize: 21,
      onClick: () => this.resumeGameplay()
    });
    btnY += step;

    const btnRestart = createCartoonButton(this, {
      x: cx, y: btnY, width: btnW, height: btnH,
      label: '🔄  ULANGI LEVEL',
      fillTop: 0x48dbfb, fillBottom: 0x0abde3, strokeColor: 0x084c61, shadowColor: 0x084c61, fontSize: 20,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { levelNumber: this.levelNumber });
      }
    });
    btnY += step;

    const btnMap = createCartoonButton(this, {
      x: cx, y: btnY, width: btnW, height: btnH,
      label: '🗺️  WORLD MAP',
      fillTop: 0xffb338, fillBottom: 0xe66b0b, strokeColor: 0x612b02, shadowColor: 0x612b02, fontSize: 20,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId: this.worldId });
      }
    });
    btnY += step;

    const btnMenu = createCartoonButton(this, {
      x: cx, y: btnY, width: btnW, height: btnH,
      label: '🏠  MENU UTAMA',
      fillTop: 0xff7675, fillBottom: 0xd63031, strokeColor: 0x5c0e0e, shadowColor: 0x5c0e0e, fontSize: 20,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        this.scene.start('MenuScene');
      }
    });

    this.modalContainer.add([dimmer, box, title, btnResume, btnRestart, btnMap, btnMenu]);

    if (fsBtnSample) {
      btnY += step;
      fsBtnSample.setPosition(cx, btnY);
      this.modalContainer.add(fsBtnSample);
    }
  }

  showWinModal(res, skipStarAnim = false) {
    this.hasModal = true;
    this.activeModal = { type: 'win', res };
    const { width, height } = this.scale;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x0b1728, 0.74).setInteractive();
    const cx = width / 2;
    const cy = height / 2;

    const cardW = Math.min(580, width - 32);
    const cardH = Math.min(510, height - 36);
    const s = cardH / 510;

    const card = this.add.graphics();
    card.fillStyle(0xfffdf6, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 32);
    card.lineStyle(6, 0xffb338, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 32);

    const isFinal50 = res.levelNumber >= 50;
    const enteringNewWorld = res.levelNumber % 10 === 0 && !isFinal50;
    const nextWorldName = enteringNewWorld ? WORLDS[res.worldId]?.name : '';

    const headerTxt = this.add.text(
      cx,
      cy - 200 * s,
      isFinal50
        ? '🏆 SELAMAT! 50 LEVEL TAMAT! 🏆'
        : enteringNewWorld
        ? `🎉 DUNIA ${res.worldId} SELESAI!\nMENUJU ${nextWorldName.toUpperCase()}!`
        : `🎉 LEVEL ${res.levelNumber} SELESAI! 🎉`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: `${Math.round((enteringNewWorld ? 20 : 25) * Math.min(1, cardW / 540))}px`,
        fontStyle: 'bold',
        color: '#e67e22',
        align: 'center',
        wordWrap: { width: cardW - 44 }
      }
    ).setOrigin(0.5);

    this.modalContainer.add([dimmer, card, headerTxt]);

    for (let i = 1; i <= 3; i++) {
      const earned = i <= res.stars;
      const targetScale = earned ? 1.28 * s : 0.96 * s;
      const st = this.add.image(cx + (i - 2) * Math.min(86, cardW * 0.16), cy - 120 * s, 'star_sheet', earned ? 0 : 1)
        .setScale(skipStarAnim ? targetScale : 0);
      this.modalContainer.add(st);
      if (!skipStarAnim) {
        this.tweens.add({
          targets: st,
          scale: targetScale,
          duration: 340,
          delay: i * 160,
          ease: 'Back.easeOut'
        });
      }
    }

    const statsLine = this.add.text(
      cx,
      cy - 44 * s,
      `🪙 Koin: ${res.coins}/${res.totalCoins}  •  ⏱️ Waktu: ${res.elapsedSec}d  •  🏅 Skor: ${res.score}`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: `${Math.round(17 * Math.min(1, cardW / 520))}px`,
        fontStyle: 'bold',
        color: '#2d3436',
        align: 'center',
        wordWrap: { width: cardW - 36 }
      }
    ).setOrigin(0.5);

    const missionLine = this.add.text(
      cx,
      cy - 6 * s,
      res.missionDone
        ? `✅ Misi Bonus Selesai: ${res.missionDesc}`
        : `🎯 Misi Bonus (Opsional): ${res.missionDesc}`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: `${Math.round(15 * Math.min(1, cardW / 520))}px`,
        fontStyle: 'bold',
        color: res.missionDone ? '#009432' : '#636e72',
        align: 'center',
        wordWrap: { width: cardW - 40 }
      }
    ).setOrigin(0.5);

    this.modalContainer.add([statsLine, missionLine]);

    if (res.newAchievements && res.newAchievements.length > 0) {
      const achToast = this.add.text(
        cx,
        cy + 26 * s,
        `🏅 Achievement Terbuka: ${res.newAchievements.map((a) => a.title).join(', ')}!`,
        {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#8e44ad',
          align: 'center',
          wordWrap: { width: cardW - 40 }
        }
      ).setOrigin(0.5);
      this.modalContainer.add(achToast);
    }

    const nextLevel = Math.min(50, res.levelNumber + 1);
    const nextWorldId = Math.ceil(nextLevel / 10);

    const nextBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 90 * s,
      width: Math.min(340, cardW - 48),
      height: Math.round(58 * Math.max(0.84, s)),
      label: isFinal50 ? '🏆  RAYAKAN DI MENU KOLEKSI' : `▶  LANJUT LEVEL ${nextLevel}`,
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: cardW < 440 ? 19 : 22,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        if (isFinal50) {
          this.scene.start('CollectionScene');
        } else {
          this.scene.start('GameScene', { levelNumber: nextLevel });
        }
      }
    });

    const subBtnW = Math.min(215, (cardW - 56) / 2);
    const subGap = subBtnW / 2 + 10;

    const replayBtn = createCartoonButton(this, {
      x: cx - subGap,
      y: cy + 172 * s,
      width: subBtnW,
      height: Math.round(50 * Math.max(0.84, s)),
      label: '🔄 ULANGI',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: cardW < 440 ? 17 : 19,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { levelNumber: res.levelNumber });
      }
    });

    const mapBtn = createCartoonButton(this, {
      x: cx + subGap,
      y: cy + 172 * s,
      width: subBtnW,
      height: Math.round(50 * Math.max(0.84, s)),
      label: '🗺️ WORLD MAP',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: cardW < 440 ? 16 : 19,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId: nextWorldId });
      }
    });

    this.modalContainer.add([nextBtn, replayBtn, mapBtn]);
  }

  showGameOverModal(res) {
    this.hasModal = true;
    this.activeModal = { type: 'gameover', res };
    const { levelNumber, worldId, score } = res;
    const { width, height } = this.scale;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x140d1f, 0.74).setInteractive();
    const cx = width / 2;
    const cy = height / 2;

    const cardW = Math.min(490, width - 32);
    const cardH = Math.min(400, height - 36);
    const s = cardH / 400;

    const card = this.add.graphics();
    card.fillStyle(0xfffdf6, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 32);
    card.lineStyle(6, 0xff7675, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 32);

    const face = this.add.image(cx, cy - 128 * s, 'kiko_face', 2).setScale(1.1 * s);
    const title = this.add.text(cx, cy - 62 * s, 'Yah, Nyawa Kiko Habis!', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${Math.round(26 * Math.min(1, cardW / 440))}px`,
      fontStyle: 'bold',
      color: '#d63031',
      align: 'center',
      wordWrap: { width: cardW - 40 }
    }).setOrigin(0.5);

    const sub = this.add.text(cx, cy - 22 * s, `Ayo semangat lagi! Skor kamu: ${score}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${Math.round(18 * Math.min(1, cardW / 440))}px`,
      color: '#57606f',
      align: 'center',
      wordWrap: { width: cardW - 40 }
    }).setOrigin(0.5);

    const btnW = Math.min(280, cardW - 56);
    const retryBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 48 * s,
      width: btnW,
      height: Math.round(56 * Math.max(0.84, s)),
      label: '🔄  COBA LAGI',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 22,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { levelNumber });
      }
    });

    const mapBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 124 * s,
      width: btnW,
      height: Math.round(52 * Math.max(0.84, s)),
      label: '🗺️  WORLD MAP',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 20,
      onClick: () => {
        this.activeModal = null;
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId });
      }
    });

    this.modalContainer.add([dimmer, card, face, title, sub, retryBtn, mapBtn]);
  }
}
