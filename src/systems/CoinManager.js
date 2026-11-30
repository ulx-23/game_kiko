import Phaser from 'phaser';
import { AudioManager } from './AudioManager.js';
import { createFloatingText } from './UIHelper.js';

export class CoinManager {
  constructor(scene) {
    this.scene = scene;
    // Object Pool for Coins!
    this.pool = scene.physics.add.group({
      classType: Phaser.Physics.Arcade.Sprite,
      maxSize: 260,
      allowGravity: false
    });

    this.totalSpawned = 0;
    this.collected = 0;
    this.secretZones = [];
  }

  spawnCoins(coinDefs = [], secretRoom = null) {
    for (const c of coinDefs) {
      this.spawnSingleCoin(c.col * 64 + 32, c.row * 64 + 24);
    }

    if (secretRoom) {
      for (const sc of secretRoom.coins || []) {
        this.spawnSingleCoin(sc.col * 64 + 32, sc.row * 64 + 24);
      }
      this.secretZones.push({
        rect: new Phaser.Geom.Rectangle(
          secretRoom.col * 64,
          secretRoom.row * 64 - 96,
          (secretRoom.widthCols || 4) * 64,
          160
        ),
        discovered: false
      });
    }
  }

  spawnSingleCoin(x, y, countsTowardTarget = true) {
    const coin = this.pool.get(x, y, 'coin_sheet', 0);
    if (!coin) return null;
    coin.setActive(true).setVisible(true).setScale(1).setAlpha(1);
    coin.body.enable = true;
    coin.body.setAllowGravity(false);
    coin.body.setCircle(18, 6, 6);
    coin.body.setVelocity(0, 0);
    coin.play('coin-spin');
    if (countsTowardTarget) this.totalSpawned++;
    return coin;
  }

  setupOverlap(player, onCollectCallback) {
    this.scene.physics.add.overlap(player, this.pool, (_p, coin) => {
      if (!coin.active) return;
      this.pool.killAndHide(coin);
      coin.body.enable = false;

      this.collected++;
      AudioManager.playCoin();
      this.scene.emitSparkles(coin.x, coin.y, 0xffd32a, 9);
      createFloatingText(this.scene, coin.x, coin.y - 12, '+25', '#ffe047', 18);

      if (onCollectCallback) onCollectCallback(this.collected, this.totalSpawned);
    });
  }

  hasNearbyCoin(x, y, radius = 175) {
    const children = this.pool.getChildren();
    for (let i = 0; i < children.length; i++) {
      const c = children[i];
      if (c.active && Phaser.Math.Distance.Between(x, y, c.x, c.y) <= radius) {
        return true;
      }
    }
    return false;
  }

  update(player, onSecretFound) {
    if (!player || !player.active) return;

    // Coin Magnet pull
    if (player.isMagnetActive()) {
      const children = this.pool.getChildren();
      for (let i = 0; i < children.length; i++) {
        const c = children[i];
        if (!c.active) continue;
        const dist = Phaser.Math.Distance.Between(player.x, player.y, c.x, c.y);
        if (dist < 245) {
          this.scene.physics.moveToObject(c, player, 420);
        }
      }
    }

    // Check Secret Bonus Room discovery!
    for (const sz of this.secretZones) {
      if (!sz.discovered && Phaser.Geom.Rectangle.Contains(sz.rect, player.x, player.y)) {
        sz.discovered = true;
        AudioManager.playStar();
        this.scene.emitSparkles(player.x, player.y - 24, 0x7effa1, 24);
        createFloatingText(this.scene, player.x, player.y - 50, '✨ RUANG RAHASIA DITEMUKAN! ✨', '#7effa1', 23);
        if (onSecretFound) onSecretFound();
      }
    }
  }

  getCoinRatio() {
    if (this.totalSpawned <= 0) return 1;
    return this.collected / this.totalSpawned;
  }
}
