import Phaser from 'phaser';
import { SaveManager } from '../systems/SaveManager.js';

export class FoxCompanion extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'fox', 0);
    scene.add.existing(this);
    this.setDepth(28);

    this.trail = [];
    this.maxTrail = 15;
    this.coinSenseCooldown = 0;

    this.bowSprite = SaveManager.data.shop.foxBowEquipped
      ? scene.add.image(x, y - 22, 'fox_bow').setDepth(29).setScale(0.78)
      : null;

    this.play('fox-idle');
  }

  snapTo(x, y) {
    this.trail = [];
    this.setPosition(x - 42, y + 10);
    this.syncBow();
  }

  update(player, coinManager, delta = 16) {
    if (!player || !player.active) return;

    if (player.hasWon) {
      this.play('fox-win', true);
      this.x = Phaser.Math.Linear(this.x, player.x - 48, 0.14);
      this.y = Phaser.Math.Linear(this.y, player.y + 12, 0.14);
      this.syncBow();
      return;
    }

    if (player.hurtTimer > 0) {
      this.play('fox-worried', true);
      this.syncBow();
      return;
    }

    const offsetSide = player.flipX ? 44 : -44;
    const desiredX = player.x + offsetSide;
    const desiredY = player.y + 13;

    this.trail.push({ x: desiredX, y: desiredY, flipX: player.flipX, onFloor: player.wasOnFloor });
    if (this.trail.length > this.maxTrail) this.trail.shift();

    const target = this.trail[0] || { x: desiredX, y: desiredY, flipX: player.flipX, onFloor: true };
    const dx = target.x - this.x;
    const dy = target.y - this.y;

    this.x += dx * 0.22;
    this.y += dy * 0.24;

    if (Math.abs(dx) > 1.8) {
      this.setFlipX(dx < 0);
    } else {
      this.setFlipX(player.flipX);
    }

    const nearCoin = coinManager ? coinManager.hasNearbyCoin(this.x, this.y, 175) : false;

    if (!target.onFloor || Math.abs(dy) > 6) {
      this.play('fox-jump', true);
    } else if (Math.abs(dx) > 2.2 || Math.abs(player.body.velocity.x) > 35) {
      this.play('fox-run', true);
    } else if (nearCoin) {
      // Rubi reacts excitedly when coins or secret stashes are nearby!
      this.play('fox-coin-react', true);
    } else {
      this.play('fox-idle', true);
    }

    this.syncBow();
  }

  syncBow() {
    if (this.bowSprite) {
      this.bowSprite.setPosition(this.x + (this.flipX ? -4 : 4), this.y - 18);
      this.bowSprite.setFlipX(this.flipX);
    }
  }

  destroy(fromScene) {
    if (this.bowSprite) this.bowSprite.destroy();
    super.destroy(fromScene);
  }
}
