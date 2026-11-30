import { WORLDS } from '../config/worlds.js';

const WORLD_HORIZON_DEPTH_COLORS = {
  1: 0x1e5c2e,
  2: 0x3b2d5e,
  3: 0x2c6e91,
  4: 0x9c5a1a,
  5: 0x420b15
};

export class WorldManager {
  static getWorldById(worldId) {
    return WORLDS[Math.max(0, Math.min(WORLDS.length - 1, worldId - 1))];
  }

  static getWorldForLevel(levelNumber) {
    const worldId = Math.min(5, Math.max(1, Math.ceil(levelNumber / 10)));
    return this.getWorldById(worldId);
  }

  constructor(scene, worldConfig, levelWidth, levelHeight) {
    this.scene = scene;
    this.world = worldConfig;
    this.levelWidth = levelWidth;
    this.levelHeight = levelHeight;
    this.butterflies = [];
    this.weatherEmitter = null;
    this.createParallaxAndAtmosphere();
  }

  createParallaxAndAtmosphere() {
    const w = this.world;

    // Sky Gradient (screen-space, redrawn on resize to cover zoomed viewport)
    this.sky = this.scene.add.graphics().setScrollFactor(0, 0).setDepth(-60);

    // Sub-horizon backdrop below y=740 for tall/portrait viewports
    this.subHorizon = this.scene.add.graphics().setScrollFactor(0, 1).setDepth(-42);

    // Sun / Crystal / Moon Light Glow
    const orbColor = w.id === 5 ? 0xff6b35 : w.id === 3 ? 0xe0fbfc : 0xfff59d;
    this.sun = this.scene.add.image(0, 0, 'particle_glow')
      .setScrollFactor(0, 0)
      .setScale(10)
      .setAlpha(0.45)
      .setTint(orbColor)
      .setDepth(-55);
    this.scene.tweens.add({ targets: this.sun, scale: 11.4, alpha: 0.62, duration: 2200, yoyo: true, repeat: -1 });

    // Clouds Layer (pinned near top of screen)
    this.bgClouds = this.scene.add.tileSprite(0, 40, 1600, 260, 'clouds_layer')
      .setOrigin(0, 0)
      .setScrollFactor(0, 0)
      .setAlpha(w.id === 5 ? 0.35 : 0.9)
      .setDepth(-50);

    // Far Castle / Waterfall in World 1 (anchored to world horizon Y)
    this.bgCastle =
      w.id === 1
        ? this.scene.add.tileSprite(0, this.levelHeight - 440, 1600, 420, 'bg_far_castle')
            .setOrigin(0, 0)
            .setScrollFactor(0, 1)
            .setDepth(-45)
        : null;

    // Mid Hills & Near Trees (anchored to world horizon Y)
    this.bgHills = this.scene.add.tileSprite(0, this.levelHeight - 360, 1600, 360, w.hillsKey)
      .setOrigin(0, 0)
      .setScrollFactor(0, 1)
      .setDepth(-40);

    this.bgTrees = this.scene.add.tileSprite(0, this.levelHeight - 300, 1600, 320, w.treesKey)
      .setOrigin(0, 0)
      .setScrollFactor(0, 1)
      .setDepth(-30);

    // Butterflies for World 1
    if (w.weather === 'forest') {
      for (let i = 0; i < 6; i++) {
        const bx = 220 + i * Math.max(380, this.levelWidth / 7);
        const by = 380 + (i % 3) * 65;
        const bf = this.scene.add.sprite(bx, by, 'butterfly_sheet', 0).setDepth(15).setScale(0.95);
        if (this.scene.anims.exists('butterfly-flap')) bf.play('butterfly-flap');
        this.butterflies.push({ sprite: bf, baseX: bx, baseY: by, phase: i * 1.3 });
      }
    }

    this.layout(this.scene.scale.width, this.scene.scale.height, this.scene.cameras.main?.zoom || 1);
  }

