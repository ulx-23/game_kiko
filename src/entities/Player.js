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

    this.body.setSize(32, 54);
    this.body.setOffset(32, 33);
    this.setCollideWorldBounds(true);
    this.body.onWorldBounds = false;

    // Base movement tuning
    this.baseMaxSpeed = 295;
    this.walkThreshold = 190;
    this.baseJumpForce = -585;
    this.doubleJumpForce = -530;

    // State flags & timers
    this.jumpsUsed = 0;
    this.maxJumps = 2; // Supports Double Jump!
    this.isDoubleJumping = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.landAnimTimer = 0;
    this.hurtTimer = 0;
    this.invulnTimer = 0;
    this.wasOnFloor = false;
    this.hasWon = false;
    this.stepDustTimer = 0;
    this.springLaunchTimer = 0;

    // Environmental modifiers reset every frame by ObstacleManager
    this.externalPushX = 0;
    this.onSlipperyIce = Boolean(worldConfig?.icePhysics);
    this.inQuicksand = false;

    // Power-up flags (managed by PowerUpManager + starter perks)
    this.hasShield = Boolean(SaveManager.data.shop.shieldActive);
    this.hasPermanentMagnet = Boolean(SaveManager.data.shop.magnetActive);
    this.powerMods = {
      superJump: false,
      magnet: false,
      speed: false,
      starPower: false
    };
    this.rainbowIdx = 0;

    const equippedHat = SaveManager.data.shop.equippedHat;
    this.hatSprite = equippedHat
      ? scene.add.image(x, y - 19, equippedHat).setDepth(31).setScale(0.84)
      : null;

    this.shieldSprite = this.hasShield
      ? scene.add.image(x, y + 6, 'shield_bubble').setDepth(32).setScale(0.86)
      : null;

    this.play('kiko-idle');
  }

  grantShield() {
    this.hasShield = true;
    if (!this.shieldSprite) {
      this.shieldSprite = this.scene.add.image(this.x, this.y + 6, 'shield_bubble').setDepth(32).setScale(0.86);
    }
    this.shieldSprite.setAlpha(1).setScale(0.86).setVisible(true);
  }

  consumeShield() {
    this.hasShield = false;
    if (this.shieldSprite) {
      const s = this.shieldSprite;
      this.shieldSprite = null;
      this.scene.tweens.add({
        targets: s,
        scale: 1.5,
        alpha: 0,
        duration: 250,
        onComplete: () => s.destroy()
      });
    }
    this.invulnTimer = 1100;
  }

  isMagnetActive() {
    return this.hasPermanentMagnet || this.powerMods.magnet;
  }

  isStarInvincible() {
    return this.powerMods.starPower;
  }

  triggerHurt(sourceX) {
    if (this.invulnTimer > 0 || this.hasWon || this.powerMods.starPower) return false;

    if (this.hasShield) {
      AudioManager.playSpring();
      this.consumeShield();
      return 'shield_blocked';
    }

    this.hurtTimer = 420;
    this.invulnTimer = 1500;
    const knockDir = this.x < sourceX ? -1 : 1;
    this.setVelocity(knockDir * 215, -340);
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
    this.invulnTimer = 1500;
    this.jumpsUsed = 0;
    this.isDoubleJumping = false;
    this.springLaunchTimer = 0;
    this.play('kiko-idle', true);
  }

  syncAttachments(time = 0) {
    if (this.powerMods.starPower) {
      const colors = [0xff6b81, 0xffe047, 0x7effa1, 0x70a1ff, 0xe056fd];
      this.setTint(colors[Math.floor(time / 90) % colors.length]);
    } else if (this.tintTopLeft !== 0xffffff) {
      this.clearTint();
    }

    if (this.hatSprite) {
      const isSpin = this.anims.currentAnim?.key === 'kiko-double-jump';
      this.hatSprite.setVisible(!isSpin);
      const headOffsetY = this.anims.currentAnim?.key === 'kiko-land' ? -13 : -19;
      this.hatSprite.setPosition(this.x + (this.flipX ? -1 : 1), this.y + headOffsetY);
      this.hatSprite.setFlipX(this.flipX);
    }

    if (this.shieldSprite) {
      this.shieldSprite.setPosition(this.x, this.y + 6);
      this.shieldSprite.rotation += 0.025;
    }
  }

  destroy(fromScene) {
    if (this.hatSprite) this.hatSprite.destroy();
    if (this.shieldSprite) this.shieldSprite.destroy();
    super.destroy(fromScene);
  }
}
