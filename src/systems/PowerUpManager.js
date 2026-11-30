import { POWERUP_TYPES } from '../config/worlds.js';
import { AudioManager } from './AudioManager.js';
import { createFloatingText } from './UIHelper.js';

export class PowerUpManager {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.group = scene.physics.add.group({ allowGravity: false });

    // Remaining ms for timed power-ups
    this.timers = {
      super_jump: 0,
      magnet: 0,
      speed: 0,
      star_power: 0
    };
  }

  spawnPowerUps(powerUpDefs = []) {
    for (const def of powerUpDefs) {
      const cfg = POWERUP_TYPES[def.type] || POWERUP_TYPES.shield;
      const x = def.col * 64 + 32;
      const y = def.row * 64 + 20;
      const item = this.group.create(x, y, cfg.iconKey);
      item.powerType = cfg.id;
      item.setDepth(26);
      item.body.setCircle(22, 6, 6);

      this.scene.tweens.add({
        targets: item,
        y: y - 10,
        scale: 1.08,
        duration: 750,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  setupOverlap(onExtraHeart, onChange) {
    this.onChange = onChange;
    this.scene.physics.add.overlap(this.player, this.group, (_p, item) => {
      if (!item.active) return;
      item.disableBody(true, true);
      this.activatePowerUp(item.powerType, item.x, item.y, onExtraHeart);
    });
  }

  activatePowerUp(type, x, y, onExtraHeart) {
    const cfg = POWERUP_TYPES[type];
    if (!cfg) return;

    AudioManager.playPowerUp();
    this.scene.emitSparkles(x, y, 0xfff275, 22);
    createFloatingText(this.scene, x, y - 24, `⚡ ${cfg.name.toUpperCase()}!`, cfg.color, 23);

    if (type === 'shield') {
      this.player.grantShield();
    } else if (type === 'extra_heart') {
      if (onExtraHeart) onExtraHeart();
    } else if (type === 'super_jump') {
      this.timers.super_jump = cfg.durationMs;
      this.player.powerMods.superJump = true;
    } else if (type === 'magnet') {
      this.timers.magnet = cfg.durationMs;
      this.player.powerMods.magnet = true;
    } else if (type === 'speed') {
      this.timers.speed = cfg.durationMs;
      this.player.powerMods.speed = true;
    } else if (type === 'star_power') {
      this.timers.star_power = cfg.durationMs;
      this.player.powerMods.starPower = true;
    }

    if (this.onChange) this.onChange(this.getActiveList());
  }

  update(delta) {
    let changed = false;
    for (const key of Object.keys(this.timers)) {
      if (this.timers[key] > 0) {
        this.timers[key] = Math.max(0, this.timers[key] - delta);
        if (this.timers[key] === 0) {
          if (key === 'super_jump') this.player.powerMods.superJump = false;
          if (key === 'magnet') this.player.powerMods.magnet = false;
          if (key === 'speed') this.player.powerMods.speed = false;
          if (key === 'star_power') this.player.powerMods.starPower = false;
          changed = true;
        }
      }
    }
    if (changed && this.onChange) {
      this.onChange(this.getActiveList());
    }
  }

  getActiveList() {
    const list = [];
    if (this.player.hasShield) {
      list.push({ id: 'shield', name: 'Shield', ratio: 1, iconKey: 'powerup_shield' });
    }
    for (const [k, rem] of Object.entries(this.timers)) {
      if (rem > 0) {
        const cfg = POWERUP_TYPES[k];
        list.push({
          id: k,
          name: cfg.name,
          ratio: rem / cfg.durationMs,
          iconKey: cfg.iconKey
        });
      }
    }
    return list;
  }
}
