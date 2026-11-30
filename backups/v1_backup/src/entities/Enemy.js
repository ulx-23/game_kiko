import Phaser from 'phaser';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, config) {
    const x = config.col * 64 + 32;
    const y = config.row * 64 - 34;
    super(scene, x, y, config.key, 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.enemyType = config.type; // 'ground' | 'flying'
    this.texKey = config.key;
    this.speed = config.speed || 80;
    this.defeated = false;
    this.setDepth(25);

    this.body.setSize(42, 42);
    this.body.setOffset(15, 22);

    if (this.enemyType === 'flying') {
      this.body.setAllowGravity(false);
      this.baseY = y;
      this.ampY = config.ampY || 42;
      this.minX = x - 110;
      this.maxX = x + 110;
      this.phase = Math.random() * Math.PI * 2;
      this.setVelocityX(-this.speed);
    } else {
      this.minX = (config.minCol ?? config.col - 2) * 64 + 24;
      this.maxX = (config.maxCol ?? config.col + 2) * 64 + 40;
      this.setVelocityX(this.speed);
      this.setFlipX(true);
    }

    this.play(`${this.texKey}-move`);
  }

  update(time) {
    if (this.defeated || !this.body) return;

    if (this.x <= this.minX) {
      this.setVelocityX(Math.abs(this.speed));
      this.setFlipX(true);
    } else if (this.x >= this.maxX) {
      this.setVelocityX(-Math.abs(this.speed));
      this.setFlipX(false);
    } else if (this.body.blocked.left) {
      this.setVelocityX(Math.abs(this.speed));
      this.setFlipX(true);
    } else if (this.body.blocked.right) {
      this.setVelocityX(-Math.abs(this.speed));
      this.setFlipX(false);
    }

    if (this.enemyType === 'flying') {
      this.y = this.baseY + Math.sin(time * 0.0038 + this.phase) * this.ampY;
    }
  }

  squish() {
    if (this.defeated) return;
    this.defeated = true;
    this.body.enable = false;
    this.play(`${this.texKey}-squish`);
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
  }
}
