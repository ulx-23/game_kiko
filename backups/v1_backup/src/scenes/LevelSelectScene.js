import Phaser from 'phaser';
import { WORLDS } from '../config/worlds.js';
import { LEVEL_NAMES } from '../config/levels.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText } from '../systems/UIHelper.js';

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  init(data) {
    const defaultWorld = Math.floor((SaveManager.data.unlockedIndex || 0) / 3) + 1;
    this.selectedWorldId = data?.worldId || defaultWorld;
  }

  create() {
    this._isTransitioning = false;
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(260, 15, 25, 45);
    AudioManager.playMusic('menu');

    // Sparkling Archipelago Ocean Background (inspired by reference map!)
    const ocean = this.add.graphics();
    ocean.fillGradientStyle(0x1aa3ff, 0x1aa3ff, 0x0077b6, 0x00b4d8, 1);
    ocean.fillRect(0, 0, width, height);

    // Subtle animated water ripples
    for (let i = 0; i < 16; i++) {
      const rx = 80 + (i * 193) % (width - 160);
      const ry = 100 + (i * 127) % (height - 160);
      const wave = this.add.ellipse(rx, ry, 72, 10, 0xffffff, 0.16);
      this.tweens.add({
        targets: wave,
        scaleX: 1.25,
        alpha: 0.06,
        duration: 1600 + (i % 4) * 300,
        yoyo: true,
        repeat: -1
      });
    }

    // Header Wooden Banner: PILIH LEVEL
    const headerBg = this.add.graphics();
    headerBg.fillStyle(0x8c521e, 1);
    headerBg.fillRoundedRect(width / 2 - 210, 14, 420, 62, 22);
    headerBg.lineStyle(5, 0x3b1d04, 1);
    headerBg.strokeRoundedRect(width / 2 - 210, 14, 420, 62, 22);

    this.add.text(width / 2, 45, '🗺️  PETA DUNIA & LEVEL', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Back Button
    createCartoonButton(this, {
      x: 105,
      y: 45,
      width: 164,
      height: 52,
      radius: 22,
      label: '⬅ MENU',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 21,
      onClick: () => fadeToScene(this, 'MenuScene')
    });

    // Total Stars & Coins Counter on Top Right
    const statsPill = this.add.graphics();
    statsPill.fillStyle(0x102a43, 0.8);
    statsPill.fillRoundedRect(width - 275, 20, 255, 50, 24);
    statsPill.lineStyle(3, 0xffffff, 0.8);
    statsPill.strokeRoundedRect(width - 275, 20, 255, 50, 24);
    this.add.sprite(width - 242, 45, 'coin_sheet').setScale(0.72).play('coin-spin');
    this.add.text(width - 216, 45, `${SaveManager.getCoins()}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);
    this.add.image(width - 135, 45, 'star_sheet', 0).setScale(0.65);
    this.add.text(width - 108, 45, `${SaveManager.getTotalStars()}/45`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0, 0.5);

    // 5 Archipelago Islands Row (Top Half)
    const islandPositions = [
      { x: width * 0.14, y: 195 },
      { x: width * 0.32, y: 165 },
      { x: width * 0.50, y: 195 },
      { x: width * 0.68, y: 165 },
      { x: width * 0.86, y: 195 }
    ];

    // Dotted golden path connecting the 5 islands
    const routeGraphics = this.add.graphics();
    routeGraphics.lineStyle(5, 0xfff3b0, 0.75);
    for (let i = 0; i < islandPositions.length - 1; i++) {
      const a = islandPositions[i];
      const b = islandPositions[i + 1];
      const steps = 8;
      for (let s = 1; s < steps; s++) {
        const px = Phaser.Math.Linear(a.x, b.x, s / steps);
        const py = Phaser.Math.Linear(a.y + 10, b.y + 10, s / steps);
        routeGraphics.fillStyle(0xfff275, 0.9);
        routeGraphics.fillCircle(px, py, 4.5);
      }
    }

    this.islandNodes = [];
    WORLDS.forEach((world, idx) => {
      const pos = islandPositions[idx];
      const firstGlobalIdx = idx * 3;
      const worldUnlocked = SaveManager.isLevelUnlocked(firstGlobalIdx);

      const container = this.add.container(pos.x, pos.y);
      const ring = this.add.graphics();
      const islandImg = this.add.image(0, 0, `island_${world.id}`).setScale(0.88);
      if (!worldUnlocked) islandImg.setTint(0x95a5a6);

      // World number badge
      const badge = this.add.circle(0, -48, 20, worldUnlocked ? world.badgeColor : 0x7f8c8d)
        .setStrokeStyle(3.5, 0xffffff);
      const badgeTxt = this.add.text(0, -48, `${world.id}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1e272e',
        strokeThickness: 4
      }).setOrigin(0.5);

      const nameTxt = this.add.text(0, 62, world.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b2545',
        strokeThickness: 5
      }).setOrigin(0.5);

      // Stars earned in this world
      const wStars =
        SaveManager.getLevelStat(world.id, 1).stars +
        SaveManager.getLevelStat(world.id, 2).stars +
        SaveManager.getLevelStat(world.id, 3).stars;
      const starsSummary = this.add.text(0, 84, worldUnlocked ? `★ ${wStars}/9` : '🔒 Terkunci', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: worldUnlocked ? '#ffe047' : '#dfe6e9',
        stroke: '#0b2545',
        strokeThickness: 4
      }).setOrigin(0.5);

      container.add([ring, islandImg, badge, badgeTxt, nameTxt, starsSummary]);
      container.setSize(190, 150);
      container.setInteractive({ useHandCursor: true });

      container.on('pointerdown', () => {
        AudioManager.playClick();
        this.selectedWorldId = world.id;
        this.refreshWorldDetail();
      });

      this.tweens.add({
        targets: container,
        y: pos.y - 5,
        duration: 1700 + idx * 210,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.islandNodes.push({ world, ring, container });
    });

    // Detail Container for the Selected World's 3 Levels (Bottom Half)
    this.detailContainer = this.add.container(0, 0);
    this.refreshWorldDetail();
  }

  refreshWorldDetail() {
    const { width, height } = this.scale;
    this.detailContainer.removeAll(true);

    // Highlight active island ring
    this.islandNodes.forEach(({ world, ring, container }) => {
      ring.clear();
      if (world.id === this.selectedWorldId) {
        ring.lineStyle(5, 0xffe047, 1);
        ring.fillStyle(0xffe047, 0.22);
        ring.fillEllipse(0, 8, 198, 108);
        ring.strokeEllipse(0, 8, 198, 108);
        container.setScale(1.06);
      } else {
        container.setScale(0.95);
      }
    });

    const world = WORLDS[this.selectedWorldId - 1];
    const panelW = Math.min(1080, width - 64);
    const panelH = 345;
    const panelX = width / 2;
    const panelY = height - panelH / 2 - 24;

    // Creamy cartoon card panel
    const card = this.add.graphics();
    card.fillStyle(0xfff9eb, 0.96);
    card.fillRoundedRect(panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 30);
    card.lineStyle(6, 0x8c521e, 1);
    card.strokeRoundedRect(panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 30);

    // World Banner Title inside Card
    const banner = this.add.graphics();
    banner.fillStyle(world.badgeColor, 1);
    banner.fillRoundedRect(panelX - panelW / 2 + 24, panelY - panelH / 2 + 18, panelW - 48, 66, 20);
    banner.lineStyle(3, world.buttonStroke, 1);
    banner.strokeRoundedRect(panelX - panelW / 2 + 24, panelY - panelH / 2 + 18, panelW - 48, 66, 20);

    const wTitle = this.add.text(panelX, panelY - panelH / 2 + 40, `DUNIA ${world.id}: ${world.name.toUpperCase()}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '25px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#24150b',
      strokeThickness: 5
    }).setOrigin(0.5);

    const wDesc = this.add.text(panelX, panelY - panelH / 2 + 67, world.description, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '15px',
      color: '#fffef2',
      stroke: '#24150b',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.detailContainer.add([card, banner, wTitle, wDesc]);

    // Connect path between the 3 level cards
    const nodeY = panelY + 34;
    const spacing = Math.min(310, panelW * 0.3);
    const pathLine = this.add.graphics();
    pathLine.lineStyle(8, 0xd9a066, 1);
    pathLine.lineBetween(panelX - spacing, nodeY, panelX + spacing, nodeY);
    this.detailContainer.add(pathLine);

    // Render 3 Level Cards for this World
    for (let lvl = 1; lvl <= 3; lvl++) {
      const globalIdx = (world.id - 1) * 3 + (lvl - 1);
      const unlocked = SaveManager.isLevelUnlocked(globalIdx);
      const stat = SaveManager.getLevelStat(world.id, lvl);
      const isCurrentFrontier = globalIdx === SaveManager.data.unlockedIndex;
      const nx = panelX + (lvl - 2) * spacing;

      const node = this.add.container(nx, nodeY);
      const boxW = 262;
      const boxH = 205;

      const nBg = this.add.graphics();
      nBg.fillStyle(unlocked ? 0xffffff : 0xe5e9f0, 1);
      nBg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 24);
      nBg.lineStyle(4, isCurrentFrontier ? 0x4cd137 : unlocked ? 0xd9893b : 0x95a5a6, 1);
      nBg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 24);

      const lvlBadge = this.add.text(0, -72, `LEVEL ${world.id}-${lvl}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '23px',
        fontStyle: 'bold',
        color: unlocked ? '#d35400' : '#636e72'
      }).setOrigin(0.5);

      const lvlSub = this.add.text(0, -44, LEVEL_NAMES[`${world.id}-${lvl}`] || '', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#4a3b32'
      }).setOrigin(0.5);

      node.add([nBg, lvlBadge, lvlSub]);

      if (unlocked) {
        // 3 Stars Display
        for (let s = 1; s <= 3; s++) {
          const earned = s <= stat.stars;
          const starImg = this.add.image((s - 2) * 48, 0, 'star_sheet', earned ? 0 : 1).setScale(0.82);
          node.add(starImg);
        }

        const scoreTxt = this.add.text(
          0,
          36,
          stat.completed ? `Skor Terbaik: ${stat.bestScore}` : 'Siap Dimainkan!',
          {
            fontFamily: 'Fredoka, Nunito, sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: stat.completed ? '#218c74' : '#e67e22'
          }
        ).setOrigin(0.5);
        node.add(scoreTxt);

        const playBtn = createCartoonButton(this, {
          x: 0,
          y: 74,
          width: 185,
          height: 44,
          radius: 20,
          label: stat.completed ? '▶ MAIN LAGI' : '▶ MAINKAN',
          fillTop: 0x6ee03b,
          fillBottom: 0x35a112,
          strokeColor: 0x1d5c07,
          shadowColor: 0x1d5c07,
          fontSize: 18,
          onClick: () => fadeToScene(this, 'GameScene', { worldId: world.id, levelNum: lvl })
        });
        node.add(playBtn);

        if (isCurrentFrontier) {
          const kikoMarker = this.add.image(boxW / 2 - 22, -boxH / 2 + 12, 'kiko_face', 0).setScale(0.62);
          this.tweens.add({ targets: kikoMarker, y: kikoMarker.y - 8, duration: 550, yoyo: true, repeat: -1 });
          node.add(kikoMarker);
        }
      } else {
        // Locked State with Padlock Icon
        const lock = this.add.image(0, 6, 'lock_icon').setScale(1.05);
        const lockHint = this.add.text(0, 56, 'Selesaikan level\nsebelumnya untuk membuka', {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: '14px',
          align: 'center',
          color: '#636e72'
        }).setOrigin(0.5);
        node.add([lock, lockHint]);

        node.setSize(boxW, boxH);
        node.setInteractive({ useHandCursor: true });
        node.on('pointerdown', () => {
          AudioManager.playError();
          this.tweens.add({ targets: node, x: nx + 8, duration: 55, yoyo: true, repeat: 2 });
          createFloatingText(this, nx, nodeY - 40, '🔒 Level Masih Terkunci!', '#ff7675', 20);
        });
      }

      this.detailContainer.add(node);
    }
  }
}
