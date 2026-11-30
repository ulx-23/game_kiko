import Phaser from 'phaser';
import { UIManager } from '../systems/UIManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { WORLDS } from '../config/worlds.js';
import { createCartoonButton } from '../systems/UIHelper.js';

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

    this.events.once('shutdown', () => {
      this.gameScene.events.off('hud-update', onHud);
      this.gameScene.events.off('powerup-hud', onPowerUps);
      this.gameScene.events.off('boss-hud', onBoss);
      this.gameScene.events.off('level-win', onWin);
      this.gameScene.events.off('game-over', onOver);
    });
  }

  showLevelIntroBanner(width) {
    const banner = this.add.container(width / 2, 165).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(this.initData.isBoss ? 0x6e1423 : 0x8c521e, 0.94);
    bg.fillRoundedRect(-250, -36, 500, 72, 22);
    bg.lineStyle(4, 0xffe047, 1);
    bg.strokeRoundedRect(-250, -36, 500, 72, 22);

    const t1 = this.add.text(
      0,
      -12,
      `${(this.initData.worldName || '').toUpperCase()} • LEVEL ${this.levelNumber}/50`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffe047'
      }
    ).setOrigin(0.5);

    const t2 = this.add.text(0, 14, this.initData.title || '', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    banner.add([bg, t1, t2]);
    this.tweens.add({
      targets: banner,
      alpha: 1,
      y: 152,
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

    const title = this.add.text(cx, cy - 166, '⏸️  PERMAINAN DIJEDA', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '27px',
      fontStyle: 'bold',
      color: '#d35400'
    }).setOrigin(0.5);

    const btnResume = createCartoonButton(this, {
      x: cx, y: cy - 86, width: 290, height: 56,
      label: '▶  LANJUTKAN',
      fillTop: 0x6ee03b, fillBottom: 0x35a112, strokeColor: 0x1d5c07, shadowColor: 0x1d5c07, fontSize: 22,
      onClick: () => this.resumeGameplay()
    });

    const btnRestart = createCartoonButton(this, {
      x: cx, y: cy - 12, width: 290, height: 56,
      label: '🔄  ULANGI LEVEL',
      fillTop: 0x48dbfb, fillBottom: 0x0abde3, strokeColor: 0x084c61, shadowColor: 0x084c61, fontSize: 21,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { levelNumber: this.levelNumber });
      }
    });

    const btnMap = createCartoonButton(this, {
      x: cx, y: cy + 62, width: 290, height: 56,
      label: '🗺️  WORLD MAP',
      fillTop: 0xffb338, fillBottom: 0xe66b0b, strokeColor: 0x612b02, shadowColor: 0x612b02, fontSize: 21,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId: this.worldId });
      }
    });

    const btnMenu = createCartoonButton(this, {
      x: cx, y: cy + 136, width: 290, height: 56,
      label: '🏠  MENU UTAMA',
      fillTop: 0xff7675, fillBottom: 0xd63031, strokeColor: 0x5c0e0e, shadowColor: 0x5c0e0e, fontSize: 21,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('MenuScene');
      }
    });

    this.modalContainer.add([dimmer, box, title, btnResume, btnRestart, btnMap, btnMenu]);
  }

  showWinModal(res) {
    this.hasModal = true;
    const { width, height } = this.scale;
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const dimmer = this.add.rectangle(width / 2, height / 2, width, height, 0x0b1728, 0.74).setInteractive();
    const cx = width / 2;
    const cy = height / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfffdf6, 1);
    card.fillRoundedRect(cx - 290, cy - 255, 580, 510, 34);
    card.lineStyle(6, 0xffb338, 1);
    card.strokeRoundedRect(cx - 290, cy - 255, 580, 510, 34);

    const isFinal50 = res.levelNumber >= 50;
    const enteringNewWorld = res.levelNumber % 10 === 0 && !isFinal50;
    const nextWorldName = enteringNewWorld ? WORLDS[res.worldId]?.name : '';

    const headerTxt = this.add.text(
      cx,
      cy - 205,
      isFinal50
        ? '🏆 SELAMAT! 50 LEVEL TAMAT! 🏆'
        : enteringNewWorld
        ? `🎉 DUNIA ${res.worldId} SELESAI! MENUJU ${nextWorldName.toUpperCase()}!`
        : `🎉 LEVEL ${res.levelNumber} SELESAI! 🎉`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: enteringNewWorld ? '21px' : '26px',
        fontStyle: 'bold',
        color: '#e67e22'
      }
    ).setOrigin(0.5);

    this.modalContainer.add([dimmer, card, headerTxt]);

    for (let s = 1; s <= 3; s++) {
      const earned = s <= res.stars;
      const st = this.add.image(cx + (s - 2) * 86, cy - 128, 'star_sheet', earned ? 0 : 1).setScale(0);
      this.modalContainer.add(st);
      this.tweens.add({
        targets: st,
        scale: earned ? 1.32 : 1.0,
        duration: 340,
        delay: s * 160,
        ease: 'Back.easeOut'
      });
    }

    const statsLine = this.add.text(
      cx,
      cy - 50,
      `🪙 Koin: ${res.coins}/${res.totalCoins}   •   ⏱️ Waktu: ${res.elapsedSec}d   •   🏅 Skor: ${res.score}`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#2d3436'
      }
    ).setOrigin(0.5);

    const missionLine = this.add.text(
      cx,
      cy - 16,
      res.missionDone
        ? `✅ Misi Bonus Selesai: ${res.missionDesc}`
        : `🎯 Misi Bonus (Opsional): ${res.missionDesc}`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: res.missionDone ? '#009432' : '#636e72'
      }
    ).setOrigin(0.5);

    this.modalContainer.add([statsLine, missionLine]);

    if (res.newAchievements && res.newAchievements.length > 0) {
      const achToast = this.add.text(
        cx,
        cy + 16,
        `🏅 Achievement Terbuka: ${res.newAchievements.map((a) => a.title).join(', ')}!`,
        {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#8e44ad'
        }
      ).setOrigin(0.5);
      this.modalContainer.add(achToast);
    }

    const nextLevel = Math.min(50, res.levelNumber + 1);
    const nextWorldId = Math.ceil(nextLevel / 10);

    const nextBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 88,
      width: 340,
      height: 60,
      label: isFinal50 ? '🏆  RAYAKAN DI MENU KOLEKSI' : `▶  LANJUT LEVEL ${nextLevel}`,
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 22,
      onClick: () => {
        this.scene.stop('GameScene');
        if (isFinal50) {
          this.scene.start('CollectionScene');
        } else {
          this.scene.start('GameScene', { levelNumber: nextLevel });
        }
      }
    });

    const replayBtn = createCartoonButton(this, {
      x: cx - 120,
      y: cy + 174,
      width: 215,
      height: 52,
      label: '🔄 ULANGI',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 19,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('GameScene', { levelNumber: res.levelNumber });
      }
    });

    const mapBtn = createCartoonButton(this, {
      x: cx + 120,
      y: cy + 174,
      width: 215,
      height: 52,
      label: '🗺️ WORLD MAP',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 19,
      onClick: () => {
        this.scene.stop('GameScene');
        this.scene.start('LevelSelectScene', { worldId: nextWorldId });
      }
    });

    this.modalContainer.add([nextBtn, replayBtn, mapBtn]);
  }

  showGameOverModal({ levelNumber, worldId, score }) {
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

    const sub = this.add.text(cx, cy - 24, `Ayo semangat lagi! Skor kamu: ${score}`, {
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
        this.scene.start('GameScene', { levelNumber });
      }
    });

    const mapBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 124,
      width: 280,
      height: 52,
      label: '🗺️  WORLD MAP',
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
