import Phaser from 'phaser';
import { SaveManager } from './SaveManager.js';
import { AudioManager } from './AudioManager.js';
import { createCartoonButton, createFullscreenButton } from './UIHelper.js';
import { getSafeInsets, isTouchDevice, isFullscreenAvailable } from './ResponsiveHelper.js';

/**
 * UIManager — Handles responsive mobile/desktop HUD, Virtual Joystick,
 * Jump Touch Button, Boss Health Bar, Active Power-Up Timers, and Mission Status.
 */
export class UIManager {
  constructor(uiScene, gameScene, initData) {
    this.scene = uiScene;
    this.gameScene = gameScene;
    this.initData = initData;

    this.hudRoot = this.scene.add.container(0, 0).setDepth(50);
    this.touchRoot = this.scene.add.container(0, 0).setDepth(200);
    this.powerUpContainer = null;
    this.bossBarContainer = null;

    this.joyHalo = null;
    this.joyBase = null;
    this.joyThumb = null;
    this.jumpPad = null;
    this.touchMetrics = null;
    this.pointerListenersBound = false;
    this.activeJoyPointerId = null;
    this.activeJumpPointerId = null;

    this.lastStats = {
      lives: initData.maxLives || 3,
      coins: 0,
      totalCoins: 0,
      liveStars: 0,
      score: 0,
      elapsedSec: 0,
      missionDone: false,
      faceFrame: 0
    };
    this.lastPowerUps = [];
    this.lastBossInfo = { visible: false, name: '', hp: 0, maxHp: 1 };
  }

