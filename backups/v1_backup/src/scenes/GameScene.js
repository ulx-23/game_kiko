import Phaser from 'phaser';
import { buildLevelData } from '../config/levels.js';
import { Player } from '../entities/Player.js';
import { FoxCompanion } from '../entities/FoxCompanion.js';
import { Enemy } from '../entities/Enemy.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createFloatingText } from '../systems/UIHelper.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.worldId = data?.worldId || 1;
    this.levelNum = data?.levelNum || 1;
  }

  create() {
    this._isTransitioning = false;
    this.levelData = buildLevelData(this.worldId, this.levelNum);
    const { world, widthPx, heightPx } = this.levelData;

    this.cameras.main.fadeIn(280, 15, 25, 45);
    AudioManager.playMusic(world.musicKey);

    // Session gameplay stats
    this.maxLives = SaveManager.getMaxLives();
    this.lives = this.maxLives;
    this.coinsCollected = 0;
    this.starsCollected = 0;
    this.score = 0;
    this.isGameOver = false;
    this.isLevelComplete = false;

    // Respawn / Checkpoint coordinates
    this.checkpointPos = {
      x: this.levelData.spawn.col * 64 + 32,
      y: this.levelData.spawn.row * 64
    };

    // Physics bounds (extra bottom margin so Kiko can fall into pit and trigger respawn)
    this.physics.world.setBounds(0, 0, widthPx, heightPx + 220);
    this.physics.world.setBoundsCollision(true, true, true, false);

    // 1. Multi-layer Parallax Cartoon Background & Weather Particles
    this.createBackgrounds(world, widthPx, heightPx);

    // 2. Particle Emitters (Dust, Gold Sparkles, Confetti)
    this.setupParticles(world);

    // 3. Build Level Geometry, Moving Platforms, Obstacles, Items, Chests, Checkpoints & Exit Door
    this.buildWorldObjects(world);

    // 4. Create Kiko & Companion Fox Rubi
    this.player = new Player(this, this.checkpointPos.x, this.checkpointPos.y, world);
    this.fox = new FoxCompanion(this, this.checkpointPos.x - 42, this.checkpointPos.y + 10);

    // 5. Setup Collisions & Overlaps
    this.setupCollisions();

    // 6. Camera Smooth Follow
    this.cameras.main.setBounds(0, 0, widthPx, heightPx);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.12, 0, 24);

    // 7. Keyboard + Mobile Touch Input State
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE
    });

    this.touchInput = {
      left: false,
      right: false,
      jump: false,
      prevJump: false
    };

    // 8. Launch Parallel HUD / Controls / Modal Scene
    this.scene.stop('UIScene');
    this.scene.launch('UIScene', {
      worldId: this.worldId,
      levelNum: this.levelNum,
      title: this.levelData.title,
      worldName: world.name,
      maxLives: this.maxLives
    });

    // Intro Level Banner
    this.time.delayedCall(80, () => this.emitHudUpdate(0));

    this.events.once('shutdown', () => {
      this.scene.stop('UIScene');
    });
  }

  createBackgrounds(world, widthPx, heightPx) {
    const { width, height } = this.scale;

    // Sky gradient fixed to camera
    const sky = this.add.graphics().setScrollFactor(0).setDepth(-50);
    sky.fillGradientStyle(world.skyTop, world.skyTop, world.skyBottom, world.skyBottom, 1);
    sky.fillRect(0, 0, width + 200, height + 200);

    // Sun / Moon ambient light orb
    const orbColor = world.id === 5 ? 0xff6b35 : world.id === 3 ? 0xe0fbfc : 0xfff59d;
    this.add.image(width * 0.82, 110, 'particle_glow')
      .setScrollFactor(0.03)
      .setScale(9)
      .setAlpha(0.45)
      .setTint(orbColor)
      .setDepth(-45);

    this.bgClouds = this.add.tileSprite(0, 50, width + 400, 260, 'clouds_layer')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(world.id === 5 ? 0.35 : 0.88)
      .setDepth(-40);

    if (world.id === 1) {
      this.bgCastle = this.add.tileSprite(0, height - 430, width + 400, 420, 'bg_far_castle')
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(-35);
    } else {
      this.bgCastle = null;
    }

    this.bgHills = this.add.tileSprite(0, height - 360, width + 400, 360, world.hillsKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-30);

    this.bgTrees = this.add.tileSprite(0, height - 300, width + 400, 320, world.treesKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-20);

    // Pit hazard glow at very bottom (water / abyss / glowing magma in World 5)
    if (world.id === 5) {
      const lavaStrip = this.add.graphics().setDepth(5);
      lavaStrip.fillStyle(0xff4d00, 0.88);
      lavaStrip.fillRect(0, heightPx - 34, widthPx, 80);
    }
  }

  setupParticles(world) {
    this.dustEmitter = this.add.particles(0, 0, 'particle_dust', {
      scale: { start: 0.75, end: 0 },
      alpha: { start: 0.8, end: 0 },
      speedX: { min: -45, max: 45 },
      speedY: { min: -55, max: -12 },
      lifespan: 380,
      emitting: false
    }).setDepth(29);

    this.sparkleEmitter = this.add.particles(0, 0, 'particle_glow', {
      scale: { start: 0.65, end: 0 },
      alpha: { start: 1, end: 0 },
      speed: { min: 50, max: 165 },
      lifespan: 520,
      blendMode: 'ADD',
      emitting: false
    }).setDepth(60);

    this.confettiEmitter = this.add.particles(0, 0, 'particle_confetti', {
      speedX: { min: -200, max: 200 },
      speedY: { min: -340, max: -90 },
      gravityY: 420,
      rotate: { min: 0, max: 360 },
      scale: { start: 1.1, end: 0.5 },
      tint: [0xff4757, 0x2ed573, 0x1e90ff, 0xffd32a, 0xff6b81, 0x70a1ff],
      lifespan: 1500,
      emitting: false
    }).setDepth(90);

    // Ambient world weather particles fixed to camera
    const weatherColors = {
      leaf: [0x93f55b, 0xffe066],
      sparkle: [0xd980fa, 0x7ed6df, 0xffffff],
      snow: [0xffffff, 0xdff9fb],
      sand: [0xffeaa7, 0xfad390],
      ember: [0xff793f, 0xffd32a, 0xff5252]
    };
    const isRising = world.weather === 'ember' || world.weather === 'sparkle';
    this.add.particles(0, 0, 'particle_glow', {
      x: { min: 0, max: this.scale.width },
      y: isRising ? this.scale.height + 10 : -10,
      scale: { start: 0.35, end: 0.08 },
      alpha: { start: 0.7, end: 0 },
      tint: weatherColors[world.weather] || [0xffffff],
      speedY: isRising ? { min: -65, max: -25 } : { min: 30, max: 75 },
      speedX: { min: -25, max: 25 },
      lifespan: 5500,
      frequency: 190
    }).setScrollFactor(0).setDepth(-10);
  }

  emitDust(x, y, count = 5) {
    this.dustEmitter.emitParticleAt(x, y, count);
  }

  emitSparkles(x, y, color = 0xffe047, count = 12) {
    this.sparkleEmitter.setParticleTint(color);
    this.sparkleEmitter.emitParticleAt(x, y, count);
  }

  buildWorldObjects(world) {
    this.staticGround = this.physics.add.staticGroup();
    this.movingPlatforms = this.physics.add.group({ allowGravity: false, immovable: true });
    this.mushrooms = this.physics.add.staticGroup();
    this.spikes = this.physics.add.staticGroup();
    this.coinsGroup = this.physics.add.group({ allowGravity: false });
    this.starsGroup = this.physics.add.group({ allowGravity: false });
    this.heartsGroup = this.physics.add.group({ allowGravity: false });
    this.chestsGroup = this.physics.add.staticGroup();
    this.checkpointsGroup = this.physics.add.staticGroup();
    this.enemiesGroup = this.physics.add.group();
    this.fireballsGroup = this.physics.add.group({ allowGravity: false });

    // Ground segments (top surface + deep dirt column down to bottom)
    for (const seg of this.levelData.groundSegments) {
      for (let c = seg.startCol; c <= seg.endCol; c++) {
        const x = c * 64 + 32;
        const y = seg.row * 64 + 32;
        const topTile = this.staticGround.create(x, y, world.tileKey);
        topTile.refreshBody();

        // Visual fill columns underneath
        for (let r = seg.row + 1; r <= 12; r++) {
          this.add.image(x, r * 64 + 32, world.tileKey).setTint(0xc8b6a6).setDepth(1);
        }
      }
    }

    // Floating static platforms
    for (const plat of this.levelData.platforms) {
      for (let c = plat.startCol; c <= plat.endCol; c++) {
        const tile = this.staticGround.create(c * 64 + 32, plat.row * 64 + 32, world.tileKey);
        tile.setScale(1, 0.72);
        tile.refreshBody();
      }
    }

    // Wooden Crates
    for (const cr of this.levelData.crates) {
      const crate = this.staticGround.create(cr.col * 64 + 32, cr.row * 64 - 32, 'crate_wood');
      crate.refreshBody();
    }

    // Velocity-driven Moving Platforms (carries player smoothly!)
    this.movingPlatformData = [];
    for (const mp of this.levelData.movingPlatforms) {
      const sx = mp.col * 64 + 64;
      const sy = mp.row * 64 + 18;
      const ex = mp.endCol * 64 + 64;
      const ey = mp.endRow * 64 + 18;
      const sprite = this.movingPlatforms.create(sx, sy, 'platform_moving');
      sprite.setImmovable(true);
      sprite.body.setAllowGravity(false);
      sprite.body.checkCollision.down = false;
      sprite.body.checkCollision.left = false;
      sprite.body.checkCollision.right = false;

      this.movingPlatformData.push({
        sprite,
        sx,
        sy,
        ex,
        ey,
        duration: mp.duration || 2200,
        elapsed: 0
      });
    }

    // Bouncy Red Mushrooms
    for (const m of this.levelData.mushrooms) {
      const mush = this.mushrooms.create(m.col * 64 + 32, m.row * 64 - 30, 'mushroom_bounce', 0);
      mush.body.setSize(48, 34);
      mush.body.setOffset(8, 28);
    }

    // World Spikes (forgiving smaller hitbox so kids don't feel cheated)
    for (const sp of this.levelData.spikes) {
      const spike = this.spikes.create(sp.col * 64 + 32, sp.row * 64 - 18, world.spikeKey);
      spike.body.setSize(42, 22);
      spike.body.setOffset(11, 16);
    }

    // Collectible Coins
    for (const c of this.levelData.coins) {
      const coin = this.coinsGroup.create(c.col * 64 + 32, c.row * 64 + 24, 'coin_sheet', 0);
      coin.play('coin-spin');
      coin.body.setCircle(18, 6, 6);
    }

    // 3 Collectible Stars per Level
    for (const st of this.levelData.stars) {
      const star = this.starsGroup.create(st.col * 64 + 32, st.row * 64 + 24, 'star_sheet', 0);
      star.body.setCircle(22, 6, 6);
      this.tweens.add({
        targets: star,
        y: star.y - 10,
        angle: { from: -6, to: 6 },
        duration: 850,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // Heart Pickups
    for (const h of this.levelData.hearts) {
      const heart = this.heartsGroup.create(h.col * 64 + 32, h.row * 64 + 24, 'heart_item');
      this.tweens.add({ targets: heart, scale: 1.14, duration: 600, yoyo: true, repeat: -1 });
    }

    // Treasure Chests
    for (const ch of this.levelData.chests) {
      const chest = this.chestsGroup.create(ch.col * 64 + 36, ch.row * 64 - 28, 'chest_sheet', 0);
      chest.opened = false;
      chest.refreshBody();
    }

    // Checkpoints
    for (const cp of this.levelData.checkpoints) {
      const post = this.checkpointsGroup.create(cp.col * 64 + 32, cp.row * 64 - 44, 'checkpoint_sheet', 0);
      post.activated = false;
      post.refreshBody();
    }

    // Enemies
    this.enemiesList = [];
    for (const enCfg of this.levelData.enemies) {
      const enemy = new Enemy(this, enCfg);
      this.enemiesGroup.add(enemy);
      this.enemiesList.push(enemy);
    }

    // World 5 Jumping Lava Fireballs
    this.fireballData = [];
    for (const fb of this.levelData.fireballs) {
      const x = fb.col * 64 + 32;
      const baseY = fb.baseRow * 64;
      const fSprite = this.fireballsGroup.create(x, baseY, 'fireball_lava', 0);
      fSprite.play('fireball-burn');
      fSprite.body.setCircle(16, 8, 8);
      this.fireballData.push({
        sprite: fSprite,
        baseY,
        jumpHeight: fb.jumpHeight || 320,
        offset: Math.random() * Math.PI * 2
      });
    }

    // Magical Exit Door / Portal at End of Level
    const ex = this.levelData.exitPortal.col * 64 + 32;
    const ey = this.levelData.exitPortal.row * 64 - 56;
    this.exitGlow = this.add.image(ex, ey, 'particle_glow').setScale(4.5).setAlpha(0.45).setTint(0xa8ffdb).setDepth(18);
    this.tweens.add({ targets: this.exitGlow, scale: 5.4, alpha: 0.7, duration: 1000, yoyo: true, repeat: -1 });

    this.exitDoor = this.physics.add.staticSprite(ex, ey, 'exit_door', 0).setDepth(20);
    this.exitDoor.play('portal-glow');
    this.exitDoor.body.setSize(54, 96);
    this.exitDoor.refreshBody();
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.staticGround);
    this.physics.add.collider(this.player, this.movingPlatforms);
    this.physics.add.collider(this.enemiesGroup, this.staticGround);

    // Bouncy Mushroom jump boost
    this.physics.add.collider(this.player, this.mushrooms, (player, mush) => {
      if (player.body.touching.down || player.y < mush.y - 10) {
        player.setVelocityY(-810);
        AudioManager.playSpring();
        mush.setFrame(1);
        this.emitSparkles(mush.x, mush.y - 16, 0xffffff, 10);
        createFloatingText(this, mush.x, mush.y - 36, 'BOING!', '#ff7675', 20);
        this.time.delayedCall(220, () => {
          if (mush.active) mush.setFrame(0);
        });
      }
    });

    // Coins
    this.physics.add.overlap(this.player, this.coinsGroup, (_player, coin) => {
      coin.disableBody(true, true);
      this.coinsCollected += 1;
      this.score += 25;
      AudioManager.playCoin();
      this.emitSparkles(coin.x, coin.y, 0xffd32a, 10);
      createFloatingText(this, coin.x, coin.y - 10, '+25', '#ffe047', 19);
      this.emitHudUpdate(1);
    });

    // Stars
    this.physics.add.overlap(this.player, this.starsGroup, (_player, star) => {
      star.disableBody(true, true);
      this.starsCollected = Math.min(3, this.starsCollected + 1);
      this.score += 200;
      AudioManager.playStar();
      this.emitSparkles(star.x, star.y, 0xfff275, 22);
      createFloatingText(this, star.x, star.y - 16, '★ BINTANG! +200', '#fff275', 24);
      this.emitHudUpdate(1);
    });

    // Hearts
    this.physics.add.overlap(this.player, this.heartsGroup, (_player, heart) => {
      heart.disableBody(true, true);
      if (this.lives < this.maxLives) {
        this.lives += 1;
        createFloatingText(this, heart.x, heart.y - 14, '+1 NYAWA ❤️', '#ff6b81', 22);
      } else {
        this.score += 150;
        createFloatingText(this, heart.x, heart.y - 14, 'NYAWA PENUH! +150', '#ff6b81', 20);
      }
      AudioManager.playHeal();
      this.emitSparkles(heart.x, heart.y, 0xff6b81, 16);
      this.emitHudUpdate(1);
    });

    // Treasure Chests
    this.physics.add.overlap(this.player, this.chestsGroup, (_player, chest) => {
      if (chest.opened) return;
      chest.opened = true;
      chest.setFrame(1);
      AudioManager.playChest();

      this.coinsCollected += 5;
      this.score += 250;
      this.emitSparkles(chest.x, chest.y - 20, 0xffd32a, 26);
      this.confettiEmitter.emitParticleAt(chest.x, chest.y - 24, 18);
      createFloatingText(this, chest.x, chest.y - 42, 'PETI HARTA! +5 KOIN', '#ffe047', 23);

      // Visual shower of jumping mini coins
      for (let i = -2; i <= 2; i++) {
        const bonusVisual = this.add.sprite(chest.x, chest.y - 20, 'coin_sheet').setScale(0.8).play('coin-spin').setDepth(55);
        this.tweens.add({
          targets: bonusVisual,
          x: chest.x + i * 26,
          y: chest.y - 78 - Math.abs(i) * 8,
          alpha: 0,
          duration: 680,
          ease: 'Quad.easeOut',
          onComplete: () => bonusVisual.destroy()
        });
      }
      this.emitHudUpdate(1);
    });

    // Checkpoints
    this.physics.add.overlap(this.player, this.checkpointsGroup, (_player, cp) => {
      if (cp.activated) return;
      cp.activated = true;
      cp.setFrame(1);
      this.checkpointPos = { x: cp.x, y: cp.y - 16 };
      this.score += 100;
      AudioManager.playCheckpoint();
      this.emitSparkles(cp.x, cp.y - 24, 0x7effa1, 20);
      createFloatingText(this, cp.x, cp.y - 54, '🚩 CHECKPOINT!', '#7effa1', 24);
      this.emitHudUpdate(1);
    });

    // Enemies: Stomp from above OR take damage!
    this.physics.add.overlap(this.player, this.enemiesGroup, (player, enemy) => {
      if (enemy.defeated || this.isLevelComplete || this.isGameOver) return;

      const playerFallingOntoHead =
        player.body.velocity.y > -45 && player.body.bottom <= enemy.body.center.y + 16;

      if (playerFallingOntoHead) {
        enemy.squish();
        player.setVelocityY(-455);
        this.score += 100;
        AudioManager.playStomp();
        this.emitSparkles(enemy.x, enemy.y, 0xa8ffdb, 16);
        createFloatingText(this, enemy.x, enemy.y - 20, 'MANTAP! +100', '#7effa1', 21);
        this.emitHudUpdate(1);
      } else {
        this.damagePlayer(enemy.x);
      }
    });

    // Spikes & Fireballs
    this.physics.add.overlap(this.player, this.spikes, (_player, spike) => {
      this.damagePlayer(spike.x);
    });
    this.physics.add.overlap(this.player, this.fireballsGroup, (_player, fb) => {
      this.damagePlayer(fb.x);
    });

    // Exit Portal -> Complete Level!
    this.physics.add.overlap(this.player, this.exitDoor, () => {
      this.handleLevelComplete();
    });
  }

  damagePlayer(hazardX) {
    if (this.isLevelComplete || this.isGameOver) return;
    const result = this.player.triggerHurt(hazardX);
    if (result === 'shield_blocked') {
      this.emitSparkles(this.player.x, this.player.y, 0x48dbfb, 20);
      createFloatingText(this, this.player.x, this.player.y - 45, 'PERISAI MELINDUNGI!', '#48dbfb', 21);
      return;
    }
    if (!result) return;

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
        worldId: this.worldId,
        levelNum: this.levelNum,
        score: this.score,
        coins: this.coinsCollected
      });
    });
  }

  handleLevelComplete() {
    if (this.isLevelComplete || this.isGameOver) return;
    this.isLevelComplete = true;

    this.player.triggerWin();
    AudioManager.playWin();

    // Confetti & Golden Light Celebration!
    this.confettiEmitter.emitParticleAt(this.exitDoor.x, this.exitDoor.y - 30, 48);
    this.emitSparkles(this.exitDoor.x, this.exitDoor.y - 20, 0xfff275, 32);
    createFloatingText(this, this.player.x, this.player.y - 60, 'HOREEE! MENANG!', '#fff275', 28);

    // Calculate final stars (minimum 1 star for completing the level, up to 3 from stars collected!)
    const earnedStars = Math.max(1, this.starsCollected);
    const lifeBonus = this.lives * 100;
    this.score += 300 + lifeBonus;

    SaveManager.completeLevel(
      this.worldId,
      this.levelNum,
      this.levelData.globalIndex,
      earnedStars,
      this.score,
      this.coinsCollected
    );

    this.emitHudUpdate(1);

    this.time.delayedCall(950, () => {
      this.events.emit('level-win', {
        worldId: this.worldId,
        levelNum: this.levelNum,
        globalIndex: this.levelData.globalIndex,
        stars: earnedStars,
        coins: this.coinsCollected,
        score: this.score
      });
    });
  }

  emitHudUpdate(faceFrame = 0) {
    this.events.emit('hud-update', {
      lives: this.lives,
      maxLives: this.maxLives,
      coins: this.coinsCollected,
      stars: this.starsCollected,
      score: this.score,
      faceFrame
    });
  }

  setTouchState(partial) {
    Object.assign(this.touchInput, partial);
  }

  update(time, delta) {
    // Parallax background scroll synced with camera
    const camX = this.cameras.main.scrollX;
    this.bgClouds.tilePositionX = camX * 0.12 + time * 0.015;
    if (this.bgCastle) this.bgCastle.tilePositionX = camX * 0.2;
    this.bgHills.tilePositionX = camX * 0.35;
    this.bgTrees.tilePositionX = camX * 0.58;

    // Update Moving Platforms via velocity so Arcade Physics transports Kiko seamlessly
    for (const mp of this.movingPlatformData) {
      mp.elapsed += delta;
      const progress = (mp.elapsed % (mp.duration * 2)) / mp.duration;
      const t = progress <= 1 ? progress : 2 - progress;
      const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
      const nextX = Phaser.Math.Linear(mp.sx, mp.ex, eased);
      const nextY = Phaser.Math.Linear(mp.sy, mp.ey, eased);
      const dtSec = Math.max(0.001, delta / 1000);
      mp.sprite.body.setVelocity((nextX - mp.sprite.x) / dtSec, (nextY - mp.sprite.y) / dtSec);
    }

    // Update Jumping Lava Fireballs (World 5)
    for (const fb of this.fireballData) {
      const cycle = (Math.sin(time * 0.0032 + fb.offset) + 1) * 0.5;
      const prevY = fb.sprite.y;
      fb.sprite.y = fb.baseY - cycle * fb.jumpHeight;
      fb.sprite.setFlipY(fb.sprite.y > prevY);
    }

    // Update Enemies
    for (const enemy of this.enemiesList) {
      if (enemy.active) enemy.update(time);
    }

    if (this.isGameOver) return;

    // Coin Magnet Shop Ability
    if (this.player.hasMagnet && !this.isLevelComplete) {
      this.coinsGroup.children.iterate((coin) => {
        if (coin && coin.active) {
          const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, coin.x, coin.y);
          if (dist < 210) {
            this.physics.moveToObject(coin, this.player, 390);
          }
        }
      });
    }

    // Combine Keyboard + Mobile On-Screen Touch Controls
    const kbLeft = this.cursors.left.isDown || this.keys.a.isDown;
    const kbRight = this.cursors.right.isDown || this.keys.d.isDown;
    const kbJumpJustPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w);
    const kbJumpJustReleased =
      Phaser.Input.Keyboard.JustUp(this.cursors.space) ||
      Phaser.Input.Keyboard.JustUp(this.cursors.up) ||
      Phaser.Input.Keyboard.JustUp(this.keys.w);

    const touchJumpJustPressed = this.touchInput.jump && !this.touchInput.prevJump;
    const touchJumpJustReleased = !this.touchInput.jump && this.touchInput.prevJump;
    this.touchInput.prevJump = this.touchInput.jump;

    const inputState = {
      left: kbLeft || this.touchInput.left,
      right: kbRight || this.touchInput.right,
      jumpJustPressed: kbJumpJustPressed || touchJumpJustPressed,
      jumpJustReleased: kbJumpJustReleased || touchJumpJustReleased
    };

    this.player.update(delta, inputState);
    this.fox.update(this.player);

    // Pit Fall Check -> Respawn at Checkpoint or Game Over
    if (this.player.y > this.levelData.heightPx + 85 && !this.isLevelComplete) {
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
