import Phaser from 'phaser';
import { WORLDS } from '../config/worlds.js';
import { LevelManager } from '../systems/LevelManager.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText } from '../systems/UIHelper.js';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  init(data) {
    const activeWorld = Math.ceil((SaveManager.data.unlockedLevel || 1) / 10);
    this.selectedWorldId = data?.worldId || activeWorld;
  }

  create() {
    this._isTransitioning = false;
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(260, 15, 25, 45);
    AudioManager.playMusic('menu');

    // Ocean Archipelago Background
    const ocean = this.add.graphics();
    ocean.fillGradientStyle(0x1995ff, 0x1995ff, 0x006ca5, 0x00b4d8, 1);
    ocean.fillRect(0, 0, width, height);

    for (let i = 0; i < 14; i++) {
      const rx = 80 + (i * 197) % (width - 160);
      const ry = 85 + (i * 129) % (height - 140);
      const wave = this.add.ellipse(rx, ry, 72, 10, 0xffffff, 0.15);
      this.tweens.add({ targets: wave, scaleX: 1.25, alpha: 0.05, duration: 1600 + (i % 4) * 280, yoyo: true, repeat: -1 });
    }

    // Header
    const headerBg = this.add.graphics();
    headerBg.fillStyle(0x8c521e, 1);
    headerBg.fillRoundedRect(width / 2 - 235, 10, 470, 56, 22);
    headerBg.lineStyle(5, 0x3b1d04, 1);
    headerBg.strokeRoundedRect(width / 2 - 235, 10, 470, 56, 22);

    this.add.text(width / 2, 38, '🗺️  WORLD MAP — 50 LEVEL', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 6
    }).setOrigin(0.5);

    createCartoonButton(this, {
      x: 102,
      y: 38,
      width: 160,
      height: 48,
      radius: 22,
      label: '⬅ MENU',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 20,
      onClick: () => fadeToScene(this, 'MenuScene')
    });

    // Top-right Stars & Coins Pill
    const statsPill = this.add.graphics();
    statsPill.fillStyle(0x102a43, 0.82);
    statsPill.fillRoundedRect(width - 285, 14, 265, 48, 24);
    statsPill.lineStyle(3, 0xffffff, 0.8);
    statsPill.strokeRoundedRect(width - 285, 14, 265, 48, 24);

    this.add.sprite(width - 254, 38, 'coin_sheet').setScale(0.7).play('coin-spin');
    this.add.text(width - 228, 38, `${SaveManager.getCoins()}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);

    this.add.image(width - 142, 38, 'star_sheet', 0).setScale(0.62);
    this.add.text(width - 115, 38, `${SaveManager.getTotalStars()}/150`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0, 0.5);

    // 5 Clickable World Islands across Top Strip
    const islandPositions = [
      { x: width * 0.14, y: 158 },
      { x: width * 0.32, y: 138 },
      { x: width * 0.50, y: 158 },
      { x: width * 0.68, y: 138 },
      { x: width * 0.86, y: 158 }
    ];

    const routeGraphics = this.add.graphics();
    for (let i = 0; i < islandPositions.length - 1; i++) {
      const a = islandPositions[i];
      const b = islandPositions[i + 1];
      for (let s = 1; s < 8; s++) {
        const px = Phaser.Math.Linear(a.x, b.x, s / 8);
        const py = Phaser.Math.Linear(a.y + 8, b.y + 8, s / 8);
        routeGraphics.fillStyle(0xfff275, 0.88);
        routeGraphics.fillCircle(px, py, 4);
      }
    }

    this.islandNodes = [];
    WORLDS.forEach((world, idx) => {
      const pos = islandPositions[idx];
      const firstLvl = (world.id - 1) * 10 + 1;
      const worldUnlocked = SaveManager.isLevelUnlocked(firstLvl);

      const container = this.add.container(pos.x, pos.y);
      const ring = this.add.graphics();
      const islandImg = this.add.image(0, 0, `island_${world.id}`).setScale(0.74);
      if (!worldUnlocked) islandImg.setTint(0x95a5a6);

      const badge = this.add.circle(0, -42, 17, worldUnlocked ? world.badgeColor : 0x7f8c8d).setStrokeStyle(3, 0xffffff);
      const badgeTxt = this.add.text(0, -42, `${world.id}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1e272e',
        strokeThickness: 3.5
      }).setOrigin(0.5);

      const nameTxt = this.add.text(0, 50, world.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b2545',
        strokeThickness: 4.5
      }).setOrigin(0.5);

      const wStars = SaveManager.getWorldStars(world.id);
      const starsTxt = this.add.text(0, 69, worldUnlocked ? `★ ${wStars}/30` : '🔒 Terkunci', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: worldUnlocked ? '#ffe047' : '#dfe6e9',
        stroke: '#0b2545',
        strokeThickness: 3.5
      }).setOrigin(0.5);

      container.add([ring, islandImg, badge, badgeTxt, nameTxt, starsTxt]);
      container.setSize(180, 130);
      container.setInteractive({ useHandCursor: true });

      container.on('pointerdown', () => {
        AudioManager.playClick();
        this.selectedWorldId = world.id;
        this.refreshWorldLevels(true);
      });

      this.islandNodes.push({ world, ring, container });
    });

    this.detailContainer = this.add.container(0, 0);
    this.refreshWorldLevels(false);
  }

  refreshWorldLevels(animateTransition = false) {
    const { width, height } = this.scale;
    this.detailContainer.removeAll(true);

    this.islandNodes.forEach(({ world, ring, container }) => {
      ring.clear();
      if (world.id === this.selectedWorldId) {
        ring.lineStyle(4.5, 0xffe047, 1);
        ring.fillStyle(0xffe047, 0.24);
        ring.fillEllipse(0, 6, 174, 92);
        ring.strokeEllipse(0, 6, 174, 92);
        container.setScale(1.06);
      } else {
        container.setScale(0.95);
      }
    });

    const world = WORLDS[this.selectedWorldId - 1];
    const panelW = Math.min(1160, width - 48);
    const panelH = 448;
    const panelX = width / 2;
    const panelY = height - panelH / 2 - 14;

    const card = this.add.graphics();
    card.fillStyle(0xfff9eb, 0.97);
    card.fillRoundedRect(panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 30);
    card.lineStyle(6, 0x8c521e, 1);
    card.strokeRoundedRect(panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 30);

    const banner = this.add.graphics();
    banner.fillStyle(world.badgeColor, 1);
    banner.fillRoundedRect(panelX - panelW / 2 + 22, panelY - panelH / 2 + 16, panelW - 44, 62, 18);
    banner.lineStyle(3, world.buttonStroke, 1);
    banner.strokeRoundedRect(panelX - panelW / 2 + 22, panelY - panelH / 2 + 16, panelW - 44, 62, 18);

    const wTitle = this.add.text(
      panelX,
      panelY - panelH / 2 + 36,
      `DUNIA ${world.id}: ${world.name.toUpperCase()} (LEVEL ${world.levelRange[0]}–${world.levelRange[1]})`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#24150b',
        strokeThickness: 5
      }
    ).setOrigin(0.5);

    const wDesc = this.add.text(panelX, panelY - panelH / 2 + 61, world.description, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '14px',
      color: '#fffef2',
      stroke: '#24150b',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.detailContainer.add([card, banner, wTitle, wDesc]);

    // Winding 10-Level Adventure Trail (Row 1: L1..L5 left-to-right, Row 2: L6..L10 left-to-right)
    const cols = 5;
    const gapX = Math.min(208, (panelW - 140) / 4.3);
    const row1Y = panelY - 48;
    const row2Y = panelY + 124;

    const trail = this.add.graphics();
    trail.lineStyle(7, 0xd9a066, 0.9);
    trail.lineBetween(panelX - gapX * 2, row1Y, panelX + gapX * 2, row1Y);
    trail.lineBetween(panelX + gapX * 2, row1Y, panelX - gapX * 2, row2Y);
    trail.lineBetween(panelX - gapX * 2, row2Y, panelX + gapX * 2, row2Y);
    this.detailContainer.add(trail);

    const startLvl = world.levelRange[0];
    for (let i = 0; i < 10; i++) {
      const levelNumber = startLvl + i;
      const bp = LevelManager.getBlueprint(levelNumber);
      const unlocked = SaveManager.isLevelUnlocked(levelNumber);
      const stat = SaveManager.getLevelStat(levelNumber);
      const isActiveFrontier = levelNumber === SaveManager.data.unlockedLevel;

      const col = i % cols;
      const row = Math.floor(i / cols);
      const nx = panelX + (col - 2) * gapX;
      const ny = row === 0 ? row1Y : row2Y;

      const node = this.add.container(nx, ny);
      const boxW = 186;
      const boxH = 148;

      // Active level glowing aura!
      if (isActiveFrontier) {
        const glow = this.add.image(0, 0, 'particle_glow').setScale(4.6).setTint(0x6ee03b).setAlpha(0.55);
        this.tweens.add({ targets: glow, scale: 5.4, alpha: 0.85, duration: 750, yoyo: true, repeat: -1 });
        node.add(glow);
      }

      const nBg = this.add.graphics();
      nBg.fillStyle(unlocked ? (bp.isBoss ? 0xfff0f0 : 0xffffff) : 0xe5e9f0, 1);
      nBg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 20);
      nBg.lineStyle(
        4,
        isActiveFrontier ? 0x4cd137 : bp.isBoss ? 0xff4757 : unlocked ? 0xd9893b : 0x95a5a6,
        1
      );
      nBg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 20);

      const headerLabel = bp.isBoss ? `👑 BOSS ${levelNumber}` : `LEVEL ${levelNumber}`;
      const lvlTxt = this.add.text(0, -50, headerLabel, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: bp.isBoss ? '#d63031' : unlocked ? '#d35400' : '#636e72'
      }).setOrigin(0.5);

      const nameShort = bp.name.length > 21 ? `${bp.name.slice(0, 20)}…` : bp.name;
      const subTxt = this.add.text(0, -28, nameShort, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#4a3b32'
      }).setOrigin(0.5);

      node.add([nBg, lvlTxt, subTxt]);

      if (unlocked) {
        for (let s = 1; s <= 3; s++) {
          const earned = s <= stat.stars;
          const stImg = this.add.image((s - 2) * 36, 4, 'star_sheet', earned ? 0 : 1).setScale(0.6);
          node.add(stImg);
        }

        const playBtn = createCartoonButton(this, {
          x: 0,
          y: 46,
          width: 146,
          height: 36,
          radius: 16,
          label: stat.completed ? '▶ ULANG' : '▶ MAIN',
          fillTop: bp.isBoss ? 0xff5e57 : 0x6ee03b,
          fillBottom: bp.isBoss ? 0xc23616 : 0x35a112,
          strokeColor: bp.isBoss ? 0x5c0e0e : 0x1d5c07,
          shadowColor: bp.isBoss ? 0x5c0e0e : 0x1d5c07,
          fontSize: 15,
          onClick: () => fadeToScene(this, 'GameScene', { levelNumber })
        });
        node.add(playBtn);

        if (isActiveFrontier) {
          const kikoPin = this.add.image(boxW / 2 - 16, -boxH / 2 + 12, 'kiko_face', 0).setScale(0.5);
          this.tweens.add({ targets: kikoPin, y: kikoPin.y - 6, duration: 520, yoyo: true, repeat: -1 });
          node.add(kikoPin);
        }
      } else {
        const lock = this.add.image(0, 12, 'lock_icon').setScale(0.84);
        node.add(lock);
        node.setSize(boxW, boxH);
        node.setInteractive({ useHandCursor: true });
        node.on('pointerdown', () => {
          AudioManager.playError();
          this.tweens.add({ targets: node, x: nx + 6, duration: 50, yoyo: true, repeat: 2 });
          createFloatingText(this, nx, ny - 30, `🔒 Selesaikan Level ${levelNumber - 1} dulu!`, '#ff7675', 17);
        });
      }

      this.detailContainer.add(node);
    }

    if (animateTransition) {
      this.detailContainer.setAlpha(0.2);
      this.tweens.add({ targets: this.detailContainer, alpha: 1, duration: 200 });
    }
  }
}
