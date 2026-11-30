import Phaser from 'phaser';
import { SaveManager } from './SaveManager.js';
import { AudioManager } from './AudioManager.js';
import { createCartoonButton } from './UIHelper.js';

/**
 * UIManager — Handles professional mobile-grade HUD, Android Virtual Joystick,
 * Big Jump & Action Touch Buttons, Boss Health Bar, Active Power-Up Timers,
 * Mission Status, and Achievement Toast Notifications!
 */
export class UIManager {
  constructor(uiScene, gameScene, initData) {
    this.scene = uiScene;
    this.gameScene = gameScene;
    this.initData = initData;

    this.joyActivePointer = null;
    this.jumpActivePointer = null;
    this.powerUpContainer = null;
    this.bossBarContainer = null;
  }

  buildHUD() {
    const { width, height } = this.scene.scale;
    const maxLives = this.initData.maxLives || 3;

    // 1. Top-Left Main Capsule: Kiko Portrait + Hearts + Coins + 3 Star Meter
    const hudBg = this.scene.add.graphics();
    hudBg.fillStyle(0x10253b, 0.84);
    hudBg.fillRoundedRect(16, 12, 456, 62, 31);
    hudBg.lineStyle(3.5, 0xffffff, 0.86);
    hudBg.strokeRoundedRect(16, 12, 456, 62, 31);

    this.kikoFace = this.scene.add.sprite(48, 43, 'kiko_face', 0).setScale(0.74);

    this.heartIcons = [];
    for (let i = 0; i < maxLives; i++) {
      const h = this.scene.add.image(96 + i * 28, 43, 'heart_item').setScale(0.6);
      this.heartIcons.push(h);
    }

    const coinStartX = 104 + maxLives * 28 + 14;
    this.hudCoinIcon = this.scene.add.sprite(coinStartX, 43, 'coin_sheet', 0).setScale(0.68).play('coin-spin');
    this.coinTxt = this.scene.add.text(coinStartX + 20, 43, '0/0', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#2b1603',
      strokeThickness: 4
    }).setOrigin(0, 0.5);

    const starStartX = coinStartX + 96;
    this.starIcons = [];
    for (let s = 0; s < 3; s++) {
      const st = this.scene.add.image(starStartX + s * 30, 43, 'star_sheet', 1).setScale(0.52);
      this.starIcons.push(st);
    }

    // 2. Top-Center Level, Timer & Score Capsule (clean gap from left capsule!)
    const centerX = width / 2 + 45;
    const centerPill = this.scene.add.graphics();
    centerPill.fillStyle(0x10253b, 0.82);
    centerPill.fillRoundedRect(centerX - 130, 12, 260, 62, 28);
    centerPill.lineStyle(2.5, 0xffffff, 0.78);
    centerPill.strokeRoundedRect(centerX - 130, 12, 260, 62, 28);