  buildHUD() {
    this.hudRoot.removeAll(true);
    this.touchRoot.removeAll(true);

    const { width, height } = this.scene.scale;
    const safe = getSafeInsets(this.scene);
    const leftPad = Math.max(12, safe.left + 10);
    const rightPad = Math.max(12, safe.right + 10);
    const topPad = Math.max(10, safe.top + 8);
    const bottomPad = Math.max(0, safe.bottom);
    const usableW = Math.max(300, width - leftPad - rightPad);

    const maxLives = this.initData.maxLives || 3;
    const showFs = isFullscreenAvailable(this.scene);
    const isCompactBtns = usableW < 900;

    // 1. Top-Right Utility Cluster: Fullscreen (if available), Mute, Pause
    let cursorRightX = width - rightPad;
    const btnH = isCompactBtns ? 48 : 54;
    const btnY = topPad + btnH / 2;

    const pauseW = isCompactBtns ? 56 : 74;
    this.pauseBtn = createCartoonButton(this.scene, {
      x: cursorRightX - pauseW / 2,
      y: btnY,
      width: pauseW,
      height: btnH,
      radius: isCompactBtns ? 18 : 22,
      label: '❚❚',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: isCompactBtns ? 19 : 22,
      onClick: () => this.scene.togglePause()
    });
    this.hudRoot.add(this.pauseBtn);
    cursorRightX -= pauseW + 8;

    const muteW = isCompactBtns ? 50 : 64;
    this.muteBtn = createCartoonButton(this.scene, {
      x: cursorRightX - muteW / 2,
      y: btnY,
      width: muteW,
      height: btnH,
      radius: isCompactBtns ? 18 : 22,
      label: AudioManager.muted ? '🔇' : '🔊',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: isCompactBtns ? 19 : 22,
      onClick: () => {
        const m = AudioManager.toggleMute();
        this.muteBtn.setLabel(m ? '🔇' : '🔊');
      }
    });
    this.hudRoot.add(this.muteBtn);
    cursorRightX -= muteW + 8;

    if (showFs) {
      const fsW = isCompactBtns ? 48 : 58;
      this.fsBtn = createFullscreenButton(this.scene, {
        x: cursorRightX - fsW / 2,
        y: btnY,
        width: fsW,
        height: btnH,
        radius: isCompactBtns ? 18 : 22,
        fontSize: isCompactBtns ? 19 : 22,
        iconOnly: true
      });
      if (this.fsBtn) {
        this.hudRoot.add(this.fsBtn);
        cursorRightX -= fsW + 8;
      }
    }

    const availTopW = cursorRightX - leftPad - 4;
    const isStackedMode = availTopW < 540;
    const isMediumMode = !isStackedMode && availTopW < 740;

    // 2. Top-Left Main Capsule: Kiko Portrait + Hearts + Coins + 3 Star Meter
    const leftCapH = isStackedMode ? 52 : isMediumMode ? 56 : 62;
    const leftCapW = isStackedMode
      ? Math.max(300, availTopW)
      : isMediumMode
      ? Math.min(395, availTopW - 215)
      : Math.min(456, 330 + maxLives * 28);

    const hudBg = this.scene.add.graphics();
    hudBg.fillStyle(0x10253b, 0.84);
    hudBg.fillRoundedRect(leftPad, topPad, leftCapW, leftCapH, leftCapH / 2);
    hudBg.lineStyle(3.5, 0xffffff, 0.86);
    hudBg.strokeRoundedRect(leftPad, topPad, leftCapW, leftCapH, leftCapH / 2);
    this.hudRoot.add(hudBg);

    const capCy = topPad + leftCapH / 2;
    const compactScale = isStackedMode ? Math.min(1, leftCapW / 355) : isMediumMode ? 0.9 : 1;

    this.kikoFace = this.scene.add.sprite(leftPad + 30 * compactScale, capCy, 'kiko_face', 0)
      .setScale(0.72 * compactScale);
    this.hudRoot.add(this.kikoFace);

    const heartStartX = leftPad + 66 * compactScale;
    const heartStep = (isStackedMode ? 23 : 28) * compactScale;
    this.heartIcons = [];
    for (let i = 0; i < maxLives; i++) {
      const h = this.scene.add.image(heartStartX + i * heartStep, capCy, 'heart_item')
        .setScale(0.58 * compactScale);
      this.heartIcons.push(h);
      this.hudRoot.add(h);
    }

    const coinStartX = heartStartX + maxLives * heartStep + 14 * compactScale;
    this.hudCoinIcon = this.scene.add.sprite(coinStartX, capCy, 'coin_sheet', 0)
      .setScale(0.65 * compactScale)
      .play('coin-spin');
    this.coinTxt = this.scene.add.text(coinStartX + 18 * compactScale, capCy, '0/0', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${Math.round(18 * Math.max(0.86, compactScale))}px`,
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#2b1603',
      strokeThickness: 4
    }).setOrigin(0, 0.5);
    this.hudRoot.add([this.hudCoinIcon, this.coinTxt]);

    const starStartX = leftPad + leftCapW - 78 * compactScale;
    const starStep = 28 * compactScale;
    this.starIcons = [];
    for (let s = 0; s < 3; s++) {
      const st = this.scene.add.image(starStartX + s * starStep, capCy, 'star_sheet', 1)
        .setScale(0.5 * compactScale);
      this.starIcons.push(st);
      this.hudRoot.add(st);
    }

    // 3. Level, Timer & Score Capsule (Side-by-side on wide/medium, Row 2 bar on narrow portrait!)
    let nextRowY = topPad + leftCapH + 8;

    if (!isStackedMode) {
      const gapStart = leftPad + leftCapW + 12;
      const gapEnd = cursorRightX - 8;
      const centerW = Math.min(260, Math.max(195, gapEnd - gapStart));
      const idealCx = width / 2 + 20;
      const centerX = Phaser.Math.Clamp(idealCx, gapStart + centerW / 2, gapEnd - centerW / 2);

      const centerPill = this.scene.add.graphics();
      centerPill.fillStyle(0x10253b, 0.82);
      centerPill.fillRoundedRect(centerX - centerW / 2, topPad, centerW, leftCapH, leftCapH / 2 - 2);
      centerPill.lineStyle(2.5, 0xffffff, 0.78);
      centerPill.strokeRoundedRect(centerX - centerW / 2, topPad, centerW, leftCapH, leftCapH / 2 - 2);
      this.hudRoot.add(centerPill);

      this.levelBadgeTxt = this.scene.add.text(
        centerX,
        topPad + leftCapH * 0.3,
        `LEVEL ${this.initData.levelNumber} • ⏱️ 00:00`,
        {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: isMediumMode ? '13px' : '15px',
          fontStyle: 'bold',
          color: '#7ef0e8'
        }
      ).setOrigin(0.5);

      this.scoreTxt = this.scene.add.text(centerX, topPad + leftCapH * 0.68, 'Skor: 0', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: isMediumMode ? '17px' : '20px',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5);
      this.hudRoot.add([this.levelBadgeTxt, this.scoreTxt]);
    } else {
      const barH = 34;
      const centerPill = this.scene.add.graphics();
      centerPill.fillStyle(0x10253b, 0.8);
      centerPill.fillRoundedRect(leftPad, nextRowY, usableW, barH, 17);
      centerPill.lineStyle(2, 0xffffff, 0.65);
      centerPill.strokeRoundedRect(leftPad, nextRowY, usableW, barH, 17);
      this.hudRoot.add(centerPill);

      this.levelBadgeTxt = this.scene.add.text(
        leftPad + 16,
        nextRowY + barH / 2,
        `LEVEL ${this.initData.levelNumber} • ⏱️ 00:00`,
        {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#7ef0e8'
        }
      ).setOrigin(0, 0.5);

      this.scoreTxt = this.scene.add.text(width - rightPad - 16, nextRowY + barH / 2, 'Skor: 0', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(1, 0.5);
      this.hudRoot.add([this.levelBadgeTxt, this.scoreTxt]);
      nextRowY += barH + 6;
    }

    // 4. Mission Sub-Pill
    if (this.initData.mission) {
      const missionW = isStackedMode ? usableW : Math.min(340, usableW * 0.48);
      const mPill = this.scene.add.graphics();
      mPill.fillStyle(0x10253b, 0.68);
      mPill.fillRoundedRect(leftPad, nextRowY, missionW, 28, 14);
      this.missionTxt = this.scene.add.text(leftPad + 12, nextRowY + 14, `🎯 Misi: ${this.initData.mission.desc}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '13px',
        color: '#fff3b0',
        wordWrap: { width: missionW - 24 }
      }).setOrigin(0, 0.5);
      this.hudRoot.add([mPill, this.missionTxt]);
      nextRowY += 36;
    } else {
      this.missionTxt = null;
    }

    // 5. Active Power-Up Badges Container
    this.powerUpContainer = this.scene.add.container(leftPad + 2, nextRowY);
    this.hudRoot.add(this.powerUpContainer);

    // 6. Boss Health Bar (Centered cleanly below HUD)
    const bossBarW = Math.min(430, usableW - 16);
    const bossBarY = isStackedMode ? nextRowY + 24 : topPad + leftCapH + 40;
    this.bossBarW = bossBarW;
    this.bossBarContainer = this.scene.add.container(width / 2, bossBarY).setVisible(false);
    const bBox = this.scene.add.graphics();
    bBox.fillStyle(0x2c0714, 0.9);
    bBox.fillRoundedRect(-bossBarW / 2, -21, bossBarW, 42, 20);
    bBox.lineStyle(3.5, 0xffd32a, 1);
    bBox.strokeRoundedRect(-bossBarW / 2, -21, bossBarW, 42, 20);
    this.bossFill = this.scene.add.graphics();
    this.bossNameTxt = this.scene.add.text(0, -1, 'BOSS', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: bossBarW < 340 ? '15px' : '18px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#2c0714',
      strokeThickness: 4
    }).setOrigin(0.5);
    this.bossBarContainer.add([bBox, this.bossFill, this.bossNameTxt]);
    this.hudRoot.add(this.bossBarContainer);

    // 7. Virtual Joystick & Jump Button
    this.buildVirtualJoystickAndTouchButtons(width, height, safe, bottomPad);

    // Re-apply cached state after rebuild
    this.updateHUD(this.lastStats);
    this.updatePowerUps(this.lastPowerUps);
    this.updateBossBar(this.lastBossInfo);
  }

  buildVirtualJoystickAndTouchButtons(width, height, safe, bottomPad) {
    const mode = SaveManager.getSettings().touchControls;
    const touchCapable = isTouchDevice(this.scene);

    if (!(mode === 'always' || (mode === 'auto' && touchCapable))) {
      this.touchMetrics = null;
      this.joyHalo = null;
      this.joyBase = null;
      this.joyThumb = null;
      this.jumpPad = null;
      this.activeJoyPointerId = null;
      this.activeJumpPointerId = null;
      this.gameScene.playerController?.setVirtualInput({ moveX: 0, left: false, right: false, jump: false });
      return;
    }

    const isPortrait = height > width;
    const rect = this.scene.game?.canvas?.getBoundingClientRect?.();
    const bounds = this.scene.scale.canvasBounds;
    const cssW = (rect && rect.width > 0 ? rect.width : bounds?.width) || window.innerWidth || width;
    const cssH = (rect && rect.height > 0 ? rect.height : bounds?.height) || window.innerHeight || height;
    const pxToLogical = Math.max(width / Math.max(1, cssW), height / Math.max(1, cssH));
    const minCss = Math.min(cssW, cssH);

    // Responsive large mobile analog & jump pad scaled to actual phone dimensions
    const targetCssJoyRadius = isPortrait
      ? Phaser.Math.Clamp(minCss * 0.165, 58, 76)
      : Phaser.Math.Clamp(minCss * 0.155, 56, 74);

    const joyRadius = Math.round(Phaser.Math.Clamp(targetCssJoyRadius * pxToLogical, 74, 112));
    const thumbRadius = Math.round(joyRadius * 0.44);
    const jumpRadius = Math.round(joyRadius * 0.9);
    const maxTravel = Math.round(joyRadius - thumbRadius * 0.42);

    const padXLeft = Math.max(18, safe.left + 14);
    const padXRight = Math.max(18, safe.right + 14);
    const padBottom = Math.max(18, bottomPad + 14);

    const joyBaseX = padXLeft + joyRadius + Math.round(joyRadius * 0.14);
    const joyBaseY = height - padBottom - joyRadius - Math.round(joyRadius * 0.08);
    const jumpX = width - padXRight - jumpRadius - Math.round(joyRadius * 0.14);
    const jumpY = height - padBottom - jumpRadius - Math.round(joyRadius * 0.08);

    this.touchMetrics = {
      width,
      height,
      hudGuardY: Math.max(84, safe.top + 80),
      joyBaseX,
      joyBaseY,
      joyRadius,
      thumbRadius,
      maxTravel,
      joyGrabRadius: Math.round(joyRadius * 1.7),
      jumpX,
      jumpY,
      jumpRadius,
      jumpHitRadius: Math.round(jumpRadius * 1.48)
    };

    // Soft outer touch-zone halo + crisp analog ring + directional cues
    this.joyHalo = this.scene.add.circle(joyBaseX, joyBaseY, Math.round(joyRadius * 1.15), 0x7ef0e8, 0.12)
      .setStrokeStyle(2, 0x7ef0e8, 0.25);

    this.joyBase = this.scene.add.circle(joyBaseX, joyBaseY, joyRadius, 0x10253b, 0.44)
      .setStrokeStyle(4.5, 0x7ef0e8, 0.8);

    const arrowOffset = Math.round(joyRadius * 0.68);
    const arrowStyle = {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${Math.max(16, Math.round(joyRadius * 0.23))}px`,
      fontStyle: 'bold',
      color: '#bfefff'
    };
    const leftCue = this.scene.add.text(joyBaseX - arrowOffset, joyBaseY, '◀', arrowStyle)
      .setOrigin(0.5)
      .setAlpha(0.62);
    const rightCue = this.scene.add.text(joyBaseX + arrowOffset, joyBaseY, '▶', arrowStyle)
      .setOrigin(0.5)
      .setAlpha(0.62);

    this.joyThumb = this.scene.add.circle(joyBaseX, joyBaseY, thumbRadius, 0x48dbfb, 0.88)
      .setStrokeStyle(4, 0xffffff, 0.96);

    this.jumpPad = this.scene.add.container(jumpX, jumpY).setAlpha(0.78);
    const jHalo = this.scene.add.circle(0, 0, Math.round(jumpRadius * 1.14), 0x7effa1, 0.14);
    const jCircle = this.scene.add.circle(0, 0, jumpRadius, 0x4cd137, 0.88).setStrokeStyle(4.5, 0xffffff, 0.96);
    const jTxt = this.scene.add.text(0, 0, '▲\nLOMPAT', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${Math.max(17, Math.round(jumpRadius * 0.26))}px`,
      fontStyle: 'bold',
      align: 'center',
      color: '#ffffff',
      stroke: '#144524',
      strokeThickness: 4.5
    }).setOrigin(0.5);
    this.jumpPad.add([jHalo, jCircle, jTxt]);

    this.touchRoot.add([this.joyHalo, this.joyBase, leftCue, rightCue, this.joyThumb, this.jumpPad]);

    if (!this.pointerListenersBound) {
      this.pointerListenersBound = true;

      const getActivePointers = () => {
        const list = this.scene.input.manager?.pointers || [];
        return list.filter((p) => p && p.isDown);
      };

      const findPointerById = (id) => {
        if (id === null || id === undefined) return null;
        return getActivePointers().find((p) => p.id === id) || null;
      };

      const applyTouchOutput = () => {
        const m = this.touchMetrics;
        if (!m || !this.joyThumb || !this.jumpPad) return;

        if (this.scene.isPaused || this.scene.hasModal) {
          this.activeJoyPointerId = null;
          this.activeJumpPointerId = null;
          this.joyThumb.setPosition(m.joyBaseX, m.joyBaseY);
          this.joyBase.setFillStyle(0x10253b, 0.44);
          this.jumpPad.setAlpha(0.78);
          this.gameScene.playerController?.setVirtualInput({ moveX: 0, left: false, right: false, jump: false });
          return;
        }

        const joyPtr = findPointerById(this.activeJoyPointerId);
        if (!joyPtr) this.activeJoyPointerId = null;

        const jumpPtr = findPointerById(this.activeJumpPointerId);
        if (!jumpPtr) this.activeJumpPointerId = null;

        let moveX = 0;
        if (joyPtr) {
          const dx = joyPtr.x - m.joyBaseX;
          const dy = joyPtr.y - m.joyBaseY;
          const dist = Math.hypot(dx, dy);
          const clampedDist = Math.min(m.maxTravel, dist);
          const angle = Math.atan2(dy, dx);
          this.joyThumb.setPosition(
            m.joyBaseX + Math.cos(angle) * clampedDist,
            m.joyBaseY + Math.sin(angle) * clampedDist
          );
          this.joyBase.setFillStyle(0x163859, 0.64);

          const rawX = Phaser.Math.Clamp(dx / Math.max(1, m.maxTravel), -1, 1);
          const absRaw = Math.abs(rawX);
          if (absRaw > 0.12) {
            moveX = Math.sign(rawX) * Math.min(1, (absRaw - 0.12) / 0.48);
          }
        } else {
          this.joyThumb.setPosition(m.joyBaseX, m.joyBaseY);
          this.joyBase.setFillStyle(0x10253b, 0.44);
        }

        const jumpDown = Boolean(jumpPtr);
        this.jumpPad.setAlpha(jumpDown ? 1 : 0.78);
        this.jumpPad.setScale(jumpDown ? 0.94 : 1);

        this.gameScene.playerController?.setVirtualInput({
          moveX,
          left: moveX < -0.14,
          right: moveX > 0.14,
          jump: jumpDown
        });
      };

      const onDown = (p) => {
        AudioManager.init();
        const m = this.touchMetrics;
        if (!m || !p || this.scene.isPaused || this.scene.hasModal) {
          applyTouchOutput();
          return;
        }

        // Ignore taps inside the top HUD button zone
        if (p.y >= m.hudGuardY) {
          const distJoy = Phaser.Math.Distance.Between(p.x, p.y, m.joyBaseX, m.joyBaseY);
          const distJump = Phaser.Math.Distance.Between(p.x, p.y, m.jumpX, m.jumpY);

          const inLeftControlZone =
            p.x < m.width * 0.48 && (distJoy <= m.joyGrabRadius || p.y >= m.joyBaseY - m.joyRadius * 1.8);
          const inRightJumpZone =
            distJump <= m.jumpHitRadius || (p.x >= m.width * 0.52 && p.y >= m.jumpY - m.jumpRadius * 1.7);

          if (inLeftControlZone && this.activeJoyPointerId === null) {
            this.activeJoyPointerId = p.id;
          } else if (inRightJumpZone && this.activeJumpPointerId === null) {
            this.activeJumpPointerId = p.id;
          }
        }

        applyTouchOutput();
      };

      const onUpOrOut = (p) => {
        if (p) {
          if (p.id === this.activeJoyPointerId) this.activeJoyPointerId = null;
          if (p.id === this.activeJumpPointerId) this.activeJumpPointerId = null;
        }
        applyTouchOutput();
      };

      const onGameOut = () => {
        this.activeJoyPointerId = null;
        this.activeJumpPointerId = null;
        applyTouchOutput();
      };

      this.scene.input.on('pointerdown', onDown);
      this.scene.input.on('pointermove', applyTouchOutput);
      this.scene.input.on('pointerup', onUpOrOut);
      this.scene.input.on('pointerupoutside', onUpOrOut);
      this.scene.input.on('gameout', onGameOut);

      this.scene.events.once('shutdown', () => {
        this.scene.input.off('pointerdown', onDown);
        this.scene.input.off('pointermove', applyTouchOutput);
        this.scene.input.off('pointerup', onUpOrOut);
        this.scene.input.off('pointerupoutside', onUpOrOut);
        this.scene.input.off('gameout', onGameOut);
      });
    }
  }

  handleResize() {
    this.buildHUD();
  }

  updateHUD(stats) {
    if (!stats) return;
    this.lastStats = { ...this.lastStats, ...stats };

    if (this.coinTxt) this.coinTxt.setText(`${stats.coins}/${stats.totalCoins}`);
    if (this.scoreTxt) this.scoreTxt.setText(`Skor: ${stats.score}`);

    const mins = String(Math.floor((stats.elapsedSec || 0) / 60)).padStart(2, '0');
    const secs = String((stats.elapsedSec || 0) % 60).padStart(2, '0');
    if (this.levelBadgeTxt) {
      this.levelBadgeTxt.setText(`LEVEL ${this.initData.levelNumber} • ⏱️ ${mins}:${secs}`);
    }

    if (this.missionTxt && stats.missionDone) {
      this.missionTxt.setText(`✅ Misi Selesai: ${this.initData.mission.desc}`);
      this.missionTxt.setColor('#7effa1');
    }

    if (this.heartIcons) {
      this.heartIcons.forEach((h, idx) => {
        if (idx < stats.lives) h.clearTint().setAlpha(1);
        else h.setTint(0x2f3640).setAlpha(0.42);
      });
    }

    if (this.starIcons) {
      this.starIcons.forEach((st, idx) => {
        st.setFrame(idx < stats.liveStars ? 0 : 1);
      });
    }

    if (this.kikoFace) {
      this.kikoFace.setFrame(stats.faceFrame || 0);
      if (stats.faceFrame !== 0) {
        if (this.faceTimer) this.faceTimer.remove(false);
        this.faceTimer = this.scene.time.delayedCall(650, () => {
          if (this.kikoFace && this.kikoFace.active) this.kikoFace.setFrame(0);
        });
      }
    }
  }

  updatePowerUps(activeList = []) {
    this.lastPowerUps = activeList;
    if (!this.powerUpContainer) return;
    this.powerUpContainer.removeAll(true);
    activeList.forEach((p, idx) => {
      const y = idx * 38;
      const bg = this.scene.add.graphics();
      bg.fillStyle(0x10253b, 0.78);
      bg.fillRoundedRect(0, y, 146, 32, 16);
      bg.fillStyle(0x4cd137, 0.9);
      bg.fillRoundedRect(36, y + 9, Math.max(10, 98 * p.ratio), 14, 7);
      const icon = this.scene.add.image(19, y + 16, p.iconKey).setScale(0.46);
      this.powerUpContainer.add([bg, icon]);
    });
  }

  updateBossBar(info = { visible: false, name: '', hp: 0, maxHp: 1 }) {
    this.lastBossInfo = info;
    if (!this.bossBarContainer) return;
    this.bossBarContainer.setVisible(Boolean(info.visible));
    if (!info.visible) return;
    const barW = this.bossBarW || 430;
    this.bossNameTxt.setText(`👑 ${info.name} (${info.hp}/${info.maxHp})`);
    this.bossFill.clear();
    const ratio = Math.max(0, info.hp / Math.max(1, info.maxHp));
    this.bossFill.fillStyle(0xff4757, 1);
    if (ratio > 0) {
      this.bossFill.fillRoundedRect(-(barW - 16) / 2, -14, Math.max(24, (barW - 16) * ratio), 28, 13);
    }
  }
}
