import Phaser from 'phaser';
import { AudioManager } from './AudioManager.js';

export class PlayerController {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keys = scene.input.keyboard.addKeys({
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE
    });

    this.virtualInput = {
      moveX: 0, // -1..1 from Android Virtual Joystick
      left: false,
      right: false,
      jump: false,
      prevJump: false,
      action: false,
      prevAction: false
    };
  }

  setVirtualInput(partial) {
    Object.assign(this.virtualInput, partial);
  }

  update(time, delta) {
    const p = this.player;
    if (!p || !p.active) return;

    const onFloor = p.body.blocked.down || p.body.touching.down;
    p.syncAttachments(time);

    if (p.hasWon) {
      if (onFloor && p.anims.currentAnim?.key !== 'kiko-win') {
        p.play('kiko-win', true);
      }
      p.externalPushX = 0;
      p.inQuicksand = false;
      p.onSlipperyIce = Boolean(p.worldConfig?.icePhysics);
      return;
    }

    // Invulnerability blink
    if (p.invulnTimer > 0) {
      p.invulnTimer -= delta;
      p.setAlpha(Math.floor(p.invulnTimer / 85) % 2 === 0 ? 0.45 : 1);
      if (p.invulnTimer <= 0) p.setAlpha(1);
    }

    // Hurt knockback state
    if (p.hurtTimer > 0) {
      p.hurtTimer -= delta;
      p.play('kiko-hurt', true);
      p.wasOnFloor = onFloor;
      return;
    }

    // Gather PC + Android Virtual Joystick inputs
    const kbLeft = this.cursors.left.isDown || this.keys.a.isDown;
    const kbRight = this.cursors.right.isDown || this.keys.d.isDown;
    const joyLeft = this.virtualInput.left || this.virtualInput.moveX < -0.14;
    const joyRight = this.virtualInput.right || this.virtualInput.moveX > 0.14;

    const moveLeft = kbLeft || joyLeft;
    const moveRight = kbRight || joyRight;

    const kbJumpDown =
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w);
    const kbJumpUp =
      Phaser.Input.Keyboard.JustUp(this.cursors.space) ||
      Phaser.Input.Keyboard.JustUp(this.cursors.up) ||
      Phaser.Input.Keyboard.JustUp(this.keys.w);

    const vJumpDown = this.virtualInput.jump && !this.virtualInput.prevJump;
    const vJumpUp = !this.virtualInput.jump && this.virtualInput.prevJump;
    this.virtualInput.prevJump = this.virtualInput.jump;

    const jumpJustPressed = kbJumpDown || vJumpDown;
    const jumpJustReleased = kbJumpUp || vJumpUp;

    // Detect landing -> Dust puff + Landing animation
    if (onFloor && !p.wasOnFloor && p.body.velocity.y >= -25) {
      p.landAnimTimer = 145;
      p.jumpsUsed = 0;
      p.isDoubleJumping = false;
      p.play('kiko-land', true);
      AudioManager.playLand();
      this.scene.emitDust(p.x, p.y + 38, 6);
    }

    if (onFloor) {
      p.coyoteTimer = 120;
      p.jumpsUsed = 0;
      p.isDoubleJumping = false;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - delta);
    }

    if (jumpJustPressed) {
      p.jumpBufferTimer = 135;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - delta);
    }

    if (p.springLaunchTimer > 0) {
      p.springLaunchTimer = Math.max(0, p.springLaunchTimer - delta);
    }

    // Compute dynamic speed & jump force (with Power-Up & Quicksand/Ice modifiers)
    let maxSpeed = p.powerMods.speed ? 405 : p.baseMaxSpeed;
    if (p.inQuicksand) maxSpeed *= 0.52;

    const accel = p.onSlipperyIce ? 860 : p.springLaunchTimer > 0 ? 2450 : 2050;
    const drag = p.onSlipperyIce ? 340 : p.springLaunchTimer > 0 ? 1200 : 1900;

    if (moveLeft) {
      p.setFlipX(true);
      p.body.setAccelerationX(-accel);
    } else if (moveRight) {
      p.setFlipX(false);
      p.body.setAccelerationX(accel);
    } else {
      p.body.setAccelerationX(0);
      p.body.setDragX(drag);
    }

    p.body.setMaxVelocity(maxSpeed + Math.abs(p.externalPushX), 920);

    // Apply external wind / river current / sandstorm push
    if (p.externalPushX !== 0) {
      p.body.velocity.x = Phaser.Math.Clamp(
        p.body.velocity.x + p.externalPushX * (delta / 1000) * 4.2,
        -(maxSpeed + 140),
        maxSpeed + 140
      );
    }

    // Quicksand gentle sinking unless jumping out!
    if (p.inQuicksand && p.body.velocity.y > 40) {
      p.body.velocity.y = 55;
    }

    // Jump & Double Jump Execution!
    const jumpBoost = p.powerMods.superJump ? 1.24 : 1.0;

    if (p.jumpBufferTimer > 0 && (p.coyoteTimer > 0 || p.inQuicksand)) {
      // First Jump (or jumping out of Quicksand)
      p.setVelocityY(p.baseJumpForce * jumpBoost);
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.jumpsUsed = 1;
      p.isDoubleJumping = false;
      p.landAnimTimer = 0;
      AudioManager.playJump();
      this.scene.emitDust(p.x, p.y + 36, 6);
    } else if (jumpJustPressed && p.jumpsUsed < p.maxJumps && !onFloor) {
      // Second Mid-Air Jump (Double Jump Somersault!)
      p.setVelocityY(p.doubleJumpForce * jumpBoost);
      p.jumpsUsed = 2;
      p.isDoubleJumping = true;
      p.jumpBufferTimer = 0;
      AudioManager.playDoubleJump();
      this.scene.emitSparkles(p.x, p.y + 18, 0x7ef0e8, 12);
      p.play('kiko-double-jump', true);
    }

    if (jumpJustReleased && p.body.velocity.y < -220 && p.springLaunchTimer <= 0) {
      p.setVelocityY(p.body.velocity.y * 0.6);
    }

    // Animation State Machine (9 distinct animations)
    const absVx = Math.abs(p.body.velocity.x);
    if (!onFloor) {
      p.landAnimTimer = 0;
      if (p.body.velocity.y < 0) {
        if (p.isDoubleJumping) {
          p.play('kiko-double-jump', true);
        } else {
          p.play('kiko-jump', true);
        }
      } else {
        p.isDoubleJumping = false;
        p.play('kiko-fall', true);
      }
    } else if (p.landAnimTimer > 0) {
      p.landAnimTimer -= delta;
      if (absVx > 95) {
        p.landAnimTimer = 0;
      } else {
        p.play('kiko-land', true);
      }
    } else if (absVx > p.walkThreshold) {
      p.play('kiko-run', true);
      p.stepDustTimer -= delta;
      if (p.stepDustTimer <= 0) {
        p.stepDustTimer = p.powerMods.speed ? 95 : 165;
        this.scene.emitDust(p.x + (p.flipX ? 12 : -12), p.y + 38, p.powerMods.speed ? 4 : 2);
      }
    } else if (absVx > 20) {
      p.play('kiko-walk', true);
    } else {
      p.play('kiko-idle', true);
    }

    p.wasOnFloor = onFloor;

    // Reset per-frame environmental modifiers (re-applied by ObstacleManager overlaps)
    p.externalPushX = 0;
    p.inQuicksand = false;
    p.onSlipperyIce = Boolean(p.worldConfig?.icePhysics);
  }
}
