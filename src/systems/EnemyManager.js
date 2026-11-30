import Phaser from 'phaser';
import { Enemy } from '../entities/Enemy.js';
import { AudioManager } from './AudioManager.js';
import { createFloatingText } from './UIHelper.js';

export class EnemyManager {
  constructor(scene) {
    this.scene = scene;
    this.group = scene.physics.add.group();
    this.enemies = [];
    this.defeatedCount = 0;

    // Object Pool for Enemy Projectiles (Snowballs & Mini Dragon Fireballs)
    this.projectilePool = scene.physics.add.group({
      classType: Phaser.Physics.Arcade.Image,
      maxSize: 28,
      allowGravity: false
    });
  }

  spawnEnemies(enemyDefs = []) {
    for (const cfg of enemyDefs) {
      this.spawnOne(cfg);
    }
  }

  spawnOne(cfg) {
    const enemy = new Enemy(this.scene, cfg);
    this.group.add(enemy);
    this.enemies.push(enemy);
    return enemy;
  }

  fireProjectile(x, y, vx, vy, isFire = false) {
    const tex = isFire ? 'fireball_lava' : 'snowball_roll';
    const proj = this.projectilePool.get(x, y, tex);
    if (!proj) return;

    proj.setActive(true).setVisible(true).setScale(isFire ? 0.65 : 0.42).setDepth(27);
    proj.body.enable = true;
    proj.body.setAllowGravity(!isFire);
    if (!isFire) proj.body.setGravityY(-900); // Gentle snowball arc
    proj.body.setCircle(14, 10, 10);
    proj.body.setVelocity(vx, vy);
    proj.lifespan = 2800;
  }

  setupCollisions(player, staticGround, callbacks) {
    this.scene.physics.add.collider(this.group, staticGround);

    this.scene.physics.add.overlap(player, this.group, (p, enemy) => {
      if (enemy.defeated || this.scene.isLevelComplete || this.scene.isGameOver) return;

      // Star Power defeats enemies on contact!
      if (p.isStarInvincible()) {
        const res = enemy.takeStompHit();
        if (!res.defeated) enemy.takeStompHit();
        this.defeatedCount++;
        AudioManager.playStomp();
        this.scene.emitSparkles(enemy.x, enemy.y, 0xffe047, 16);
        createFloatingText(this.scene, enemy.x, enemy.y - 22, '★ STAR SMASH! +150', '#ffe047', 20);
        callbacks.onEnemyDefeated(150);
        return;
      }

      const fallingOntoHead = p.body.velocity.y > -55 && p.body.bottom <= enemy.body.center.y + 18;
      if (fallingOntoHead) {
        p.setVelocityY(-465);
        p.jumpsUsed = 1;
        AudioManager.playStomp();
        const res = enemy.takeStompHit();
        if (res.defeated) {
          this.defeatedCount++;
          this.scene.emitSparkles(enemy.x, enemy.y, 0xa8ffdb, 16);
          createFloatingText(this.scene, enemy.x, enemy.y - 20, 'MANTAP! +100', '#7effa1', 21);
          callbacks.onEnemyDefeated(100);
        } else {
          this.scene.emitSparkles(enemy.x, enemy.y - 10, 0xffffff, 10);
          createFloatingText(this.scene, enemy.x, enemy.y - 28, 'RETAK! INJAK LAGI!', '#ffe047', 19);
        }
      } else {
        callbacks.onPlayerHit(enemy.x);
      }
    });

    this.scene.physics.add.overlap(player, this.projectilePool, (_p, proj) => {
      if (!proj.active) return;
      this.projectilePool.killAndHide(proj);
      proj.body.enable = false;
      callbacks.onPlayerHit(proj.x);
    });
  }

  update(time, delta, player) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e && e.active) {
        e.update(time, delta, player, this);
      }
    }

    const projs = this.projectilePool.getChildren();
    for (let i = 0; i < projs.length; i++) {
      const p = projs[i];
      if (!p.active) continue;
      p.rotation += 0.12;
      p.lifespan -= delta;
      if (p.lifespan <= 0 || p.y > this.scene.levelData.heightPx + 80) {
        this.projectilePool.killAndHide(p);
        p.body.enable = false;
      }
    }
  }
}
