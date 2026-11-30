import Phaser from 'phaser';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import {
  createCartoonButton,
  createFullscreenButton,
  fadeToScene,
  createFloatingText,
  bindSceneResize
} from '../systems/UIHelper.js';
import { getSafeInsets, isFullscreenAvailable } from '../systems/ResponsiveHelper.js';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('SettingsScene');
  }

  init(data) {
    this.returnScene = data?.returnScene || 'MenuScene';
    this.returnData = data?.returnData || {};
    this.confirmReset = false;
  }

  create() {
    this._isTransitioning = false;
    this.cameras.main.fadeIn(240, 15, 25, 45);

    this.bg = this.add.graphics();
    this.uiContainer = this.add.container(0, 0);

    this.renderLayout();
    bindSceneResize(this, () => this.renderLayout());
  }

  renderLayout() {
    const { width, height } = this.scale;
    const safe = getSafeInsets(this);
    const leftPad = Math.max(16, safe.left + 12);
    const rightPad = Math.max(16, safe.right + 12);
    const topPad = Math.max(14, safe.top + 10);
    const bottomPad = Math.max(14, safe.bottom + 10);

    this.bg.clear();
    this.bg.fillGradientStyle(0x27496d, 0x27496d, 0x142850, 0x0c7b93, 1);
    this.bg.fillRect(0, 0, width, height);

    this.uiContainer.removeAll(true);

    const backBtn = createCartoonButton(this, {
      x: leftPad + 78,
      y: topPad + 26,
      width: 156,
      height: 50,
      radius: 22,
      label: '⬅ KEMBALI',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 19,
      onClick: () => fadeToScene(this, this.returnScene, this.returnData)
    });
    this.uiContainer.add(backBtn);

    const hasFs = isFullscreenAvailable(this);
    const usableW = width - leftPad - rightPad;
    const cardW = Math.min(780, usableW);
    const cardTopMin = topPad + 64;
    const maxCardH = Math.max(430, height - cardTopMin - bottomPad);
    const targetCardH = hasFs ? 620 : 570;
    const cardH = Math.min(targetCardH, maxCardH);
    const cx = width / 2;
    const cy = cardTopMin + cardH / 2;
    const s = cardH / targetCardH;
    const isNarrow = cardW < 600;

    const card = this.add.graphics();
    card.fillStyle(0xfffdf6, 0.97);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 30);
    card.lineStyle(6, 0xc97a2b, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 30);
    this.uiContainer.add(card);

    const title = this.add.text(cx, cy - cardH / 2 + 40 * s, '⚙️  PENGATURAN PERMAINAN', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: `${Math.round((isNarrow ? 23 : 29) * Math.max(0.84, s))}px`,
      fontStyle: 'bold',
      color: '#d35400',
      stroke: '#fff',
      strokeThickness: 2
    }).setOrigin(0.5);
    this.uiContainer.add(title);

    const settings = SaveManager.getSettings();
    const labelX = cx - cardW / 2 + (isNarrow ? 22 : 44);
    const ctrlW = isNarrow ? Math.min(205, cardW * 0.44) : 250;
    const ctrlX = cx + cardW / 2 - (isNarrow ? 22 : 44) - ctrlW / 2;
    const rowStep = (hasFs ? 62 : 70) * s;
    let ry = cy - cardH / 2 + 100 * s;

    // 1. Mute Toggle Row
    this.addRowLabel(labelX, ry, 'Status Suara:', isNarrow);
    const muteBtn = createCartoonButton(this, {
      x: ctrlX,
      y: ry,
      width: ctrlW,
      height: Math.round(46 * Math.max(0.84, s)),
      radius: 20,
      label: settings.muted ? '🔇 SUARA MATI' : '🔊 SUARA AKTIF',
      fillTop: settings.muted ? 0xff7675 : 0x6ee03b,
      fillBottom: settings.muted ? 0xd63031 : 0x35a112,
      strokeColor: settings.muted ? 0x5c0e0e : 0x1d5c07,
      shadowColor: settings.muted ? 0x5c0e0e : 0x1d5c07,
      fontSize: isNarrow ? 16 : 19,
      onClick: () => {
        AudioManager.toggleMute();
        this.renderLayout();
      }
    });
    this.uiContainer.add(muteBtn);
    ry += rowStep;

    // 2. Music Volume
    this.addRowLabel(labelX, ry, `Musik (${Math.round(settings.musicVolume * 100)}%):`, isNarrow);
    this.createVolumeStepper(ctrlX, ry, ctrlW, s, settings.musicVolume, (nextVal) => {
      AudioManager.setMusicVolume(nextVal);
      this.renderLayout();
    });
    ry += rowStep;

    // 3. SFX Volume
    this.addRowLabel(labelX, ry, `Efek Suara (${Math.round(settings.sfxVolume * 100)}%):`, isNarrow);
    this.createVolumeStepper(ctrlX, ry, ctrlW, s, settings.sfxVolume, (nextVal) => {
      AudioManager.setSfxVolume(nextVal);
      AudioManager.playCoin();
      this.renderLayout();
    });
    ry += rowStep;

    // 4. Touch Controls Mode
    const modeLabels = {
      auto: '📱 Otomatis (HP)',
      always: '🎮 Selalu Tampil',
      off: '💻 Sembunyikan'
    };
    this.addRowLabel(labelX, ry, 'Kontrol Layar:', isNarrow);
    const touchBtn = createCartoonButton(this, {
      x: ctrlX,
      y: ry,
      width: ctrlW,
      height: Math.round(46 * Math.max(0.84, s)),
      radius: 20,
      label: modeLabels[settings.touchControls] || modeLabels.auto,
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: isNarrow ? 15 : 18,
      onClick: () => {
        const order = ['auto', 'always', 'off'];
        const next = order[(order.indexOf(settings.touchControls) + 1) % order.length];
        SaveManager.updateSettings({ touchControls: next });
        this.renderLayout();
      }
    });
    this.uiContainer.add(touchBtn);
    ry += rowStep;

    // 5. Fullscreen Toggle Row (when browser supports Fullscreen API)
    if (hasFs) {
      this.addRowLabel(labelX, ry, 'Mode Layar:', isNarrow);
      const fsBtn = createFullscreenButton(this, {
        x: ctrlX,
        y: ry,
        width: ctrlW,
        height: Math.round(46 * Math.max(0.84, s)),
        radius: 20,
        fontSize: isNarrow ? 15 : 18,
        iconOnly: false
      });
      if (fsBtn) this.uiContainer.add(fsBtn);
      ry += rowStep;
    }

    // 6. Controls Cheat-sheet Box
    const helpW = cardW - (isNarrow ? 36 : 80);
    const helpH = Math.round(84 * Math.max(0.82, s));
    const helpY = ry + 6 * s;
    const helpBox = this.add.graphics();
    helpBox.fillStyle(0xfff3cd, 1);
    helpBox.fillRoundedRect(cx - helpW / 2, helpY, helpW, helpH, 16);
    helpBox.lineStyle(2.5, 0xf6b93b, 1);
    helpBox.strokeRoundedRect(cx - helpW / 2, helpY, helpW, helpH, 16);

    const helpTxt = this.add.text(
      cx,
      helpY + helpH / 2,
      'Panduan Bermain:\nKomputer: Panah ◀ ▶ (atau A/D) • Spasi (▲/W) Lompat • Esc Pause\nHP / Tablet: Gunakan joystick kiri & tombol Lompat di bawah layar.',
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: isNarrow ? '13px' : '15px',
        color: '#5c3c10',
        align: 'center',
        lineSpacing: 3,
        wordWrap: { width: helpW - 24 }
      }
    ).setOrigin(0.5);
    this.uiContainer.add([helpBox, helpTxt]);

    // 7. Reset Save Progress Button
    const resetBtn = createCartoonButton(this, {
      x: cx,
      y: cy + cardH / 2 - 42 * s,
      width: Math.min(310, cardW - 48),
      height: Math.round(46 * Math.max(0.84, s)),
      radius: 20,
      label: this.confirmReset ? '⚠️ KLIK LAGI UNTUK HAPUS' : '🗑️ RESET PROGRES PEMAIN',
      fillTop: this.confirmReset ? 0xff3f34 : 0xffa826,
      fillBottom: this.confirmReset ? 0xc23616 : 0xd35400,
      strokeColor: 0x5c1907,
      shadowColor: 0x5c1907,
      fontSize: isNarrow ? 15 : 17,
      onClick: () => {
        if (!this.confirmReset) {
          this.confirmReset = true;
          this.renderLayout();
        } else {
          SaveManager.resetProgress();
          this.confirmReset = false;
          createFloatingText(this, cx, cy + cardH / 2 - 90 * s, 'Progres berhasil di-reset!', '#4cd137', 22);
          this.renderLayout();
        }
      }
    });
    this.uiContainer.add(resetBtn);
  }

  addRowLabel(x, y, text, isNarrow) {
    const lbl = this.add.text(x, y, text, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: isNarrow ? '17px' : '20px',
      fontStyle: 'bold',
      color: '#2d3436'
    }).setOrigin(0, 0.5);
    this.uiContainer.add(lbl);
  }

  createVolumeStepper(centerX, y, totalW, s, currentVal, onChange) {
    const btnSize = Math.round(44 * Math.max(0.85, s));
    const barW = Math.max(76, totalW - btnSize * 2 - 22);
    const offset = barW / 2 + btnSize / 2 + 8;

    const minus = createCartoonButton(this, {
      x: centerX - offset,
      y,
      width: btnSize,
      height: Math.round(44 * Math.max(0.84, s)),
      radius: 15,
      label: '−',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 24,
      onClick: () => onChange(Math.round(Math.max(0, currentVal - 0.2) * 10) / 10)
    });

    const barBg = this.add.graphics();
    barBg.fillStyle(0xdfe6e9, 1);
    barBg.fillRoundedRect(centerX - barW / 2, y - 11, barW, 22, 11);
    barBg.fillStyle(0x4cd137, 1);
    if (currentVal > 0.02) {
      barBg.fillRoundedRect(centerX - barW / 2, y - 11, Math.max(18, barW * currentVal), 22, 11);
    }
    barBg.lineStyle(2.5, 0x2d3436, 0.5);
    barBg.strokeRoundedRect(centerX - barW / 2, y - 11, barW, 22, 11);

    const plus = createCartoonButton(this, {
      x: centerX + offset,
      y,
      width: btnSize,
      height: Math.round(44 * Math.max(0.84, s)),
      radius: 15,
      label: '+',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 24,
      onClick: () => onChange(Math.round(Math.min(1, currentVal + 0.2) * 10) / 10)
    });

    this.uiContainer.add([minus, barBg, plus]);
  }
}
