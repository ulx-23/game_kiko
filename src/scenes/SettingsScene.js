import Phaser from 'phaser';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText } from '../systems/UIHelper.js';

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
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(240, 15, 25, 45);

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x27496d, 0x27496d, 0x142850, 0x0c7b93, 1);
    bg.fillRect(0, 0, width, height);

    // Center Card
    const cardW = Math.min(780, width - 64);
    const cardH = 580;
    const cx = width / 2;
    const cy = height / 2 + 12;

    const card = this.add.graphics();
    card.fillStyle(0xfffdf6, 0.97);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 32);
    card.lineStyle(6, 0xc97a2b, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 32);

    // Header
    this.add.text(cx, cy - cardH / 2 + 44, '⚙️  PENGATURAN PERMAINAN', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#d35400',
      stroke: '#fff',
      strokeThickness: 2
    }).setOrigin(0.5);

    createCartoonButton(this, {
      x: 108,
      y: 48,
      width: 170,
      height: 52,
      radius: 22,
      label: '⬅ KEMBALI',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 20,
      onClick: () => fadeToScene(this, this.returnScene, this.returnData)
    });

    this.uiContainer = this.add.container(0, 0);
    this.renderControls(cx, cy);
  }

  renderControls(cx, cy) {
    this.uiContainer.removeAll(true);
    const settings = SaveManager.getSettings();

    // 1. Mute Toggle Row
    this.addRowLabel(cx - 290, cy - 175, 'Status Suara:');
    const muteBtn = createCartoonButton(this, {
      x: cx + 135,
      y: cy - 175,
      width: 250,
      height: 50,
      radius: 22,
      label: settings.muted ? '🔇  SUARA MATI' : '🔊  SUARA AKTIF',
      fillTop: settings.muted ? 0xff7675 : 0x6ee03b,
      fillBottom: settings.muted ? 0xd63031 : 0x35a112,
      strokeColor: settings.muted ? 0x5c0e0e : 0x1d5c07,
      shadowColor: settings.muted ? 0x5c0e0e : 0x1d5c07,
      fontSize: 19,
      onClick: () => {
        AudioManager.toggleMute();
        this.renderControls(cx, cy);
      }
    });
    this.uiContainer.add(muteBtn);

    // 2. Music Volume Controls
    this.addRowLabel(cx - 290, cy - 100, `Volume Musik (${Math.round(settings.musicVolume * 100)}%):`);
    this.createVolumeStepper(cx + 135, cy - 100, settings.musicVolume, (nextVal) => {
      AudioManager.setMusicVolume(nextVal);
      this.renderControls(cx, cy);
    });

    // 3. SFX Volume Controls
    this.addRowLabel(cx - 290, cy - 25, `Volume Efek Suara (${Math.round(settings.sfxVolume * 100)}%):`);
    this.createVolumeStepper(cx + 135, cy - 25, settings.sfxVolume, (nextVal) => {
      AudioManager.setSfxVolume(nextVal);
      AudioManager.playCoin();
      this.renderControls(cx, cy);
    });

    // 4. On-screen Touch Controls Mode
    const modeLabels = {
      auto: '📱 Otomatis (HP)',
      always: '🎮 Selalu Tampil',
      off: '💻 Sembunyikan'
    };
    this.addRowLabel(cx - 290, cy + 50, 'Tombol Kontrol Layar:');
    const touchBtn = createCartoonButton(this, {
      x: cx + 135,
      y: cy + 50,
      width: 250,
      height: 50,
      radius: 22,
      label: modeLabels[settings.touchControls] || modeLabels.auto,
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 18,
      onClick: () => {
        const order = ['auto', 'always', 'off'];
        const next = order[(order.indexOf(settings.touchControls) + 1) % order.length];
        SaveManager.updateSettings({ touchControls: next });
        this.renderControls(cx, cy);
      }
    });
    this.uiContainer.add(touchBtn);

    // 5. Controls Cheat-sheet Box
    const helpBox = this.add.graphics();
    helpBox.fillStyle(0xfff3cd, 1);
    helpBox.fillRoundedRect(cx - 310, cy + 100, 620, 82, 18);
    helpBox.lineStyle(2.5, 0xf6b93b, 1);
    helpBox.strokeRoundedRect(cx - 310, cy + 100, 620, 82, 18);

    const helpTxt = this.add.text(
      cx,
      cy + 141,
      'Panduan Bermain:\nKomputer: Panah ◀ ▶ (atau A/D) Bergerak • Spasi (atau ▲/W) Lompat • Esc Pause\nHP / Tablet: Gunakan tombol Kiri, Kanan, dan Lompat di layar bawah.',
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        color: '#5c3c10',
        align: 'center',
        lineSpacing: 4
      }
    ).setOrigin(0.5);
    this.uiContainer.add([helpBox, helpTxt]);

    // 6. Reset Save Progress Button (with safety confirmation)
    const resetBtn = createCartoonButton(this, {
      x: cx,
      y: cy + 230,
      width: 310,
      height: 48,
      radius: 20,
      label: this.confirmReset ? '⚠️ KLIK LAGI UNTUK HAPUS' : '🗑️ RESET PROGRES PEMAIN',
      fillTop: this.confirmReset ? 0xff3f34 : 0xffa826,
      fillBottom: this.confirmReset ? 0xc23616 : 0xd35400,
      strokeColor: 0x5c1907,
      shadowColor: 0x5c1907,
      fontSize: 17,
      onClick: () => {
        if (!this.confirmReset) {
          this.confirmReset = true;
          this.renderControls(cx, cy);
        } else {
          SaveManager.resetProgress();
          this.confirmReset = false;
          createFloatingText(this, cx, cy + 185, 'Progres berhasil di-reset!', '#4cd137', 22);
          this.renderControls(cx, cy);
        }
      }
    });
    this.uiContainer.add(resetBtn);
  }

  addRowLabel(x, y, text) {
    const lbl = this.add.text(x, y, text, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#2d3436'
    }).setOrigin(0, 0.5);
    this.uiContainer.add(lbl);
  }

  createVolumeStepper(centerX, y, currentVal, onChange) {
    const minus = createCartoonButton(this, {
      x: centerX - 102,
      y,
      width: 52,
      height: 46,
      radius: 16,
      label: '−',
      fillTop: 0xffb338,
      fillBottom: 0xe66b0b,
      strokeColor: 0x612b02,
      shadowColor: 0x612b02,
      fontSize: 26,
      onClick: () => onChange(Math.round(Math.max(0, currentVal - 0.2) * 10) / 10)
    });

    const barBg = this.add.graphics();
    barBg.fillStyle(0xdfe6e9, 1);
    barBg.fillRoundedRect(centerX - 66, y - 12, 132, 24, 12);
    barBg.fillStyle(0x4cd137, 1);
    if (currentVal > 0.02) {
      barBg.fillRoundedRect(centerX - 66, y - 12, Math.max(20, 132 * currentVal), 24, 12);
    }
    barBg.lineStyle(2.5, 0x2d3436, 0.5);
    barBg.strokeRoundedRect(centerX - 66, y - 12, 132, 24, 12);

    const plus = createCartoonButton(this, {
      x: centerX + 102,
      y,
      width: 52,
      height: 46,
      radius: 16,
      label: '+',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 26,
      onClick: () => onChange(Math.round(Math.min(1, currentVal + 0.2) * 10) / 10)
    });

    this.uiContainer.add([minus, barBg, plus]);
  }
}
