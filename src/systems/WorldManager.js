import { WORLDS } from '../config/worlds.js';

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
    this.createParallaxAndAtmosphere();
  }

  createParallaxAndAtmosphere() {
    const { width, height } = this.scene.scale;
    const w = this.world;

    // Sky Gradient
    const sky = this.scene.add.graphics().setScrollFactor(0).setDepth(-60);
    sky.fillGradientStyle(w.skyTop, w.skyTop, w.skyBottom, w.skyBottom, 1);
    sky.fillRect(0, 0, width + 200, height + 200);

    // Sun / Crystal / Moon Light Glow
    const orbColor = w.id === 5 ? 0xff6b35 : w.id === 3 ? 0xe0fbfc : 0xfff59d;
    const sun = this.scene.add.image(width * 0.8, 108, 'particle_glow')
      .setScrollFactor(0.02)
      .setScale(10)
      .setAlpha(0.45)
      .setTint(orbColor)
      .setDepth(-55);
    this.scene.tweens.add({ targets: sun, scale: 11.4, alpha: 0.62, duration: 2200, yoyo: true, repeat: -1 });

    // Clouds Layer
    this.bgClouds = this.scene.add.tileSprite(0, 40, width + 300, 260, 'clouds_layer')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(w.id === 5 ? 0.35 : 0.9)
      .setDepth(-50);

    // Far Castle / Waterfall in World 1
    this.bgCastle =
      w.id === 1
        ? this.scene.add.tileSprite(0, height - 430, width + 300, 420, 'bg_far_castle')
            .setOrigin(0, 0)
            .setScrollFactor(0)
            .setDepth(-45)
        : null;

    // Mid Hills & Near Trees
    this.bgHills = this.scene.add.tileSprite(0, height - 360, width + 300, 360, w.hillsKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-40);

    this.bgTrees = this.scene.add.tileSprite(0, height - 300, width + 300, 320, w.treesKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-30);

    // Ambient Weather Effects per World!
    if (w.weather === 'forest') {
      // Falling green/gold leaves
      this.scene.add.particles(0, 0, 'leaf_particle', {
        x: { min: 0, max: width },
        y: -20,
        scale: { start: 0.85, end: 0.5 },
        rotate: { min: 0, max: 360 },
        speedY: { min: 28, max: 62 },
        speedX: { min: -30, max: 35 },
        lifespan: 6500,
        frequency: 360
      }).setScrollFactor(0).setDepth(-15);

      // Cute animated butterflies fluttering across the meadow!
      for (let i = 0; i < 6; i++) {
        const bx = 220 + i * Math.max(380, this.levelWidth / 7);
        const by = 380 + (i % 3) * 65;
        const bf = this.scene.add.sprite(bx, by, 'butterfly_sheet', 0).setDepth(15).setScale(0.95);
        if (this.scene.anims.exists('butterfly-flap')) bf.play('butterfly-flap');
        this.butterflies.push({ sprite: bf, baseX: bx, baseY: by, phase: i * 1.3 });
      }
    } else if (w.weather === 'sandstorm') {
      this.scene.add.particles(0, 0, 'particle_glow', {
        x: width + 20,
        y: { min: 0, max: height },
        scale: { start: 0.45, end: 0.1 },
        alpha: { start: 0.55, end: 0 },
        tint: [0xffeaa7, 0xfad390, 0xf6b93b],
        speedX: { min: -280, max: -140 },
        speedY: { min: -25, max: 25 },
        lifespan: 3400,
        frequency: 85
      }).setScrollFactor(0).setDepth(12);
    } else {
      const isRising = w.weather === 'ember' || w.weather === 'sparkle';
      const tints =
        w.weather === 'snow'
          ? [0xffffff, 0xdff9fb]
          : w.weather === 'ember'
          ? [0xff793f, 0xffd32a, 0xff5252]
          : [0xd980fa, 0x7ed6df, 0xffffff];

      this.scene.add.particles(0, 0, 'particle_glow', {
        x: { min: 0, max: width },
        y: isRising ? height + 10 : -10,
        scale: { start: 0.38, end: 0.08 },
        alpha: { start: 0.78, end: 0 },
        tint: tints,
        speedY: isRising ? { min: -75, max: -30 } : { min: 35, max: 85 },
        speedX: { min: -28, max: 28 },
        lifespan: 5200,
        frequency: 160
      }).setScrollFactor(0).setDepth(-15);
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
