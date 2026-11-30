import Phaser from 'phaser';
import { AudioManager } from './AudioManager.js';
import { SaveManager } from './SaveManager.js';
import { createFloatingText } from './UIHelper.js';

/**
 * BossManager — Controls the 5 Major World Bosses (Levels 10, 20, 30, 40, 50)
 * Each Boss has:
 *  - Cinematic entrance + camera shake + Boss Music
 *  - Named HUD Health Bar
 *  - 3 distinct child-friendly telegraphed attack patterns + dizzy stomp window
 *  - Hit animation, Cartoon Explosion Defeat animation, & Massive Coin/Star Reward!
 */
export class BossManager {
  constructor(scene, world, enemyManager, obstacleManager, coinManager) {
    this.scene = scene;
    this.world = world;
    this.enemyManager = enemyManager;
    this.obstacleManager = obstacleManager;
    this.coinManager = coinManager;

    this.boss = null;
    this.active = false;
    this.defeated = false;
    this.triggered = false;
  }

  setupBossArena(bossCfg, exitDoor) {
    if (!bossCfg) return;
    this.cfg = bossCfg;
    this.exitDoor = exitDoor;

    // Hide exit portal until Boss is defeated!
    if (this.exitDoor) {
      this.exitDoor.setVisible(false);
      this.exitDoor.body.enable = false;
      if (this.scene.exitGlow) this.scene.exitGlow.setVisible(false);
    }

    this.triggerX = (bossCfg.arenaStartCol || 32) * 64;
    this.arenaMinX = (bossCfg.arenaStartCol + 1) * 64;
    this.arenaMaxX = (bossCfg.arenaEndCol - 1) * 64;
    this.groundY = (bossCfg.groundRow || 10) * 64;
  }

  spawnBoss() {
    this.triggered = true;
    this.active = true;
    this.maxHp = 3 + this.world.id; // 4 HP (World 1) up to 8 HP (World 5 Final Boss!)
    this.hp = this.maxHp;
    this.attackIndex = 0;
    this.state = 'intro';
    this.stateTimer = 1100;
    this.invulnTimer = 0;

    AudioManager.playMusic('boss');
    AudioManager.playBossRoar();
    this.scene.cameras.main.shake(380, 0.012);

    const spawnX = (this.arenaMinX + this.arenaMaxX) * 0.62;
    const spawnY = this.groundY - 180;

    this.boss = this.scene.physics.add.sprite(spawnX, spawnY, this.world.bossSprite, 0);
    this.boss.setDepth(28);
    this.boss.body.setSize(96, 92);
    this.boss.body.setOffset(32, 54);
    this.boss.setCollideWorldBounds(true);

    const isFlyingBoss = this.world.id === 3 || this.world.id === 5;
    this.isFlyingBoss = isFlyingBoss;
    if (isFlyingBoss) {
      this.boss.body.setAllowGravity(false);
      this.scene.tweens.add({ targets: this.boss, y: this.groundY - 105, duration: 750, ease: 'Bounce.easeOut' });
    }

    this.scene.physics.add.collider(this.boss, this.obstacleManager.staticGround);

    // Player vs Boss Overlap: Stomp head to damage Boss!
    this.scene.physics.add.overlap(this.scene.player, this.boss, (player, boss) => {
      if (!this.active || this.defeated || this.invulnTimer > 0) return;

      const stompFromAbove =
        player.body.velocity.y > -60 && player.body.bottom <= boss.body.center.y + 22;

      if (stompFromAbove || player.isStarInvincible()) {
        player.setVelocityY(-540);
        player.jumpsUsed = 1;
        this.damageBoss();
      } else {
        this.scene.damagePlayer(boss.x);
      }
    });

    createFloatingText(
      this.scene,
      spawnX,
      this.groundY - 165,
      `👑 BOSS: ${this.world.bossName.toUpperCase()}!`,
      '#ffe047',
      26
    );

    this.scene.events.emit('boss-hud', {
      visible: true,
      name: this.world.bossName,
      hp: this.hp,
      maxHp: this.maxHp
    });
  }

