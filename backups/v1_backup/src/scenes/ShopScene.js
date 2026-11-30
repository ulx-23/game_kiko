import Phaser from 'phaser';
import { SHOP_ITEMS } from '../config/worlds.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText } from '../systems/UIHelper.js';

export class ShopScene extends Phaser.Scene {
  constructor() {
    super('ShopScene');
  }

  create() {
    this._isTransitioning = false;
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(260, 15, 25, 45);
    AudioManager.playMusic('menu');

    // Warm cozy fantasy shop background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0xf8c291, 0xf8c291, 0xfad390, 0xf6e58d, 1);
    bg.fillRect(0, 0, width, height);

    // Header Board
    const header = this.add.graphics();
    header.fillStyle(0x8c521e, 1);
    header.fillRoundedRect(width / 2 - 210, 16, 420, 62, 22);
    header.lineStyle(5, 0x3b1d04, 1);
    header.strokeRoundedRect(width / 2 - 210, 16, 420, 62, 22);

    this.add.text(width / 2, 47, '🛍️  TOKO PETUALANG KIKO', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '27px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 6
    }).setOrigin(0.5);

    createCartoonButton(this, {
      x: 105,
      y: 47,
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

    // Coin Balance Pill
    const coinBox = this.add.graphics();
    coinBox.fillStyle(0x3b1d04, 0.88);
    coinBox.fillRoundedRect(width - 235, 21, 210, 52, 25);
    coinBox.lineStyle(3, 0xffd32a, 1);
    coinBox.strokeRoundedRect(width - 235, 21, 210, 52, 25);

    this.add.sprite(width - 202, 47, 'coin_sheet').setScale(0.78).play('coin-spin');
    this.coinText = this.add.text(width - 172, 47, `${SaveManager.getCoins()} Koin`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);

    // Left Live Character Preview Pod
    const previewX = 185;
    const previewY = height / 2 + 30;
    const pod = this.add.graphics();
    pod.fillStyle(0xfffdf7, 0.95);
    pod.fillRoundedRect(previewX - 140, previewY - 210, 280, 420, 28);
    pod.lineStyle(5, 0xc97a2b, 1);
    pod.strokeRoundedRect(previewX - 140, previewY - 210, 280, 420, 28);

    this.add.text(previewX, previewY - 172, 'Tampilan Kiko & Rubi', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#8c521e'
    }).setOrigin(0.5);

    this.previewContainer = this.add.container(previewX, previewY + 25);
    this.cardsContainer = this.add.container(0, 0);

    this.refreshShopUI();
  }

  refreshShopUI() {
    const { width, height } = this.scale;
    this.coinText.setText(`${SaveManager.getCoins()} Koin`);

    // Refresh Live Preview
    this.previewContainer.removeAll(true);
    const grass = this.add.image(-32, 90, 'tile_world1');
    const grass2 = this.add.image(32, 90, 'tile_world1');

    if (SaveManager.data.shop.shieldActive) {
      const aura = this.add.image(22, 10, 'shield_bubble').setScale(1.25);
      this.previewContainer.add(aura);
    }

    const fox = this.add.sprite(-52, 28, 'fox').setScale(1.3).play('fox-idle');
    const kiko = this.add.sprite(24, 15, 'kiko').setScale(1.45).play('kiko-idle');
    this.previewContainer.add([grass, grass2, fox, kiko]);

    if (SaveManager.data.shop.foxBowEquipped) {
      this.previewContainer.add(this.add.image(-48, -6, 'fox_bow').setScale(1.1));
    }
    if (SaveManager.data.shop.equippedHat) {
      this.previewContainer.add(this.add.image(24, -54, SaveManager.data.shop.equippedHat).setScale(1.35));
    }

    const heartsInfo = this.add.text(0, 145, `❤️ Nyawa Awal: ${SaveManager.getMaxLives()} Hati`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#d63031'
    }).setOrigin(0.5);
    this.previewContainer.add(heartsInfo);

    // Refresh 6 Item Cards Grid (3 cols x 2 rows on right side)
    this.cardsContainer.removeAll(true);
    const startX = 485;
    const colGap = Math.min(295, (width - 390) / 3);
    const startY = height / 2 - 85;
    const rowGap = 225;

    SHOP_ITEMS.forEach((item, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const cx = startX + col * colGap;
      const cy = startY + row * rowGap;

      const card = this.add.container(cx, cy);
      const cw = 268;
      const ch = 202;

      const owned = SaveManager.hasItem(item.id);
      const equipped = SaveManager.isItemEquipped(item);

      const cBg = this.add.graphics();
      cBg.fillStyle(0xffffff, 0.97);
      cBg.fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 24);
      cBg.lineStyle(4, equipped ? 0x4cd137 : 0xd9893b, 1);
      cBg.strokeRoundedRect(-cw / 2, -ch / 2, cw, ch, 24);

      const iconCircle = this.add.circle(0, -48, 30, 0xfff3cd).setStrokeStyle(2.5, 0xf6b93b);
      const icon =
        item.iconKey === 'coin_sheet'
          ? this.add.sprite(0, -48, 'coin_sheet').setScale(0.95).play('coin-spin')
          : this.add.image(0, -48, item.iconKey).setScale(item.iconKey === 'shield_bubble' ? 0.5 : 0.95);

      const title = this.add.text(0, -2, item.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#3b1d04'
      }).setOrigin(0.5);

      const desc = this.add.text(0, 27, item.desc, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '13px',
        color: '#57606f',
        align: 'center',
        wordWrap: { width: cw - 28 }
      }).setOrigin(0.5);

      card.add([cBg, iconCircle, icon, title, desc]);

      if (!owned) {
        const canAfford = SaveManager.getCoins() >= item.price;
        const buyBtn = createCartoonButton(this, {
          x: 0,
          y: 72,
          width: 190,
          height: 42,
          radius: 18,
          label: `🪙 BELI (${item.price})`,
          fillTop: canAfford ? 0x6ee03b : 0xb2bec3,
          fillBottom: canAfford ? 0x35a112 : 0x636e72,
          strokeColor: canAfford ? 0x1d5c07 : 0x2d3436,
          shadowColor: canAfford ? 0x1d5c07 : 0x2d3436,
          fontSize: 17,
          onClick: () => {
            const res = SaveManager.buyItem(item);
            if (res.ok) {
              AudioManager.playBuy();
              createFloatingText(this, cx, cy - 30, `${item.name} Dibeli!`, '#4cd137', 20);
              this.refreshShopUI();
            } else {
              AudioManager.playError();
              createFloatingText(this, cx, cy - 30, 'Koin belum cukup! Ayo kumpulkan di level!', '#ff5252', 17);
            }
          }
        });
        card.add(buyBtn);
      } else {
        const isPermanent = item.id === 'extra_heart_1';
        const toggleBtn = createCartoonButton(this, {
          x: 0,
          y: 72,
          width: 190,
          height: 42,
          radius: 18,
          label: isPermanent ? '✓ AKTIF PERMANEN' : equipped ? '✓ DIPAKAI' : 'PAKAI',
          fillTop: equipped ? 0x48dbfb : 0xffb338,
          fillBottom: equipped ? 0x0abde3 : 0xe66b0b,
          strokeColor: equipped ? 0x084c61 : 0x612b02,
          shadowColor: equipped ? 0x084c61 : 0x612b02,
          fontSize: 16,
          onClick: () => {
            if (!isPermanent) {
              SaveManager.toggleEquipItem(item);
              this.refreshShopUI();
            }
          }
        });
        card.add(toggleBtn);
      }

      this.cardsContainer.add(card);
    });
  }
}
