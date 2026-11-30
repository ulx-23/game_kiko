import Phaser from 'phaser';
import { SHOP_ITEMS } from '../config/worlds.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText, bindSceneResize } from '../systems/UIHelper.js';
import { getSafeInsets } from '../systems/ResponsiveHelper.js';

export class ShopScene extends Phaser.Scene {
  constructor() {
    super('ShopScene');
  }

  create() {
    this._isTransitioning = false;
    this.cameras.main.fadeIn(240, 15, 25, 45);
    AudioManager.playMusic('menu');

    this.bg = this.add.graphics();
    this.staticLayer = this.add.container(0, 0);
    this.previewContainer = this.add.container(0, 0);
    this.cardsContainer = this.add.container(0, 0);

    this.renderAll();
    bindSceneResize(this, () => this.renderAll());
  }

  renderAll() {
    const { width, height } = this.scale;
    const safe = getSafeInsets(this);
    const leftPad = Math.max(14, safe.left + 10);
    const rightPad = Math.max(14, safe.right + 10);
    const topPad = Math.max(12, safe.top + 8);
    const bottomPad = Math.max(12, safe.bottom + 10);
    const usableW = width - leftPad - rightPad;

    this.bg.clear();
    this.bg.fillGradientStyle(0xf8c291, 0xf8c291, 0xfad390, 0xf6e58d, 1);
    this.bg.fillRect(0, 0, width, height);

    this.staticLayer.removeAll(true);

    // Top Bar (1-row on wide, 2-row on narrow)
    const twoRowHeader = usableW < 900;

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
    this.staticLayer.add(menuBtn);

    const pillW = Math.min(210, Math.max(168, usableW - 170));
    const pillX = width - rightPad - pillW;
    const coinBox = this.add.graphics();
    coinBox.fillStyle(0x3b1d04, 0.88);
    coinBox.fillRoundedRect(pillX, topPad + 2, pillW, 46, 23);
    coinBox.lineStyle(3, 0xffd32a, 1);
    coinBox.strokeRoundedRect(pillX, topPad + 2, pillW, 46, 23);

    const coinSp = this.add.sprite(pillX + 30, topPad + 25, 'coin_sheet').setScale(0.7).play('coin-spin');
    this.coinText = this.add.text(pillX + 56, topPad + 25, `${SaveManager.getCoins()} Koin`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);
    this.staticLayer.add([coinBox, coinSp, this.coinText]);

    const headerW = twoRowHeader ? Math.min(460, usableW) : Math.min(440, usableW - 400);
    const headerH = twoRowHeader ? 46 : 54;
    const headerY = twoRowHeader ? topPad + 58 : topPad + 2;

    const header = this.add.graphics();
    header.fillStyle(0x8c521e, 1);
    header.fillRoundedRect(width / 2 - headerW / 2, headerY, headerW, headerH, 20);
    header.lineStyle(5, 0x3b1d04, 1);
    header.strokeRoundedRect(width / 2 - headerW / 2, headerY, headerW, headerH, 20);

    const headerTxt = this.add.text(width / 2, headerY + headerH / 2, '🛍️  TOKO KOSTUM & KEMAMPUAN', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: headerW < 380 ? '18px' : '23px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 5
    }).setOrigin(0.5);
    this.staticLayer.add([header, headerTxt]);

    const contentTop = headerY + headerH + 14;
    const availH = Math.max(300, height - bottomPad - contentTop);
    const isPortraitOrNarrow = height > width || usableW < 880;

    if (!isPortraitOrNarrow) {
      // Wide Landscape: Left Pod + Right 4x2 Grid
      const podW = Math.min(256, Math.max(200, usableW * 0.22));
      const podH = Math.min(430, availH);
      const podX = leftPad + podW / 2;
      const podY = contentTop + availH / 2;

      const pod = this.add.graphics();
      pod.fillStyle(0xfffdf7, 0.96);
      pod.fillRoundedRect(podX - podW / 2, podY - podH / 2, podW, podH, 26);
      pod.lineStyle(5, 0xc97a2b, 1);
      pod.strokeRoundedRect(podX - podW / 2, podY - podH / 2, podW, podH, 26);

      const podLabel = this.add.text(podX, podY - podH / 2 + 34, 'Kostum Aktif', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#8c521e'
      }).setOrigin(0.5);

