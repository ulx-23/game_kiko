import Phaser from 'phaser';
import { LevelManager } from '../systems/LevelManager.js';
import { WorldManager } from '../systems/WorldManager.js';
import { ObstacleManager } from '../systems/ObstacleManager.js';
import { CoinManager } from '../systems/CoinManager.js';
import { PowerUpManager } from '../systems/PowerUpManager.js';
import { EnemyManager } from '../systems/EnemyManager.js';
import { BossManager } from '../systems/BossManager.js';
import { PlayerController } from '../systems/PlayerController.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { Player } from '../entities/Player.js';
import { FoxCompanion } from '../entities/FoxCompanion.js';
import { createFloatingText, bindSceneResize } from '../systems/UIHelper.js';
import { isTouchDevice } from '../systems/ResponsiveHelper.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    if (data?.levelNumber) {
      this.levelNumber = Phaser.Math.Clamp(Number(data.levelNumber), 1, 50);
    } else if (data?.worldId && data?.levelNum) {
      this.levelNumber = Phaser.Math.Clamp((data.worldId - 1) * 10 + data.levelNum, 1, 50);
    } else {
      this.levelNumber = 1;
    }
  }

  create() {
    this._isTransitioning = false;
    this.levelData = LevelManager.buildLevel(this.levelNumber);
    const { world, widthPx, heightPx } = this.levelData;

    this.cameras.main.fadeIn(280, 15, 25, 45);
    AudioManager.playMusic(world.musicKey);

    // Gameplay metrics & mission trackers
    this.maxLives = SaveManager.getMaxLives();
    this.lives = this.maxLives;
    this.score = 0;
    this.elapsedMs = 0;
    this.damageTakenCount = 0;
    this.chestsOpenedCount = 0;
    this.secretFoundFlag = false;
    this.bossDefeatedFlag = false;
    this.isGameOver = false;
    this.isLevelComplete = false;
    this.lastSecondTick = -1;

    this.checkpointPos = {
      x: this.levelData.spawn.col * 64 + 32,
      y: this.levelData.spawn.row * 64
    };

    this.physics.world.setBounds(0, 0, widthPx, heightPx + 220);
    this.physics.world.setBoundsCollision(true, true, true, false);

    // 1. WorldManager (Parallax, Clouds, Butterflies, Falling Leaves, Snow, Sandstorm, Embers)
    this.worldManager = new WorldManager(this, world, widthPx, heightPx);

    // 2. Shared Particle Emitters
    this.setupParticles();

    // 3. ObstacleManager (All 15+ Obstacles, Danger Signs, Puzzle Gates)
    this.obstacleManager = new ObstacleManager(this, world);
    this.obstacleManager.buildFromLevel(this.levelData);

    // 4. CoinManager (Object-Pooled Coins + Secret Bonus Room)
    this.coinManager = new CoinManager(this);
    this.coinManager.spawnCoins(this.levelData.coins, this.levelData.secretRoom);

    // 5. Chests, Hearts, Checkpoints & Exit Portal
    this.buildInteractiveProps();

    // 6. Player Kiko + PlayerController + Fox Companion Rubi
    this.player = new Player(this, this.checkpointPos.x, this.checkpointPos.y, world);
    this.playerController = new PlayerController(this, this.player);
    this.fox = new FoxCompanion(this, this.checkpointPos.x - 42, this.checkpointPos.y + 10);

    // 7. PowerUpManager (6 Power-Ups + HUD Timers)
    this.powerUpManager = new PowerUpManager(this, this.player);
    this.powerUpManager.spawnPowerUps(this.levelData.powerUps);

    // 8. EnemyManager (10 Enemy Types + Pooled Projectiles)
    this.enemyManager = new EnemyManager(this);
    this.enemyManager.spawnEnemies(this.levelData.enemies);

    // 9. BossManager (5 World Bosses on Levels 10, 20, 30, 40, 50)
    this.bossManager = new BossManager(
      this,
      world,
      this.enemyManager,
      this.obstacleManager,
      this.coinManager
    );
    if (this.levelData.isBoss) {
      this.bossManager.setupBossArena(this.levelData.bossArena, this.exitDoor);
    }

    // 10. Wire All Collisions & Overlaps
    this.setupAllCollisions();

    // 11. Level 1 Friendly In-World Tutorial Signs!
    if (this.levelNumber === 1) {
      this.createTutorialSigns();
    }

    // 12. Responsive Camera Follow & Resize Handling
    this.updateCameraLayout(this.scale.width, this.scale.height);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.12, 0, 22);

    bindSceneResize(this, (w, h) => {
      this.updateCameraLayout(w, h);
    });

    // 13. Launch HUD / Virtual Joystick Scene
    this.scene.stop('UIScene');
    this.scene.launch('UIScene', {
      levelNumber: this.levelNumber,
      worldId: this.levelData.worldId,
      title: this.levelData.title,
      worldName: world.name,
      isBoss: this.levelData.isBoss,
      mission: this.levelData.mission,
      maxLives: this.maxLives
    });

    this.time.delayedCall(80, () => {
      this.emitHudUpdate(0);
      this.events.emit('powerup-hud', this.powerUpManager.getActiveList());
    });

    this.events.once('shutdown', () => {
      this.scene.stop('UIScene');
    });
  }

  updateCameraLayout(viewW, viewH) {
    const cam = this.cameras.main;
    if (!cam || !this.levelData) return;

    const { widthPx, heightPx } = this.levelData;
    const isPortrait = viewH > viewW;

    let zoom = isPortrait
      ? Phaser.Math.Clamp(viewW / 680, 0.72, 1.08)
      : Phaser.Math.Clamp(viewH / 720, 0.72, 1.15);

    // Ensure visible width never exceeds level width
    zoom = Math.max(zoom, viewW / widthPx);

    const visH = viewH / zoom;
    let boundsY = 0;
    let boundsH = heightPx;

    if (visH > heightPx) {
      const extraH = visH - heightPx;
      const mode = SaveManager.getSettings().touchControls;
      const touchVisible = mode === 'always' || (mode === 'auto' && isTouchDevice(this));
      const bottomPad = touchVisible && isPortrait
        ? Math.min(200, extraH * 0.34)
        : Math.min(64, extraH * 0.25);

      boundsY = -(extraH - bottomPad);
      boundsH = visH;
    }

    cam.setZoom(zoom);
    cam.setBounds(0, boundsY, widthPx, boundsH);

    if (this.worldManager) {
      this.worldManager.layout(viewW, viewH, zoom);
    }
  }

  setupParticles() {
    this.dustEmitter = this.add.particles(0, 0, 'particle_dust', {
      scale: { start: 0.75, end: 0 },
      alpha: { start: 0.8, end: 0 },
      speedX: { min: -45, max: 45 },
      speedY: { min: -55, max: -12 },
      lifespan: 360,
      emitting: false
    }).setDepth(29);

    this.sparkleEmitter = this.add.particles(0, 0, 'particle_glow', {
      scale: { start: 0.65, end: 0 },
      alpha: { start: 1, end: 0 },
      speed: { min: 50, max: 165 },
      lifespan: 500,
      blendMode: 'ADD',
      emitting: false
    }).setDepth(60);

    this.confettiEmitter = this.add.particles(0, 0, 'particle_confetti', {
      speedX: { min: -210, max: 210 },
      speedY: { min: -350, max: -95 },
      gravityY: 420,
      rotate: { min: 0, max: 360 },
      scale: { start: 1.15, end: 0.5 },
      tint: [0xff4757, 0x2ed573, 0x1e90ff, 0xffd32a, 0xff6b81, 0x70a1ff],
      lifespan: 1500,
      emitting: false
    }).setDepth(90);
  }

  emitDust(x, y, count = 5) {
    this.dustEmitter.emitParticleAt(x, y, count);
  }

  emitSparkles(x, y, color = 0xffe047, count = 12) {
    this.sparkleEmitter.setParticleTint(color);
    this.sparkleEmitter.emitParticleAt(x, y, count);
  }

  createTutorialSigns() {
    const hints = [
      { x: 220, y: 520, text: '◀ ▶ / Joystick:\nBergerak' },
      { x: 560, y: 500, text: 'Spasi / ▲:\nLompat & Double Jump!' },
      { x: 960, y: 490, text: 'Pegas Hijau:\nLompat Ruang Rahasia!' }
    ];
    hints.forEach((h) => {
      const box = this.add.graphics().setDepth(14);
      box.fillStyle(0xfff9db, 0.9);
      box.fillRoundedRect(h.x - 95, h.y - 30, 190, 56, 14);
      box.lineStyle(2.5, 0x8c521e, 1);
      box.strokeRoundedRect(h.x - 95, h.y - 30, 190, 56, 14);
      this.add.text(h.x, h.y - 2, h.text, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#4a2c11',
        align: 'center'
      }).setOrigin(0.5).setDepth(15);
    });
  }

  buildInteractiveProps() {
    this.chestsGroup = this.physics.add.staticGroup();
    this.heartsGroup = this.physics.add.group({ allowGravity: false });
    this.checkpointsGroup = this.physics.add.staticGroup();

    for (const ch of this.levelData.chests) {
      const chest = this.chestsGroup.create(ch.col * 64 + 36, ch.row * 64 - 28, 'chest_sheet', 0);
      chest.opened = false;
      chest.refreshBody();
    }

    for (const h of this.levelData.hearts) {
      const heart = this.heartsGroup.create(h.col * 64 + 32, h.row * 64 + 24, 'heart_item');
      this.tweens.add({ targets: heart, scale: 1.14, duration: 600, yoyo: true, repeat: -1 });
    }

    for (const cp of this.levelData.checkpoints) {
      const post = this.checkpointsGroup.create(cp.col * 64 + 32, cp.row * 64 - 44, 'checkpoint_sheet', 0);
      post.activated = false;
      post.refreshBody();
    }

    const ex = this.levelData.exitPortal.col * 64 + 32;
    const ey = this.levelData.exitPortal.row * 64 - 56;
    this.exitGlow = this.add.image(ex, ey, 'particle_glow').setScale(4.6).setAlpha(0.48).setTint(0xa8ffdb).setDepth(18);
    this.tweens.add({ targets: this.exitGlow, scale: 5.5, alpha: 0.72, duration: 1000, yoyo: true, repeat: -1 });

    this.exitDoor = this.physics.add.staticSprite(ex, ey, 'exit_door', 0).setDepth(20);
    this.exitDoor.play('portal-glow');
    this.exitDoor.body.setSize(54, 96);
    this.exitDoor.refreshBody();
  }

  setupAllCollisions() {
    this.obstacleManager.setupCollisions(
      this.player,
      this.enemyManager.group,
      (hazardX) => this.damagePlayer(hazardX)
    );

    this.coinManager.setupOverlap(this.player, () => {
      this.score += 25;
      this.emitHudUpdate(1);
    });

    this.powerUpManager.setupOverlap(
      () => this.grantExtraHeart(),
      (activeList) => this.events.emit('powerup-hud', activeList)
    );

    this.enemyManager.setupCollisions(this.player, this.obstacleManager.staticGround, {
      onEnemyDefeated: (pts) => {
        this.score += pts;
        this.emitHudUpdate(1);
      },
      onPlayerHit: (hx) => this.damagePlayer(hx)
    });

    // Hearts
    this.physics.add.overlap(this.player, this.heartsGroup, (_p, heart) => {
      heart.disableBody(true, true);
      this.grantExtraHeart(heart.x, heart.y);
    });

    // Treasure Chests
    this.physics.add.overlap(this.player, this.chestsGroup, (_p, chest) => {
      if (chest.opened) return;
      chest.opened = true;
      chest.setFrame(1);
      this.chestsOpenedCount++;
      this.coinManager.collected += 5;
      this.score += 250;
      AudioManager.playChest();
      this.emitSparkles(chest.x, chest.y - 20, 0xffd32a, 24);
      this.confettiEmitter.emitParticleAt(chest.x, chest.y - 24, 16);
      createFloatingText(this, chest.x, chest.y - 42, 'PETI HARTA! +5 KOIN', '#ffe047', 22);
      this.emitHudUpdate(1);
    });

    // Checkpoints
    this.physics.add.overlap(this.player, this.checkpointsGroup, (_p, cp) => {
      if (cp.activated) return;
      cp.activated = true;
      cp.setFrame(1);
      this.checkpointPos = { x: cp.x, y: cp.y - 16 };
      this.score += 100;
      AudioManager.playCheckpoint();
      this.emitSparkles(cp.x, cp.y - 24, 0x7effa1, 20);
      createFloatingText(this, cp.x, cp.y - 54, '🚩 CHECKPOINT!', '#7effa1', 23);
      this.emitHudUpdate(1);
    });

    // Finish Portal
    this.physics.add.overlap(this.player, this.exitDoor, () => {
      if (this.exitDoor.visible) {
        this.handleLevelComplete();
      }
    });
  }

  grantExtraHeart(x = this.player.x, y = this.player.y) {
    if (this.lives < this.maxLives) {
      this.lives++;
      createFloatingText(this, x, y - 20, '+1 NYAWA ❤️', '#ff6b81', 22);
    } else {
      this.score += 150;
      createFloatingText(this, x, y - 20, 'NYAWA PENUH! +150', '#ff6b81', 19);
    }
    AudioManager.playHeal();
    this.emitSparkles(x, y, 0xff6b81, 14);
    this.emitHudUpdate(1);
  }

  damagePlayer(hazardX) {
    if (this.isLevelComplete || this.isGameOver) return;
    const res = this.player.triggerHurt(hazardX);
    if (res === 'shield_blocked') {
      this.emitSparkles(this.player.x, this.player.y, 0x48dbfb, 20);
      createFloatingText(this, this.player.x, this.player.y - 45, 'PERISAI MELINDUNGI!', '#48dbfb', 21);
      this.events.emit('powerup-hud', this.powerUpManager.getActiveList());
      return;
    }
    if (!res) return;

    this.damageTakenCount++;
    this.lives = Math.max(0, this.lives - 1);
    this.cameras.main.shake(180, 0.008);
    this.emitSparkles(this.player.x, this.player.y, 0xff6b6b, 14);
    createFloatingText(this, this.player.x, this.player.y - 42, 'ADUH!', '#ff6b6b', 23);
    this.emitHudUpdate(2);

    if (this.lives <= 0) {
      this.triggerGameOver();
    }
  }

  triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    AudioManager.playGameOver();
    this.player.setVelocity(0, -240);
    this.time.delayedCall(650, () => {
      this.events.emit('game-over', {
        levelNumber: this.levelNumber,
        worldId: this.levelData.worldId,
        score: this.score
      });
    });
  }

  isMissionCompleted(finalCheck = false) {
    const m = this.levelData.mission;
    if (!m) return true;
    const elapsedSec = Math.floor(this.elapsedMs / 1000);
    if (m.type === 'stomp') return this.enemyManager.defeatedCount >= m.target;
    if (m.type === 'chest') return this.chestsOpenedCount >= m.target;
    if (m.type === 'secret') return this.secretFoundFlag;
    if (m.type === 'boss') return this.bossDefeatedFlag;
    if (m.type === 'no_damage') return finalCheck ? this.damageTakenCount === 0 : false;
    if (m.type === 'time') return finalCheck ? elapsedSec <= m.target : false;
    return false;
  }

  calculateEarnedStars(finalCheck = false) {
    let stars = finalCheck ? 1 : 0; // 1 Star: Complete Level
    const coins = this.coinManager.collected;
    if (coins >= this.levelData.targetCoins2Star) {
      stars = Math.max(stars, 2); // 2 Stars: Majority of coins
    }
    if (coins >= this.levelData.targetCoins3Star && this.isMissionCompleted(finalCheck)) {
      stars = 3; // 3 Stars: Nearly all coins + Bonus Mission!
    }
    return stars;
  }

  handleLevelComplete() {
    if (this.isLevelComplete || this.isGameOver) return;
    this.isLevelComplete = true;

    this.player.triggerWin();
    AudioManager.playWin();

    this.confettiEmitter.emitParticleAt(this.exitDoor.x, this.exitDoor.y - 30, 52);
    this.emitSparkles(this.exitDoor.x, this.exitDoor.y - 20, 0xfff275, 32);
    createFloatingText(this, this.player.x, this.player.y - 60, 'HOREEE! LEVEL SELESAI!', '#fff275', 26);

    const elapsedSec = Math.max(1, Math.floor(this.elapsedMs / 1000));
    const missionDone = this.isMissionCompleted(true);
    const starsEarned = this.calculateEarnedStars(true);
    this.score += 300 + this.lives * 100 + (missionDone ? 250 : 0);

    const newAchievements = SaveManager.completeLevel({
      levelNumber: this.levelNumber,
      starsEarned,
      scoreEarned: this.score,
      coinsEarned: this.coinManager.collected,
      elapsedSec,
      missionDone
    });

    this.emitHudUpdate(1);

    this.time.delayedCall(950, () => {
      this.events.emit('level-win', {
        levelNumber: this.levelNumber,
        worldId: this.levelData.worldId,
        stars: starsEarned,
        coins: this.coinManager.collected,
        totalCoins: this.coinManager.totalSpawned,
        score: this.score,
        elapsedSec,
        missionDesc: this.levelData.mission?.desc || '',
        missionDone,
        newAchievements
      });
    });
  }

  emitHudUpdate(faceFrame = 0) {
    this.events.emit('hud-update', {
      lives: this.lives,
      coins: this.coinManager.collected,
      totalCoins: this.coinManager.totalSpawned,
      liveStars: this.calculateEarnedStars(false),
      score: this.score,
      elapsedSec: Math.floor(this.elapsedMs / 1000),
      missionDone: this.isMissionCompleted(false),
      faceFrame
    });
  }

  update(time, delta) {
    this.worldManager.update(time);
    this.obstacleManager.update(time, delta, this.player, (hx) => this.damagePlayer(hx));
    this.enemyManager.update(time, delta, this.player);
    this.bossManager.update(time, delta, this.player);

    if (this.isGameOver) return;

    if (!this.isLevelComplete) {
      this.elapsedMs += delta;
      const sec = Math.floor(this.elapsedMs / 1000);
      if (sec !== this.lastSecondTick) {
        this.lastSecondTick = sec;
        this.emitHudUpdate(0);
      }
    }

    this.powerUpManager.update(delta);
    this.coinManager.update(this.player, () => {
      this.secretFoundFlag = true;
      SaveManager.recordSecretRoomFound();
      this.score += 300;
      this.emitHudUpdate(1);
    });

    this.playerController.update(time, delta);
    this.fox.update(this.player, this.coinManager, delta);

    // Pit Fall Check -> Respawn at Checkpoint or Game Over
    if (this.player.y > this.levelData.heightPx + 85 && !this.isLevelComplete) {
      this.damageTakenCount++;
      this.lives = Math.max(0, this.lives - 1);
      AudioManager.playHurt();
      this.cameras.main.shake(180, 0.009);
      this.emitHudUpdate(2);

      if (this.lives > 0) {
        this.player.respawnAt(this.checkpointPos.x, this.checkpointPos.y);
        this.fox.snapTo(this.checkpointPos.x, this.checkpointPos.y);
        createFloatingText(this, this.checkpointPos.x, this.checkpointPos.y - 46, 'KEMBALI KE CHECKPOINT!', '#ffe047', 21);
      } else {
        this.triggerGameOver();
      }
    }
  }
}
