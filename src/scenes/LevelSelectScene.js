import Phaser from 'phaser';
import { WORLDS } from '../config/worlds.js';
import { LevelManager } from '../systems/LevelManager.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText, bindSceneResize } from '../systems/UIHelper.js';
import { getSafeInsets } from '../systems/ResponsiveHelper.js';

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
    this.cameras.main.fadeIn(260, 15, 25, 45);
    AudioManager.playMusic('menu');

    this.ocean = this.add.graphics();
    this.wavesLayer = this.add.container(0, 0);
    this.topLayer = this.add.container(0, 0);
    this.islandsLayer = this.add.container(0, 0);
    this.detailContainer = this.add.container(0, 0);

    this.renderAll(false);
    bindSceneResize(this, () => this.renderAll(false));
  }

  renderAll(animateTransition = false) {
    const { width, height } = this.scale;
    const safe = getSafeInsets(this);
    const leftPad = Math.max(14, safe.left + 10);
    const rightPad = Math.max(14, safe.right + 10);
    const topPad = Math.max(12, safe.top + 8);
    const bottomPad = Math.max(12, safe.bottom + 10);
    const usableW = width - leftPad - rightPad;

    // 1. Ocean Archipelago Background
    this.ocean.clear();
    this.ocean.fillGradientStyle(0x1995ff, 0x1995ff, 0x006ca5, 0x00b4d8, 1);
    this.ocean.fillRect(0, 0, width, height);

    this.wavesLayer.removeAll(true);
    for (let i = 0; i < 14; i++) {
      const rx = 60 + ((i * 197) % Math.max(120, width - 120));
      const ry = 80 + ((i * 129) % Math.max(120, height - 140));
      const wave = this.add.ellipse(rx, ry, 72, 10, 0xffffff, 0.15);
      this.tweens.add({ targets: wave, scaleX: 1.25, alpha: 0.05, duration: 1600 + (i % 4) * 280, yoyo: true, repeat: -1 });
      this.wavesLayer.add(wave);
    }

    // 2. Top Bar (1-row on wide, 2-row on narrow/portrait)
    this.topLayer.removeAll(true);
    const twoRowHeader = usableW < 920;

    const menuBtn = createCartoonButton(this, {
      x: leftPad + 72,
      y: topPad + 25,
      width: 144,
      height: 46,
      radius: 20,
      label: '⬅ MENU',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 19,
      onClick: () => fadeToScene(this, 'MenuScene')
    });
    this.topLayer.add(menuBtn);

    const pillW = Math.min(260, Math.max(205, usableW - 170));
    const pillX = width - rightPad - pillW;
    const statsPill = this.add.graphics();
    statsPill.fillStyle(0x102a43, 0.82);
    statsPill.fillRoundedRect(pillX, topPad + 2, pillW, 46, 23);
    statsPill.lineStyle(3, 0xffffff, 0.8);
    statsPill.strokeRoundedRect(pillX, topPad + 2, pillW, 46, 23);

    const coinSp = this.add.sprite(pillX + 28, topPad + 25, 'coin_sheet').setScale(0.66).play('coin-spin');
    const coinTxt = this.add.text(pillX + 50, topPad + 25, `${SaveManager.getCoins()}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);

    const starIcon = this.add.image(pillX + pillW * 0.53, topPad + 25, 'star_sheet', 0).setScale(0.58);
    const starTxt = this.add.text(pillX + pillW * 0.53 + 22, topPad + 25, `${SaveManager.getTotalStars()}/150`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0, 0.5);
    this.topLayer.add([statsPill, coinSp, coinTxt, starIcon, starTxt]);

    const headerW = twoRowHeader ? Math.min(470, usableW) : Math.min(460, usableW - 450);
    const headerH = twoRowHeader ? 46 : 54;
    const headerY = twoRowHeader ? topPad + 58 : topPad + 2;

    const headerBg = this.add.graphics();
    headerBg.fillStyle(0x8c521e, 1);
    headerBg.fillRoundedRect(width / 2 - headerW / 2, headerY, headerW, headerH, 20);
    headerBg.lineStyle(5, 0x3b1d04, 1);
    headerBg.strokeRoundedRect(width / 2 - headerW / 2, headerY, headerW, headerH, 20);

    const headerTxt = this.add.text(width / 2, headerY + headerH / 2, '🗺️  WORLD MAP — 50 LEVEL', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: headerW < 380 ? '19px' : '24px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 5
    }).setOrigin(0.5);
    this.topLayer.add([headerBg, headerTxt]);

    // 3. 5 Clickable World Islands
    this.islandsLayer.removeAll(true);
    const islandsTop = headerY + headerH + 10;
    const twoRowIslands = usableW < 860;
    const compactV = height < 680;

    let islandPositions;
    let islandScale;
    let islandsBottom;

    if (!twoRowIslands) {
      const stripY = islandsTop + (compactV ? 66 : 82);
      islandScale = Math.min(0.74, usableW / 1200);
      islandPositions = [
        { x: leftPad + usableW * 0.1, y: stripY + 10 },
        { x: leftPad + usableW * 0.3, y: stripY - 10 },
        { x: leftPad + usableW * 0.5, y: stripY + 10 },
        { x: leftPad + usableW * 0.7, y: stripY - 10 },
        { x: leftPad + usableW * 0.9, y: stripY + 10 }
      ];
      islandsBottom = stripY + 86 * (islandScale / 0.74);
    } else {
      islandScale = Math.min(0.66, (usableW - 24) / 680);
      const r1Y = islandsTop + 58;
      const r2Y = r1Y + 114;
      islandPositions = [
        { x: leftPad + usableW * 0.18, y: r1Y },
        { x: leftPad + usableW * 0.5, y: r1Y - 8 },
        { x: leftPad + usableW * 0.82, y: r1Y },
        { x: leftPad + usableW * 0.33, y: r2Y },
        { x: leftPad + usableW * 0.67, y: r2Y }
      ];
      islandsBottom = r2Y + 74;
    }

    const routeGraphics = this.add.graphics();
    for (let i = 0; i < islandPositions.length - 1; i++) {
      const a = islandPositions[i];
      const b = islandPositions[i + 1];
      for (let s = 1; s < 8; s++) {
        const px = Phaser.Math.Linear(a.x, b.x, s / 8);
        const py = Phaser.Math.Linear(a.y + 6, b.y + 6, s / 8);
        routeGraphics.fillStyle(0xfff275, 0.88);
        routeGraphics.fillCircle(px, py, 3.5);
      }
    }
    this.islandsLayer.add(routeGraphics);

    this.islandNodes = [];
    WORLDS.forEach((world, idx) => {
      const pos = islandPositions[idx];
      const firstLvl = (world.id - 1) * 10 + 1;
      const worldUnlocked = SaveManager.isLevelUnlocked(firstLvl);

      const container = this.add.container(pos.x, pos.y);
      const ring = this.add.graphics();
      const islandImg = this.add.image(0, 0, `island_${world.id}`).setScale(islandScale);
      if (!worldUnlocked) islandImg.setTint(0x95a5a6);

      const badge = this.add.circle(0, -38 * (islandScale / 0.74), 16, worldUnlocked ? world.badgeColor : 0x7f8c8d)
        .setStrokeStyle(3, 0xffffff);
      const badgeTxt = this.add.text(0, -38 * (islandScale / 0.74), `${world.id}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1e272e',
        strokeThickness: 3.5
      }).setOrigin(0.5);

      const nameTxt = this.add.text(0, 44 * (islandScale / 0.74) + 6, world.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: twoRowIslands ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b2545',
        strokeThickness: 4
      }).setOrigin(0.5);

      const wStars = SaveManager.getWorldStars(world.id);
      const starsTxt = this.add.text(0, 44 * (islandScale / 0.74) + 23, worldUnlocked ? `★ ${wStars}/30` : '🔒 Terkunci', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: worldUnlocked ? '#ffe047' : '#dfe6e9',
        stroke: '#0b2545',
        strokeThickness: 3.5
      }).setOrigin(0.5);

      container.add([ring, islandImg, badge, badgeTxt, nameTxt, starsTxt]);
      container.setSize(165, 118);
      container.setInteractive({ useHandCursor: true });

      container.on('pointerdown', () => {
        AudioManager.playClick();
        this.selectedWorldId = world.id;
        this.refreshWorldLevels(true);
      });

      this.islandsLayer.add(container);
      this.islandNodes.push({ world, ring, container });
    });

    this.panelBounds = {
      x: width / 2,
      top: islandsBottom + 8,
      w: Math.min(1160, usableW),
      h: Math.max(280, height - bottomPad - (islandsBottom + 8))
    };

    this.refreshWorldLevels(animateTransition);
  }

  refreshWorldLevels(animateTransition = false) {
    this.detailContainer.removeAll(true);

    this.islandNodes.forEach(({ world, ring, container }) => {
      ring.clear();
      if (world.id === this.selectedWorldId) {
        ring.lineStyle(4.5, 0xffe047, 1);
        ring.fillStyle(0xffe047, 0.24);
        ring.fillEllipse(0, 6, 160, 86);
        ring.strokeEllipse(0, 6, 160, 86);
        container.setScale(1.06);
      } else {
        container.setScale(0.95);
      }
    });

    const world = WORLDS[this.selectedWorldId - 1];
    const { x: panelX, top: panelTop, w: panelW, h: panelH } = this.panelBounds;
    const panelY = panelTop + panelH / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfff9eb, 0.97);
    card.fillRoundedRect(panelX - panelW / 2, panelTop, panelW, panelH, 28);
    card.lineStyle(6, 0x8c521e, 1);
    card.strokeRoundedRect(panelX - panelW / 2, panelTop, panelW, panelH, 28);

    const bannerH = panelW < 640 ? 64 : 60;
    const banner = this.add.graphics();
    banner.fillStyle(world.badgeColor, 1);
    banner.fillRoundedRect(panelX - panelW / 2 + 16, panelTop + 14, panelW - 32, bannerH, 16);
    banner.lineStyle(3, world.buttonStroke, 1);
    banner.strokeRoundedRect(panelX - panelW / 2 + 16, panelTop + 14, panelW - 32, bannerH, 16);

    const wTitle = this.add.text(
      panelX,
      panelTop + 32,
      `DUNIA ${world.id}: ${world.name.toUpperCase()} (${world.levelRange[0]}–${world.levelRange[1]})`,
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: panelW < 640 ? '16px' : '21px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#24150b',
        strokeThickness: 4.5
      }
    ).setOrigin(0.5);

    const wDesc = this.add.text(panelX, panelTop + 56, world.description, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: panelW < 640 ? '12px' : '14px',
      color: '#fffef2',
      stroke: '#24150b',
      strokeThickness: 3,
      align: 'center',
      wordWrap: { width: panelW - 60 }
    }).setOrigin(0.5);

    this.detailContainer.add([card, banner, wTitle, wDesc]);

    // Grid: 5 cols x 2 rows on wide screens; 2 cols x 5 rows on portrait / narrow screens!
    const gridTop = panelTop + bannerH + 24;
    const gridAvailH = Math.max(200, panelH - bannerH - 36);
    const useTwoCols = panelW < 820;

    const cols = useTwoCols ? 2 : 5;
    const rows = useTwoCols ? 5 : 2;
    const gapX = useTwoCols
      ? Math.min(270, (panelW - 44) / 2)
      : Math.min(208, (panelW - 48) / 5);
    const gapY = gridAvailH / rows;

    const boxW = Math.min(useTwoCols ? 250 : 186, gapX - 14);
    const boxH = Math.min(useTwoCols ? 132 : 148, gapY - 12);

    const positions = [];
    for (let i = 0; i < 10; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const nx = panelX + (col - (cols - 1) / 2) * gapX;
      const ny = gridTop + (row + 0.5) * gapY;
      positions.push({ x: nx, y: ny });
    }

    const trail = this.add.graphics();
    trail.lineStyle(6, 0xd9a066, 0.85);
    for (let i = 0; i < positions.length - 1; i++) {
      trail.lineBetween(positions[i].x, positions[i].y, positions[i + 1].x, positions[i + 1].y);
    }
    this.detailContainer.add(trail);

    const startLvl = world.levelRange[0];
    const scaleFactor = Math.min(1, boxH / 138, boxW / 180);

    for (let i = 0; i < 10; i++) {
      const levelNumber = startLvl + i;
      const bp = LevelManager.getBlueprint(levelNumber);
      const unlocked = SaveManager.isLevelUnlocked(levelNumber);
      const stat = SaveManager.getLevelStat(levelNumber);
      const isActiveFrontier = levelNumber === SaveManager.data.unlockedLevel;

      const { x: nx, y: ny } = positions[i];
      const node = this.add.container(nx, ny);

      if (isActiveFrontier) {
        const glow = this.add.image(0, 0, 'particle_glow').setScale(4.2 * scaleFactor).setTint(0x6ee03b).setAlpha(0.55);
        this.tweens.add({ targets: glow, scale: 5.0 * scaleFactor, alpha: 0.85, duration: 750, yoyo: true, repeat: -1 });
        node.add(glow);
      }

      const nBg = this.add.graphics();
      nBg.fillStyle(unlocked ? (bp.isBoss ? 0xfff0f0 : 0xffffff) : 0xe5e9f0, 1);
      nBg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 18);
      nBg.lineStyle(
        4,
        isActiveFrontier ? 0x4cd137 : bp.isBoss ? 0xff4757 : unlocked ? 0xd9893b : 0x95a5a6,
        1
      );
      nBg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 18);

      const headerLabel = bp.isBoss ? `👑 BOSS ${levelNumber}` : `LEVEL ${levelNumber}`;
      const lvlTxt = this.add.text(0, -boxH * 0.34, headerLabel, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: `${Math.round(17 * Math.max(0.82, scaleFactor))}px`,
        fontStyle: 'bold',
        color: bp.isBoss ? '#d63031' : unlocked ? '#d35400' : '#636e72'
      }).setOrigin(0.5);

      const maxChars = boxW < 170 ? 17 : 22;
      const nameShort = bp.name.length > maxChars ? `${bp.name.slice(0, maxChars - 1)}…` : bp.name;
      const subTxt = this.add.text(0, -boxH * 0.17, nameShort, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#4a3b32'
      }).setOrigin(0.5);

      node.add([nBg, lvlTxt, subTxt]);

      if (unlocked) {
        for (let s = 1; s <= 3; s++) {
          const earned = s <= stat.stars;
          const stImg = this.add.image((s - 2) * 32 * scaleFactor, boxH * 0.03, 'star_sheet', earned ? 0 : 1)
            .setScale(0.55 * Math.max(0.85, scaleFactor));
          node.add(stImg);
        }

        const btnW = Math.min(146, boxW - 24);
        const btnH = Math.max(28, Math.round(34 * Math.max(0.85, scaleFactor)));
        const playBtn = createCartoonButton(this, {
          x: 0,
          y: boxH * 0.31,
          width: btnW,
          height: btnH,
          radius: 14,
          label: stat.completed ? '▶ ULANG' : '▶ MAIN',
          fillTop: bp.isBoss ? 0xff5e57 : 0x6ee03b,
          fillBottom: bp.isBoss ? 0xc23616 : 0x35a112,
          strokeColor: bp.isBoss ? 0x5c0e0e : 0x1d5c07,
          shadowColor: bp.isBoss ? 0x5c0e0e : 0x1d5c07,
          fontSize: 14,
          onClick: () => fadeToScene(this, 'GameScene', { levelNumber })
        });
        node.add(playBtn);

        if (isActiveFrontier) {
          const kikoPin = this.add.image(boxW / 2 - 14, -boxH / 2 + 12, 'kiko_face', 0).setScale(0.46);
          this.tweens.add({ targets: kikoPin, y: kikoPin.y - 6, duration: 520, yoyo: true, repeat: -1 });
          node.add(kikoPin);
        }
      } else {
        const lock = this.add.image(0, boxH * 0.14, 'lock_icon').setScale(0.76 * Math.max(0.85, scaleFactor));
        node.add(lock);
        node.setSize(boxW, boxH);
        node.setInteractive({ useHandCursor: true });
        node.on('pointerdown', () => {
          AudioManager.playError();
          this.tweens.add({ targets: node, x: nx + 6, duration: 50, yoyo: true, repeat: 2 });
          createFloatingText(this, nx, ny - 30, `🔒 Selesaikan Level ${levelNumber - 1} dulu!`, '#ff7675', 16);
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