      this.staticLayer.add([pod, podLabel]);
      this.previewContainer.setPosition(podX, podY + 22).setScale(Math.min(1, podW / 250, podH / 410));

      const gridLeft = leftPad + podW + 18;
      const gridW = width - rightPad - gridLeft;
      this.gridMetrics = {
        cols: 4,
        rows: 2,
        left: gridLeft,
        top: contentTop,
        w: gridW,
        h: availH
      };
    } else {
      // Portrait / Narrow: Top Horizontal Preview Banner + 2x4 (portrait) or 4x2 (short landscape) Grid
      const isPortrait = height > width;
      const podW = usableW;
      const podH = isPortrait ? 142 : 124;
      const podX = width / 2;
      const podY = contentTop + podH / 2;

      const pod = this.add.graphics();
      pod.fillStyle(0xfffdf7, 0.96);
      pod.fillRoundedRect(leftPad, contentTop, podW, podH, 22);
      pod.lineStyle(5, 0xc97a2b, 1);
      pod.strokeRoundedRect(leftPad, contentTop, podW, podH, 22);

      const podLabel = this.add.text(leftPad + podW * 0.66, contentTop + podH * 0.34, 'Kostum Aktif Kiko & Rubi', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: podW < 520 ? '17px' : '20px',
        fontStyle: 'bold',
        color: '#8c521e'
      }).setOrigin(0.5);

      this.staticLayer.add([pod, podLabel]);
      this.previewContainer.setPosition(leftPad + Math.min(135, podW * 0.25), podY - 4).setScale(0.76);
      this.previewTextRight = { x: leftPad + podW * 0.66, y: contentTop + podH * 0.68 };

      const gridTop = contentTop + podH + 12;
      this.gridMetrics = {
        cols: isPortrait ? 2 : 4,
        rows: isPortrait ? 4 : 2,
        left: leftPad,
        top: gridTop,
        w: usableW,
        h: Math.max(220, height - bottomPad - gridTop)
      };
    }

    this.refreshShopUI(isPortraitOrNarrow);
  }

  refreshShopUI(isBannerPreview = false) {
    this.coinText.setText(`${SaveManager.getCoins()} Koin`);

    this.previewContainer.removeAll(true);
    const grass = this.add.image(-32, 74, 'tile_world1');
    const grass2 = this.add.image(32, 74, 'tile_world1');

    if (SaveManager.data.shop.shieldActive) {
      this.previewContainer.add(this.add.image(22, -4, 'shield_bubble').setScale(1.2));
    }

    const fox = this.add.sprite(-50, 12, 'fox').setScale(1.22).play('fox-idle');
    const kiko = this.add.sprite(22, 0, 'kiko').setScale(1.36).play('kiko-idle');
    this.previewContainer.add([grass, grass2, fox, kiko]);

    if (SaveManager.data.shop.foxBowEquipped) {
      this.previewContainer.add(this.add.image(-46, -22, 'fox_bow').setScale(1.05));
    }
    if (SaveManager.data.shop.equippedHat) {
      this.previewContainer.add(this.add.image(22, -29, SaveManager.data.shop.equippedHat).setScale(1.15));
    }

    if (this.livesBannerText) {
      this.livesBannerText.destroy();
      this.livesBannerText = null;
    }

    if (isBannerPreview && this.previewTextRight) {
      this.livesBannerText = this.add.text(
        this.previewTextRight.x,
        this.previewTextRight.y,
        `❤️ Nyawa Awal: ${SaveManager.getMaxLives()} Hati`,
        {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#d63031'
        }
      ).setOrigin(0.5);
      this.staticLayer.add(this.livesBannerText);
    } else {
      this.previewContainer.add(
        this.add.text(0, 134, `❤️ Nyawa Awal: ${SaveManager.getMaxLives()} Hati`, {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#d63031'
        }).setOrigin(0.5)
      );
    }

    // Shop Cards Grid
    this.cardsContainer.removeAll(true);
    const { cols, rows, left, top, w, h } = this.gridMetrics;
    const colGap = w / cols;
    const rowGap = h / rows;
    const cw = Math.min(224, colGap - 12);
    const ch = Math.min(206, rowGap - 10);
    const s = Math.min(1, ch / 195, cw / 200);

    SHOP_ITEMS.forEach((item, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const cx = left + (col + 0.5) * colGap;
      const cy = top + (row + 0.5) * rowGap;

      const card = this.add.container(cx, cy);
      const owned = SaveManager.hasItem(item.id);
      const equipped = SaveManager.isItemEquipped(item);

      const cBg = this.add.graphics();
      cBg.fillStyle(0xffffff, 0.97);
      cBg.fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 20);
      cBg.lineStyle(4, equipped ? 0x4cd137 : 0xd9893b, 1);
      cBg.strokeRoundedRect(-cw / 2, -ch / 2, cw, ch, 20);

      const iconCircle = this.add.circle(0, -ch * 0.25, 26 * Math.max(0.82, s), 0xfff3cd)
        .setStrokeStyle(2.5, 0xf6b93b);
      const icon = this.add.image(0, -ch * 0.25, item.iconKey).setScale(0.82 * Math.max(0.82, s));

      const title = this.add.text(0, -ch * 0.03, item.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: `${Math.round(15 * Math.max(0.86, s))}px`,
        fontStyle: 'bold',
        color: '#3b1d04'
      }).setOrigin(0.5);

      const desc = this.add.text(0, ch * 0.13, item.desc, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '11.5px',
        color: '#57606f',
        align: 'center',
        wordWrap: { width: cw - 18 }
      }).setOrigin(0.5);

      card.add([cBg, iconCircle, icon, title, desc]);

      const btnW = Math.min(170, cw - 22);
      const btnH = Math.max(30, Math.round(36 * Math.max(0.84, s)));

      if (!owned) {
        const canAfford = SaveManager.getCoins() >= item.price;
        const buyBtn = createCartoonButton(this, {
          x: 0,
          y: ch * 0.35,
          width: btnW,
          height: btnH,
          radius: 15,
          label: `🪙 BELI (${item.price})`,
          fillTop: canAfford ? 0x6ee03b : 0xb2bec3,
          fillBottom: canAfford ? 0x35a112 : 0x636e72,
          strokeColor: canAfford ? 0x1d5c07 : 0x2d3436,
          shadowColor: canAfford ? 0x1d5c07 : 0x2d3436,
          fontSize: cw < 175 ? 13 : 15,
          onClick: () => {
            const res = SaveManager.buyItem(item);
            if (res.ok) {
              AudioManager.playBuy();
              createFloatingText(this, cx, cy - 30, `${item.name} Dibeli!`, '#4cd137', 19);
              this.refreshShopUI(isBannerPreview);
            } else {
              AudioManager.playError();
              createFloatingText(this, cx, cy - 30, 'Koin belum cukup!', '#ff5252', 17);
            }
          }
        });
        card.add(buyBtn);
      } else {
        const isPerm = item.id === 'extra_heart_1';
        const toggleBtn = createCartoonButton(this, {
          x: 0,
          y: ch * 0.35,
          width: btnW,
          height: btnH,
          radius: 15,
          label: isPerm ? '✓ PERMANEN' : equipped ? '✓ DIPAKAI' : 'PAKAI',
          fillTop: equipped ? 0x48dbfb : 0xffb338,
          fillBottom: equipped ? 0x0abde3 : 0xe66b0b,
          strokeColor: equipped ? 0x084c61 : 0x612b02,
          shadowColor: equipped ? 0x084c61 : 0x612b02,
          fontSize: cw < 175 ? 13 : 15,
          onClick: () => {
            if (!isPerm) {
              SaveManager.toggleEquipItem(item);
              this.refreshShopUI(isBannerPreview);
            }
          }
        });
        card.add(toggleBtn);
      }

      this.cardsContainer.add(card);
    });
  }
}