  damageBoss() {
    this.hp = Math.max(0, this.hp - 1);
    this.invulnTimer = 900;
    this.boss.setFrame(3); // Hit / Dizzy frame
    AudioManager.playBossHit();
    this.scene.cameras.main.shake(220, 0.01);
    this.scene.emitSparkles(this.boss.x, this.boss.y - 20, 0xffe047, 24);
    createFloatingText(this.scene, this.boss.x, this.boss.y - 65, 'KENA! 💥 +300', '#7effa1', 24);
    this.scene.score += 300;

    this.scene.events.emit('boss-hud', {
      visible: this.hp > 0,
      name: this.world.bossName,
      hp: this.hp,
      maxHp: this.maxHp
    });

    if (this.hp <= 0) {
      this.defeatBoss();
    }
  }

  defeatBoss() {
    this.defeated = true;
    this.active = false;
    this.boss.body.setVelocity(0, 0);
    this.boss.body.enable = false;
    this.boss.setFrame(4); // Defeated flat frame!

    AudioManager.playWin();
    SaveManager.recordBossDefeated(this.world.id);
    this.scene.cameras.main.shake(450, 0.014);

    // Multi-burst cartoon fireworks explosion!
    for (let i = 0; i < 5; i++) {
      this.scene.time.delayedCall(i * 180, () => {
        if (!this.boss) return;
        const ox = Phaser.Math.Between(-50, 50);
        const oy = Phaser.Math.Between(-50, 20);
        this.scene.emitSparkles(this.boss.x + ox, this.boss.y + oy, 0xffe047, 28);
        this.scene.confettiEmitter.emitParticleAt(this.boss.x + ox, this.boss.y + oy, 22);
      });
    }

    // Spawn massive coin shower reward!
    for (let c = -4; c <= 4; c++) {
      this.coinManager.spawnSingleCoin(this.boss.x + c * 32, this.groundY - 48, false);
    }

    createFloatingText(
      this.scene,
      this.boss.x,
      this.boss.y - 80,
      `🏆 ${this.world.bossName.toUpperCase()} KALAH! +1000`,
      '#fff275',
      27
    );
    this.scene.score += 1000;
    this.scene.bossDefeatedFlag = true;

    this.scene.tweens.add({
      targets: this.boss,
      alpha: 0,
      scaleX: 1.4,
      scaleY: 0.4,
      delay: 950,
      duration: 500,
      onComplete: () => {
        if (this.exitDoor) {
          this.exitDoor.setVisible(true);
          this.exitDoor.body.enable = true;
          if (this.scene.exitGlow) this.scene.exitGlow.setVisible(true);
          createFloatingText(this.scene, this.exitDoor.x, this.exitDoor.y - 60, '✨ PINTU KELUAR TERBUKA! ✨', '#7effa1', 24);
        }
      }
    });
  }