    this.levelBadgeTxt = this.scene.add.text(
      centerX,
      28,
      `LEVEL ${this.initData.levelNumber} • ⏱️ 00:00`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#7ef0e8'
      }
    ).setOrigin(0.5);

    this.scoreTxt = this.scene.add.text(centerX, 52, 'Skor: 0', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Mission sub-pill under top-left
    if (this.initData.mission) {
      const mPill = this.scene.add.graphics();
      mPill.fillStyle(0x10253b, 0.65);
      mPill.fillRoundedRect(20, 82, 340, 30, 15);
      this.missionTxt = this.scene.add.text(34, 97, `🎯 Misi: ${this.initData.mission.desc}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '13px',
        color: '#fff3b0'
      }).setOrigin(0, 0.5);
    }

    // 3. Active Power-Up Badges Container
    this.powerUpContainer = this.scene.add.container(24, 122);

    // 4. Boss Health Bar (Hidden until Boss spawns)
    this.bossBarContainer = this.scene.add.container(width / 2, 108).setVisible(false);
    const bBox = this.scene.add.graphics();
    bBox.fillStyle(0x2c0714, 0.9);
    bBox.fillRoundedRect(-220, -22, 440, 44, 20);
    bBox.lineStyle(3.5, 0xffd32a, 1);
    bBox.strokeRoundedRect(-220, -22, 440, 44, 20);
    this.bossFill = this.scene.add.graphics();
    this.bossNameTxt = this.scene.add.text(0, -1, 'BOSS', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#2c0714',
      strokeThickness: 4
    }).setOrigin(0.5);
    this.bossBarContainer.add([bBox, this.bossFill, this.bossNameTxt]);

    // 5. Top-Right Mute & Big Pause Buttons
    this.muteBtn = createCartoonButton(this.scene, {
      x: width - 144,
      y: 44,
      width: 66,
      height: 56,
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

    this.pauseBtn = createCartoonButton(this.scene, {
      x: width - 58,
      y: 44,
      width: 78,
      height: 56,
      radius: 24,
      label: '❚❚',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 22,
      onClick: () => this.scene.togglePause()
    });

    this.buildVirtualJoystickAndTouchButtons(width, height);
  }

  buildVirtualJoystickAndTouchButtons(width, height) {
    const mode = SaveManager.getSettings().touchControls;
    const isTouchDevice =
      this.scene.sys.game.device.input.touch ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth <= 960;

    if (!(mode === 'always' || (mode === 'auto' && isTouchDevice))) return;

    // Left Thumb: Responsive Virtual Joystick (positioned low-left, semi-transparent so hazards stay visible!)
    const joyBaseX = 118;
    const joyBaseY = height - 102;
    const joyRadius = 58;

    this.joyBase = this.scene.add.circle(joyBaseX, joyBaseY, joyRadius, 0x10253b, 0.38)
      .setStrokeStyle(4, 0x7ef0e8, 0.72)
      .setDepth(200);
    this.joyThumb = this.scene.add.circle(joyBaseX, joyBaseY, 28, 0x48dbfb, 0.82)
      .setStrokeStyle(3, 0xffffff, 0.95)
      .setDepth(201);

    // Right Thumb: Big Jump Button (supports Double Jump!)
    const jumpX = width - 106;
    const jumpY = height - 98;
    this.jumpPad = this.scene.add.container(jumpX, jumpY).setAlpha(0.72).setDepth(200);
    const jCircle = this.scene.add.circle(0, 0, 58, 0x4cd137, 0.85).setStrokeStyle(4, 0xffffff, 0.95);
    const jTxt = this.scene.add.text(0, 0, '▲\nLOMPAT', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '17px',
      fontStyle: 'bold',
      align: 'center',
      color: '#ffffff',
      stroke: '#144524',
      strokeThickness: 4
    }).setOrigin(0.5);
    this.jumpPad.add([jCircle, jTxt]);

    const syncPointers = () => {
      if (this.scene.isPaused || this.scene.hasModal) {
        this.joyThumb.setPosition(joyBaseX, joyBaseY);
        this.gameScene.playerController?.setVirtualInput({ moveX: 0, left: false, right: false, jump: false });
        return;
      }

      const pointers = [this.scene.input.pointer1, this.scene.input.pointer2, this.scene.input.mousePointer];
      let moveX = 0;
      let jumpDown = false;
      let joyFound = false;

      for (const p of pointers) {
        if (!p || !p.isDown) continue;
        // Left half controls virtual joystick
        const distJoy = Phaser.Math.Distance.Between(p.x, p.y, joyBaseX, joyBaseY);
        if (distJoy <= 135 && p.x < width * 0.45) {
          joyFound = true;
          const clampedDist = Math.min(joyRadius - 8, distJoy);
          const angle = Math.atan2(p.y - joyBaseY, p.x - joyBaseX);
          this.joyThumb.setPosition(
            joyBaseX + Math.cos(angle) * clampedDist,
            joyBaseY + Math.sin(angle) * clampedDist
          );
          moveX = (Math.cos(angle) * clampedDist) / (joyRadius - 8);
        }

        // Right Jump Pad
        if (Phaser.Math.Distance.Between(p.x, p.y, jumpX, jumpY) <= 82) {
          jumpDown = true;
        }
      }

      if (!joyFound) {
        this.joyThumb.setPosition(joyBaseX, joyBaseY);
      }
      this.jumpPad.setAlpha(jumpDown ? 0.98 : 0.72);
      this.gameScene.playerController?.setVirtualInput({
        moveX,
        left: moveX < -0.22,
        right: moveX > 0.22,
        jump: jumpDown
      });
    };

    this.scene.input.on('pointerdown', () => {
      AudioManager.init();
      syncPointers();
    });
    this.scene.input.on('pointermove', syncPointers);
    this.scene.input.on('pointerup', syncPointers);
  }

  updateHUD(stats) {
    this.coinTxt.setText(`${stats.coins}/${stats.totalCoins}`);
    this.scoreTxt.setText(`Skor: ${stats.score}`);

    const mins = String(Math.floor(stats.elapsedSec / 60)).padStart(2, '0');
    const secs = String(stats.elapsedSec % 60).padStart(2, '0');
    this.levelBadgeTxt.setText(`LEVEL ${this.initData.levelNumber} • ⏱️ ${mins}:${secs}`);

    if (this.missionTxt && stats.missionDone) {
      this.missionTxt.setText(`✅ Misi Selesai: ${this.initData.mission.desc}`);
      this.missionTxt.setColor('#7effa1');
    }

    this.heartIcons.forEach((h, idx) => {
      if (idx < stats.lives) h.clearTint().setAlpha(1);
      else h.setTint(0x2f3640).setAlpha(0.42);
    });

    this.starIcons.forEach((st, idx) => {
      st.setFrame(idx < stats.liveStars ? 0 : 1);
    });

    this.kikoFace.setFrame(stats.faceFrame || 0);
    if (stats.faceFrame !== 0) {
      if (this.faceTimer) this.faceTimer.remove(false);
      this.faceTimer = this.scene.time.delayedCall(650, () => {
        if (this.kikoFace.active) this.kikoFace.setFrame(0);
      });
    }
  }

  updatePowerUps(activeList = []) {
    if (!this.powerUpContainer) return;
    this.powerUpContainer.removeAll(true);
    activeList.forEach((p, idx) => {
      const y = idx * 42;
      const bg = this.scene.add.graphics();
      bg.fillStyle(0x10253b, 0.78);
      bg.fillRoundedRect(0, y, 150, 34, 16);
      bg.fillStyle(0x4cd137, 0.9);
      bg.fillRoundedRect(38, y + 10, Math.max(10, 100 * p.ratio), 14, 7);
      const icon = this.scene.add.image(20, y + 17, p.iconKey).setScale(0.48);
      this.powerUpContainer.add([bg, icon]);
    });
  }

  updateBossBar({ visible, name, hp, maxHp }) {
    this.bossBarContainer.setVisible(visible);
    if (!visible) return;
    this.bossNameTxt.setText(`👑 ${name} (${hp}/${maxHp})`);
    this.bossFill.clear();
    const ratio = Math.max(0, hp / Math.max(1, maxHp));
    this.bossFill.fillStyle(0xff4757, 1);
    if (ratio > 0) {
      this.bossFill.fillRoundedRect(-212, -15, Math.max(24, 424 * ratio), 30, 14);
    }
  }
}