  layout(viewW, viewH, zoom = 1) {
    const w = this.world;
    const z = Math.max(0.25, zoom);
    const visW = viewW / z;
    const visH = viewH / z;
    const left = viewW / 2 - visW / 2;
    const top = viewH / 2 - visH / 2;

    const padX = 160;
    const spanW = visW + padX * 2;
    const startX = left - padX;

    // 1. Sky gradient covers entire zoomed screen
    this.sky.clear();
    this.sky.fillGradientStyle(w.skyTop, w.skyTop, w.skyBottom, w.skyBottom, 1);
    this.sky.fillRect(startX, top - 60, spanW, visH + 120);

    // 2. Sub-horizon earth/mist fill below y = levelHeight - 30 for portrait / tall views
    const deepCol = WORLD_HORIZON_DEPTH_COLORS[w.id] || 0x1e3c52;
    this.subHorizon.clear();
    this.subHorizon.fillGradientStyle(w.skyBottom, w.skyBottom, deepCol, deepCol, 0.92);
    this.subHorizon.fillRect(startX, this.levelHeight - 50, spanW, 1200);

    // 3. Sun/Orb
    this.sun.setPosition(left + visW * 0.8, top + Math.min(130, visH * 0.16));

    // 4. Parallax tileSprites sized to cover full horizontal viewport at current zoom
    this.bgClouds.setPosition(startX, top + Math.min(48, visH * 0.06));
    this.bgClouds.setSize(spanW, 260);

    if (this.bgCastle) {
      this.bgCastle.setPosition(startX, this.levelHeight - 440);
      this.bgCastle.setSize(spanW, 420);
    }

    this.bgHills.setPosition(startX, this.levelHeight - 360);
    this.bgHills.setSize(spanW, 360);

    this.bgTrees.setPosition(startX, this.levelHeight - 300);
    this.bgTrees.setSize(spanW, 320);

    // 5. Rebuild ambient weather emitter to match zoomed viewport bounds
    this.rebuildWeatherParticles(left, top, visW, visH);
  }

  rebuildWeatherParticles(left, top, visW, visH) {
    if (this.weatherEmitter) {
      this.weatherEmitter.destroy();
      this.weatherEmitter = null;
    }

    const w = this.world;
    if (w.weather === 'forest') {
      this.weatherEmitter = this.scene.add.particles(0, 0, 'leaf_particle', {
        x: { min: left, max: left + visW },
        y: top - 20,
        scale: { start: 0.85, end: 0.5 },
        rotate: { min: 0, max: 360 },
        speedY: { min: 28, max: 62 },
        speedX: { min: -30, max: 35 },
        lifespan: 6500,
        frequency: 360
      }).setScrollFactor(0, 0).setDepth(-15);
    } else if (w.weather === 'sandstorm') {
      this.weatherEmitter = this.scene.add.particles(0, 0, 'particle_glow', {
        x: left + visW + 20,
        y: { min: top, max: top + visH },
        scale: { start: 0.45, end: 0.1 },
        alpha: { start: 0.55, end: 0 },
        tint: [0xffeaa7, 0xfad390, 0xf6b93b],
        speedX: { min: -280, max: -140 },
        speedY: { min: -25, max: 25 },
        lifespan: 3400,
        frequency: 85
      }).setScrollFactor(0, 0).setDepth(12);
    } else {
      const isRising = w.weather === 'ember' || w.weather === 'sparkle';
      const tints =
        w.weather === 'snow'
          ? [0xffffff, 0xdff9fb]
          : w.weather === 'ember'
          ? [0xff793f, 0xffd32a, 0xff5252]
          : [0xd980fa, 0x7ed6df, 0xffffff];

      this.weatherEmitter = this.scene.add.particles(0, 0, 'particle_glow', {
        x: { min: left, max: left + visW },
        y: isRising ? top + visH + 10 : top - 10,
        scale: { start: 0.38, end: 0.08 },
        alpha: { start: 0.78, end: 0 },
        tint: tints,
        speedY: isRising ? { min: -75, max: -30 } : { min: 35, max: 85 },
        speedX: { min: -28, max: 28 },
        lifespan: 5200,
        frequency: 160
      }).setScrollFactor(0, 0).setDepth(-15);
    }
  }

  update(time) {
    const camX = this.scene.cameras.main.scrollX;
    this.bgClouds.tilePositionX = camX * 0.1 + time * 0.016;
    if (this.bgCastle) this.bgCastle.tilePositionX = camX * 0.18;
    this.bgHills.tilePositionX = camX * 0.34;
    this.bgTrees.tilePositionX = camX * 0.56;

    for (const b of this.butterflies) {
      if (b.sprite.active) {
        b.sprite.x = b.baseX + Math.sin(time * 0.0018 + b.phase) * 75;
        b.sprite.y = b.baseY + Math.cos(time * 0.0032 + b.phase) * 28;
        b.sprite.setFlipX(Math.cos(time * 0.0018 + b.phase) < 0);
      }
    }
  }
}
