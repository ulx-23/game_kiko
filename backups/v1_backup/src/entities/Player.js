import Phaser from 'phaser';
import { AudioManager } from '../systems/AudioManager.js';
import { SaveManager } from '../systems/SaveManager.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, worldConfig) {
    super(scene, x, y, 'kiko', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.worldConfig = worldConfig;
    this.setDepth(30);

    // Tight, forgiving cartoon physics hitbox aligned with Kiko's boots (frame is 96x96, feet at y=86)
    this.body.setSize(32, 54);
    this.body.setOffset(32, 33);
    this.setCollideWorldBounds(true);
    // Allow falling below bottom of level to trigger pit respawn
    this.body.onWorldBounds = false;

    // Movement tuning
    this.maxRunSpeed = 295;
    this.walkThreshold = 195;
    this.jumpForce = -595;
    this.iceMode = Boolean(worldConfig?.icePhysics);

    // Platformer feel helpers
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.landAnimTimer = 0;
    this.hurtTimer = 0;
    this.invulnTimer = 0;
    this.wasOnFloor = false;
    this.hasWon = false;
    this.stepDustTimer = 0;

    // Shop upgrades & cosmetics
    this.hasMagnet = Boolean(SaveManager.data.shop.magnetActive);
    this.hasShield = Boolean(SaveManager.data.shop.shieldActive);

    const equippedHat = SaveManager.data.shop.equippedHat;
    this.hatSprite = equippedHat
      ? scene.add.image(x, y - 46, equippedHat).setDepth(31).setScale(0.95)
      : null;

    this.shieldSprite = this.hasShield
      ? scene.add.image(x, y - 6, 'shield_bubble').setDepth(32).setScale(0.86)
      : null;

    this.play('kiko-idle');
  }

  grantShield() {
    this.hasShield = true;
    if (!this.shieldSprite) {
      this.shieldSprite = this.scene.add.image(this.x, this.y - 6, 'shield_bubble').setDepth(32).setScale(0.86);
    }
    this.shieldSprite.setVisible(true);
  }

  consumeShield() {
    this.hasShield = false;
    if (this.shieldSprite) {
      this.scene.tweens.add({
        targets: this.shieldSprite,
        scale: 1.5,
        alpha: 0,
        duration: 260,
        onComplete: () => {
          if (this.shieldSprite) {
            this.shieldSprite.destroy();
            this.shieldSprite = null;
          }
        }
      });
    }
    this.invulnTimer = 1100;
  }

  triggerHurt(sourceX) {
    if (this.invulnTimer > 0 || this.hasWon) return false;

    if (this.hasShield) {
      AudioManager.playSpring();
      this.consumeShield();
      return 'shield_blocked';
    }

    this.hurtTimer = 420;
    this.invulnTimer = 1500;
    const knockDir = this.x < sourceX ? -1 : 1;
    this.setVelocity(knockDir * 210, -340);
    this.play('kiko-hurt', true);
    AudioManager.playHurt();
    return true;
  }

  triggerWin() {
    if (this.hasWon) return;
    this.hasWon = true;
    this.setVelocityX(0);
    this.setVelocityY(-260);
    this.clearTint();
    this.setAlpha(1);
    this.play('kiko-win', true);
  }

  respawnAt(x, y) {
    this.setPosition(x, y);
    this.setVelocity(0, 0);
    this.hurtTimer = 0;
    this.invulnTimer = 1400;
    this.play('kiko-idle', true);
  }

  update(delta, inputState) {
    const dt = delta;
    const onFloor = this.body.blocked.down || this.body.touching.down;

    // Sync cosmetic attachments
    this.syncAttachments();

    if (this.hasWon) {
      if (onFloor && this.anims.currentAnim?.key !== 'kiko-win') {
        this.play('kiko-win', true);
      }
      return;
    }

    // Invulnerability blink
    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
      this.setAlpha(Math.floor(this.invulnTimer / 90) % 2 === 0 ? 0.45 : 1);
      if (this.invulnTimer <= 0) this.setAlpha(1);
    }

    // Hurt stun state
    if (this.hurtTimer > 0) {
      this.hurtTimer -= dt;
      this.play('kiko-hurt', true);
      this.wasOnFloor = onFloor;
      return;
    }

    // Detect fresh landing for "land" animation + dust puff!
    if (onFloor && !this.wasOnFloor && this.body.velocity.y >= -20) {
      this.landAnimTimer = 150;
      this.play('kiko-land', true);
      AudioManager.playLand();
      this.scene.emitDust(this.x, this.y + 38, 5);
    }

    if (onFloor) {
      this.coyoteTimer = 115;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (inputState.jumpJustPressed) {
      this.jumpBufferTimer = 130;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Horizontal movement (smooth accel/decel, playful low drag on World 3 Ice)
    const accel = this.iceMode ? 900 : 1950;
    const drag = this.iceMode ? 420 : 1850;

    if (inputState.left) {
      this.setFlipX(true);
      this.body.setAccelerationX(-accel);
      this.body.setMaxVelocity(this.maxRunSpeed, 900);
    } else if (inputState.right) {
      this.setFlipX(false);
      this.body.setAccelerationX(accel);
      this.body.setMaxVelocity(this.maxRunSpeed, 900);
    } else {
      this.body.setAccelerationX(0);
      this.body.setDragX(drag);
    }

    // Execute Jump (Coyote + Jump Buffer)
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.setVelocityY(this.jumpForce);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.landAnimTimer = 0;
      AudioManager.playJump();
      this.scene.emitDust(this.x, this.y + 36, 6);
      // Subtle cartoon jump stretch
      this.scene.tweens.add({
        targets: this,
        scaleX: 0.92,
        scaleY: 1.08,
        duration: 90,
        yoyo: true
      });
    }

    // Variable jump height if jump key released early
    if (inputState.jumpJustReleased && this.body.velocity.y < -220) {
      this.setVelocityY(this.body.velocity.y * 0.58);
    }

    // Choose the exact animation among the 8 states
    const absVx = Math.abs(this.body.velocity.x);
    if (!onFloor) {
      this.landAnimTimer = 0;
      if (this.body.velocity.y < 0) {
        this.play('kiko-jump', true);
      } else {
        this.play('kiko-fall', true);
      }
    } else if (this.landAnimTimer > 0) {
      this.landAnimTimer -= dt;
      if (absVx > 90) {
        // Let running resume briskly if moving fast
        this.landAnimTimer = 0;
      } else {
        this.play('kiko-land', true);
      }
    } else if (absVx > this.walkThreshold) {
      this.play('kiko-run', true);
      this.stepDustTimer -= dt;
      if (this.stepDustTimer <= 0) {
        this.stepDustTimer = 170;
        this.scene.emitDust(this.x + (this.flipX ? 12 : -12), this.y + 38, 2);
      }
    } else if (absVx > 18) {
      this.play('kiko-walk', true);
    } else {
      this.play('kiko-idle', true);
    }

    this.wasOnFloor = onFloor;
  }

  syncAttachments() {
    if (this.hatSprite) {
      const headOffsetY = this.anims.currentAnim?.key === 'kiko-land' ? -36 : -43;
      this.hatSprite.setPosition(this.x + (this.flipX ? -1 : 1), this.y + headOffsetY);
      this.hatSprite.setFlipX(this.flipX);
    }
    if (this.shieldSprite) {
      this.shieldSprite.setPosition(this.x, this.y + 6);
      this.shieldSprite.rotation += 0.02;
    }
  }

  destroy(fromScene) {
    if (this.hatSprite) this.hatSprite.destroy();
    if (this.shieldSprite) this.shieldSprite.destroy();
    super.destroy(fromScene);
  }
}
