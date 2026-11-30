import Phaser from 'phaser';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, config) {
    const texKey = config.key || 'enemy_green_slime';
    const x = config.col * 64 + 32;
    const y = config.row * 64 - 36;
    super(scene, x, y, texKey, 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.texKey = texKey;
    this.behavior = config.behavior || this.inferBehavior(texKey);
    this.speed = config.speed || 82;
    this.hp = texKey === 'enemy_rock_monster' ? 2 : 1;
    this.defeated = false;
    this.hitTimer = 0;
    this.attackCooldown = 1400 + Math.random() * 900;
    this.idlePauseTimer = 0;

    this.setDepth(25);
    this.body.setSize(42, 42);
    this.body.setOffset(19, 24);

    const isFlyer = this.behavior === 'fly_wave' || this.behavior === 'fly_shooter';
    if (isFlyer) {
      this.body.setAllowGravity(false);
      this.baseY = y;
      this.ampY = config.ampY || 44;
      this.minX = (config.minCol ?? config.col - 2.2) * 64 + 24;
      this.maxX = (config.maxCol ?? config.col + 2.2) * 64 + 40;
      this.phase = Math.random() * Math.PI * 2;
      this.setVelocityX(-this.speed);
    } else {
      this.minX = (config.minCol ?? config.col - 2) * 64 + 24;
      this.maxX = (config.maxCol ?? config.col + 2) * 64 + 40;
      this.setVelocityX(this.speed);
      this.setFlipX(true);
    }

    this.play(`${this.texKey}-walk`);
  }

  inferBehavior(key) {
    if (key === 'enemy_flying_bat' || key === 'enemy_ice_bat') return 'fly_wave';
    if (key === 'enemy_mini_dragon') return 'fly_shooter';
    if (key === 'enemy_purple_slime' || key === 'enemy_fire_monster') return 'hopper';
    if (key === 'enemy_desert_scorpion') return 'dasher';
    if (key === 'enemy_snow_monster') return 'thrower';
    if (key === 'enemy_rock_monster') return 'armored';
    return 'patrol';
  }

  update(time, delta, player, enemyManager) {
    if (this.defeated || !this.body) return;

    if (this.hitTimer > 0) {
      this.hitTimer -= delta;
      this.play(`${this.texKey}-hit`, true);
      if (this.hitTimer <= 0) {
        this.play(`${this.texKey}-walk`, true);
      }
      return;
    }

    // Brief cute idle breather on patrol turns
    if (this.idlePauseTimer > 0) {
      this.idlePauseTimer -= delta;
      this.setVelocityX(0);
      this.play(`${this.texKey}-idle`, true);
      if (this.idlePauseTimer <= 0) {
        const dir = this.flipX ? 1 : -1;
        this.setVelocityX(dir * this.speed);
        this.play(`${this.texKey}-walk`, true);
      }
      return;
    }

    // Patrol bounds
    if (this.x <= this.minX && this.body.velocity.x < 0) {
      this.setFlipX(true);
      if (this.behavior === 'patrol') {
        this.idlePauseTimer = 320;
      } else {
        this.setVelocityX(Math.abs(this.speed));
      }
    } else if (this.x >= this.maxX && this.body.velocity.x > 0) {
      this.setFlipX(false);
      if (this.behavior === 'patrol') {
        this.idlePauseTimer = 320;
      } else {
        this.setVelocityX(-Math.abs(this.speed));
      }
    } else if (this.body.blocked.left) {
      this.setVelocityX(Math.abs(this.speed));
      this.setFlipX(true);
    } else if (this.body.blocked.right) {
      this.setVelocityX(-Math.abs(this.speed));
      this.setFlipX(false);
    }

    // Flying vertical sine wave
    if (this.behavior === 'fly_wave' || this.behavior === 'fly_shooter') {
      const freq = this.texKey === 'enemy_ice_bat' ? 0.0052 : 0.0036;
      this.y = this.baseY + Math.sin(time * freq + this.phase) * this.ampY;
    }

    // Specialized Attack Patterns!
    this.attackCooldown -= delta;
    if (player && player.active && this.attackCooldown <= 0) {
      const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);

      if (this.behavior === 'hopper' && dist < 240 && this.body.blocked.down) {
        this.attackCooldown = 1900;
        this.setVelocityY(-380);
        this.play(`${this.texKey}-attack`, true);
      } else if (this.behavior === 'dasher' && dist < 210 && Math.abs(player.y - this.y) < 60) {
        this.attackCooldown = 2300;
        const dir = player.x < this.x ? -1 : 1;
        this.setFlipX(dir > 0);
        this.setVelocityX(dir * this.speed * 1.9);
        this.play(`${this.texKey}-attack`, true);
        this.scene.time.delayedCall(450, () => {
          if (this.active && !this.defeated) {
            this.setVelocityX(dir * this.speed);
            this.play(`${this.texKey}-walk`, true);
          }
        });
      } else if ((this.behavior === 'thrower' || this.behavior === 'fly_shooter') && dist < 340) {
        this.attackCooldown = 2600;
        this.play(`${this.texKey}-attack`, true);
        const dir = player.x < this.x ? -1 : 1;
        this.setFlipX(dir > 0);
        if (enemyManager) {
          const isFire = this.behavior === 'fly_shooter';
          enemyManager.fireProjectile(this.x + dir * 20, this.y - 6, dir * 210, isFire ? 35 : -60, isFire);
        }
        this.scene.time.delayedCall(380, () => {
          if (this.active && !this.defeated) this.play(`${this.texKey}-walk`, true);
        });
      }
    }
  }

  takeStompHit() {
    if (this.defeated) return { defeated: false };
    this.hp -= 1;

    if (this.hp > 0) {
      // Rock Monster survives 1st stomp and shows cracked HIT animation!
      this.hitTimer = 420;
      this.setVelocityX(0);
      this.play(`${this.texKey}-hit`, true);
      return { defeated: false, armoredHit: true };
    }

    this.defeated = true;
    this.body.enable = false;
    this.play(`${this.texKey}-defeat`, true);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.35,
      scaleY: 0.45,
      alpha: 0,
      y: this.y + 14,
      duration: 340,
      ease: 'Quad.easeOut',
      onComplete: () => this.destroy()
    });
    return { defeated: true };
  }
}