  executeAttackPattern(player) {
    const pattern = this.attackIndex % 3;
    this.attackIndex++;
    const dir = player.x < this.boss.x ? -1 : 1;
    this.boss.setFlipX(dir > 0);
    this.boss.setFrame(2); // Attack roar frame!
    AudioManager.playBossRoar();

    if (pattern === 0) {
      // Attack 1: Big Leap / Swoop Charge across Arena!
      if (this.isFlyingBoss) {
        this.scene.tweens.add({
          targets: this.boss,
          x: Phaser.Math.Clamp(player.x, this.arenaMinX + 80, this.arenaMaxX - 80),
          y: this.groundY - 58,
          duration: 650,
          yoyo: true,
          ease: 'Sine.easeInOut'
        });
      } else {
        this.boss.setVelocity(dir * 235, -520);
      }
    } else if (pattern === 1) {
      // Attack 2: Projectiles / Rolling Boulder / Fireball Fan!
      const isFire = this.world.id >= 4;
      this.enemyManager.fireProjectile(this.boss.x + dir * 40, this.boss.y - 25, dir * 230, -30, isFire);
      if (this.world.id >= 3) {
        this.enemyManager.fireProjectile(this.boss.x + dir * 40, this.boss.y - 45, dir * 185, -130, isFire);
      }
      if (this.world.id === 2 || this.world.id === 4) {
        this.obstacleManager.spawnRollingBoulder(this.boss.x + dir * 48, this.groundY - 40, dir, false);
      }
    } else {
      // Attack 3: Summon Helper Slime OR Ceiling Rain with clear '!' Warning Signs!
      if (this.world.id === 1) {
        this.enemyManager.spawnOne({
          key: 'enemy_green_slime',
          col: (this.arenaMinX + 120) / 64,
          row: this.groundY / 64,
          minCol: this.arenaMinX / 64,
          maxCol: this.arenaMaxX / 64,
          speed: 85
        });
      } else {
        for (let i = 0; i < 3; i++) {
          const rx = Phaser.Math.Linear(this.arenaMinX + 90, this.arenaMaxX - 90, i / 2);
          const warn = this.scene.add.image(rx, this.groundY - 260, 'danger_sign').setDepth(50);
          this.scene.time.delayedCall(650, () => {
            warn.destroy();
            if (!this.active) return;
            this.enemyManager.fireProjectile(rx, this.groundY - 310, 0, 260, this.world.id === 5);
          });
        }
      }
    }
  }

  update(time, delta, player) {
    if (!this.cfg || this.defeated || !player) return;

    if (!this.triggered && player.x >= this.triggerX) {
      this.spawnBoss();
      return;
    }

    if (!this.active || !this.boss) return;

    if (this.invulnTimer > 0) {
      this.invulnTimer -= delta;
      this.boss.setAlpha(Math.floor(this.invulnTimer / 80) % 2 === 0 ? 0.5 : 1);
      if (this.invulnTimer <= 0) {
        this.boss.setAlpha(1);
        this.boss.setFrame(0);
      }
    }

    // Keep boss inside arena bounds
    if (this.boss.x < this.arenaMinX) {
      this.boss.x = this.arenaMinX;
      this.boss.body.setVelocityX(Math.abs(this.boss.body.velocity.x));
    } else if (this.boss.x > this.arenaMaxX) {
      this.boss.x = this.arenaMaxX;
      this.boss.body.setVelocityX(-Math.abs(this.boss.body.velocity.x));
    }

    this.stateTimer -= delta;
    if (this.state === 'intro') {
      if (this.stateTimer <= 0) {
        this.state = 'patrol';
        this.stateTimer = 1600;
      }
    } else if (this.state === 'patrol') {
      const dir = player.x < this.boss.x ? -1 : 1;
      this.boss.setFlipX(dir > 0);
      if (this.invulnTimer <= 0) {
        this.boss.setFrame(Math.floor(time / 240) % 2);
      }
      if (this.isFlyingBoss) {
        this.boss.x += dir * 95 * (delta / 1000);
        this.boss.y = this.groundY - 95 + Math.sin(time * 0.004) * 24;
      } else if (this.boss.body.blocked.down) {
        this.boss.setVelocityX(dir * 105);
      }

      if (this.stateTimer <= 0) {
        this.state = 'attack';
        this.stateTimer = 1250;
        this.executeAttackPattern(player);
      }
    } else if (this.state === 'attack') {
      if (this.stateTimer <= 0) {
        // Rest/Vulnerable breather so kids have a clear fair chance to stomp!
        this.state = 'rest';
        this.stateTimer = 1500;
        this.boss.setVelocityX(0);
        if (this.isFlyingBoss) {
          this.scene.tweens.add({ targets: this.boss, y: this.groundY - 58, duration: 350 });
        }
        this.boss.setFrame(3);
      }
    } else if (this.state === 'rest') {
      if (this.stateTimer <= 0) {
        this.state = 'patrol';
        this.stateTimer = 1650;
        this.boss.setFrame(0);
      }
    }
  }
}
