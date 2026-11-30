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
    this.cameras.main.fadeIn(240, 15, 25, 45);
    AudioManager.playMusic('menu');

    const bg = this.add.graphics();
    bg.fillGradientStyle(0xf8c291, 0xf8c291, 0xfad390, 0xf6e58d, 1);
    bg.fillRect(0, 0, width, height);

    const header = this.add.graphics();
    header.fillStyle(0x8c521e, 1);
    header.fillRoundedRect(width / 2 - 220, 14, 440, 58, 22);
    header.lineStyle(5, 0x3b1d04, 1);
    header.strokeRoundedRect(width / 2 - 220, 14, 440, 58, 22);

    this.add.text(width / 2, 43, '🛍️  TOKO KOSTUM & KEMAMPUAN', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '25px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 6
    }).setOrigin(0.5);

    createCartoonButton(this, {
      x: 102,
      y: 43,
      width: 160,
      height: 50,
      radius: 22,
      label: '⬅ MENU',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 20,
      onClick: () => fadeToScene(this, 'MenuScene')
    });

    const coinBox = this.add.graphics();
    coinBox.fillStyle(0x3b1d04, 0.88);
    coinBox.fillRoundedRect(width - 235, 18, 210, 50, 24);
    coinBox.lineStyle(3, 0xffd32a, 1);
    coinBox.strokeRoundedRect(width - 235, 18, 210, 50, 24);

    this.add.sprite(width - 202, 43, 'coin_sheet').setScale(0.76).play('coin-spin');
    this.coinText = this.add.text(width - 172, 43, `${SaveManager.getCoins()} Koin`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);

    const previewX = 165;
    const previewY = height / 2 + 28;
    const pod = this.add.graphics();
    pod.fillStyle(0xfffdf7, 0.96);
    pod.fillRoundedRect(previewX - 132, previewY - 215, 264, 430, 28);
    pod.lineStyle(5, 0xc97a2b, 1);
    pod.strokeRoundedRect(previewX - 132, previewY - 215, 264, 430, 28);

    this.add.text(previewX, previewY - 178, 'Kostum Aktif', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#8c521e'
    }).setOrigin(0.5);

    this.previewContainer = this.add.container(previewX, previewY + 22);
    this.cardsContainer = this.add.container(0, 0);

    this.refreshShopUI();
  }

  refreshShopUI() {
    const { width, height } = this.scale;
    this.coinText.setText(`${SaveManager.getCoins()} Koin`);

    this.previewContainer.removeAll(true);
    const grass = this.add.image(-32, 90, 'tile_world1');
    const grass2 = this.add.image(32, 90, 'tile_world1');

    if (SaveManager.data.shop.shieldActive) {
      this.previewContainer.add(this.add.image(22, 10, 'shield_bubble').setScale(1.2));
    }

    const fox = this.add.sprite(-50, 28, 'fox').setScale(1.25).play('fox-idle');
    const kiko = this.add.sprite(22, 15, 'kiko').setScale(1.4).play('kiko-idle');
    this.previewContainer.add([grass, grass2, fox, kiko]);

    if (SaveManager.data.shop.foxBowEquipped) {
      this.previewContainer.add(this.add.image(-46, -6, 'fox_bow').setScale(1.05));
    }
    if (SaveManager.data.shop.equippedHat) {
      this.previewContainer.add(this.add.image(22, -14, SaveManager.data.shop.equippedHat).setScale(1.15));
    }

    this.previewContainer.add(
      this.add.text(0, 146, `❤️ Nyawa Awal: ${SaveManager.getMaxLives()} Hati`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#d63031'
      }).setOrigin(0.5)
    );

    // 8 Shop Items in a crisp 4 cols x 2 rows grid
    this.cardsContainer.removeAll(true);
    const startX = 415;
    const colGap = Math.min(232, (width - 330) / 4);
    const startY = height / 2 - 90;
    const rowGap = 228;

    SHOP_ITEMS.forEach((item, index) => {
      const col = index % 4;
      const row = Math.floor(index / 4);
      const cx = startX + col * colGap;
      const cy = startY + row * rowGap;

      const card = this.add.container(cx, cy);
      const cw = 216;
      const ch = 206;

      const owned = SaveManager.hasItem(item.id);
      const equipped = SaveManager.isItemEquipped(item);

      const cBg = this.add.graphics();
      cBg.fillStyle(0xffffff, 0.97);
      cBg.fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 22);
      cBg.lineStyle(4, equipped ? 0x4cd137 : 0xd9893b, 1);
      cBg.strokeRoundedRect(-cw / 2, -ch / 2, cw, ch, 22);

      const iconCircle = this.add.circle(0, -50, 28, 0xfff3cd).setStrokeStyle(2.5, 0xf6b93b);
      const icon = this.add.image(0, -50, item.iconKey).setScale(0.86);

      const title = this.add.text(0, -4, item.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#3b1d04'
      }).setOrigin(0.5);

      const desc = this.add.text(0, 26, item.desc, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        color: '#57606f',
        align: 'center',
        wordWrap: { width: cw - 20 }
      }).setOrigin(0.5);

      card.add([cBg, iconCircle, icon, title, desc]);

      if (!owned) {
        const canAfford = SaveManager.getCoins() >= item.price;
        const buyBtn = createCartoonButton(this, {
          x: 0,
          y: 74,
          width: 172,
          height: 38,
          radius: 16,
          label: `🪙 BELI (${item.price})`,
          fillTop: canAfford ? 0x6ee03b : 0xb2bec3,
          fillBottom: canAfford ? 0x35a112 : 0x636e72,
          strokeColor: canAfford ? 0x1d5c07 : 0x2d3436,
          shadowColor: canAfford ? 0x1d5c07 : 0x2d3436,
          fontSize: 15,
          onClick: () => {
            const res = SaveManager.buyItem(item);
            if (res.ok) {
              AudioManager.playBuy();
              createFloatingText(this, cx, cy - 30, `${item.name} Dibeli!`, '#4cd137', 19);
              this.refreshShopUI();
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
          y: 74,
          width: 172,
          height: 38,
          radius: 16,
          label: isPerm ? '✓ PERMANEN' : equipped ? '✓ DIPAKAI' : 'PAKAI',
          fillTop: equipped ? 0x48dbfb : 0xffb338,
          fillBottom: equipped ? 0x0abde3 : 0xe66b0b,
          strokeColor: equipped ? 0x084c61 : 0x612b02,
          shadowColor: equipped ? 0x084c61 : 0x612b02,
          fontSize: 15,
          onClick: () => {
            if (!isPerm) {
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
