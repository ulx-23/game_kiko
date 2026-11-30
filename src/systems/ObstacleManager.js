import Phaser from 'phaser';
import { AudioManager } from './AudioManager.js';
import { createFloatingText } from './UIHelper.js';

/**
 * ObstacleManager — Manages all 15+ interactive obstacle & puzzle mechanics:
 *  1. Pit gaps (lubang jurang)
 *  2. Ground spikes (paku tanah)
 *  3. Moving platforms (platform bergerak)
 *  4. Crumbling platforms (platform runtuh + respawn)
 *  5. Vanishing platforms (platform menghilang berkedip)
 *  6. Rolling boulders / Giant snowballs (batu berguling / bola salju + pooled!)
 *  7. Flame jets (api menyembur + indikator bahaya)
 *  8. Jumping fireballs (bola api lava)
 *  9. Water current / Wind push / Sandstorm (air berarus & angin pendorong)
 * 10. Quicksand (pasir hisap)
 * 11. Slippery ice (permukaan es licin)
 * 12. Breaking ice + Falling icicles/rocks (es pecah + es/batu jatuh dari atas berindikator '!')
 * 13. Rope bridges (jembatan tali gantung)
 * 14. Spear traps (tombak jebakan muncul berkala)
 * 15. Spring pads & Bouncy mushrooms (platform pegas)
 * + Puzzle Switches & Gates + Rising/Falling Lava Tide!
 */
export class ObstacleManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;

    this.staticGround = scene.physics.add.staticGroup();
    this.slipperyTiles = scene.physics.add.staticGroup();
    this.oneWayPlatforms = scene.physics.add.staticGroup();
    this.oneWaySlipperyPlatforms = scene.physics.add.staticGroup();
    this.ropeBridgeTiles = scene.physics.add.staticGroup();
    this.movingPlatforms = scene.physics.add.group({ allowGravity: false, immovable: true });
    this.crumblePlatforms = scene.physics.add.group({ allowGravity: false, immovable: true });
    this.vanishPlatforms = scene.physics.add.group({ allowGravity: false, immovable: true });
    this.springPads = scene.physics.add.staticGroup();
    this.mushrooms = scene.physics.add.staticGroup();
    this.spikes = scene.physics.add.staticGroup();
    this.quicksandZones = scene.physics.add.staticGroup();
    this.currentZones = scene.physics.add.staticGroup();
    this.spearTraps = scene.physics.add.group({ allowGravity: false, immovable: true });
    this.flamePillars = scene.physics.add.group({ allowGravity: false, immovable: true });
    this.fireballs = scene.physics.add.group({ allowGravity: false });
    this.fallingHazards = scene.physics.add.group({ allowGravity: false });
    this.puzzleSwitches = scene.physics.add.staticGroup();
    this.puzzleGates = scene.physics.add.staticGroup();

    // Pooled Rolling Boulders / Snowballs
    this.boulderPool = scene.physics.add.group({
      classType: Phaser.Physics.Arcade.Image,
      maxSize: 16
    });

    this.movingList = [];
    this.vanishList = [];
    this.flameList = [];
    this.spearList = [];
    this.fireballList = [];
    this.fallingList = [];
    this.boulderSpawners = [];
    this.lavaTide = null;
  }

  buildFromLevel(levelData) {
    const w = this.world;

    // Ground segments + visual subsurface fill
    for (const seg of levelData.groundSegments || []) {
      for (let c = seg.startCol; c <= seg.endCol; c++) {
        const x = c * 64 + 32;
        const y = seg.row * 64 + 32;
        if (seg.slippery) {
          const ice = this.slipperyTiles.create(x, y, 'ice_slippery');
          ice.refreshBody();
        } else {
          const tile = this.staticGround.create(x, y, w.tileKey);
          tile.refreshBody();
        }
        for (let r = seg.row + 1; r <= 15; r++) {
          this.scene.add.image(x, r * 64 + 32, w.tileKey).setTint(0xc8b6a6).setDepth(1);
        }
      }
    }

    // Static elevated platforms (one-way from below/sides so springs & jumps never snag on underside or walls!)
    for (const plat of levelData.platforms || []) {
      for (let c = plat.startCol; c <= plat.endCol; c++) {
        const x = c * 64 + 32;
        const y = plat.row * 64 + 24;
        if (plat.slippery) {
          const ice = this.oneWaySlipperyPlatforms.create(x, y, 'ice_slippery').setScale(1, 0.72);
          ice.refreshBody();
          ice.body.checkCollision.down = false;
          ice.body.checkCollision.left = false;
          ice.body.checkCollision.right = false;
        } else {
          const tile = this.oneWayPlatforms.create(x, y, w.tileKey).setScale(1, 0.72);
          tile.refreshBody();
          tile.body.checkCollision.down = false;
          tile.body.checkCollision.left = false;
          tile.body.checkCollision.right = false;
        }
      }
    }

    // Crates
    for (const cr of levelData.crates || []) {
      this.staticGround.create(cr.col * 64 + 32, cr.row * 64 - 32, 'crate_wood').refreshBody();
    }

    // Rope Bridges (#13)
    for (const rb of levelData.ropeBridges || []) {
      for (let c = rb.startCol; c <= rb.endCol; c++) {
        const midSag = Math.sin(((c - rb.startCol) / Math.max(1, rb.endCol - rb.startCol)) * Math.PI) * 10;
        const plank = this.ropeBridgeTiles.create(c * 64 + 32, rb.row * 64 + 14 + midSag, 'rope_bridge');
        plank.refreshBody();
      }
    }

    // Moving Platforms (#3)
    for (const mp of levelData.movingPlatforms || []) {
      const sx = mp.col * 64 + 64;
      const sy = mp.row * 64 + 18;
      const ex = mp.endCol * 64 + 64;
      const ey = mp.endRow * 64 + 18;
      const sp = this.movingPlatforms.create(sx, sy, 'platform_moving');
      sp.setImmovable(true);
      sp.body.setAllowGravity(false);
      sp.body.checkCollision.down = false;
      sp.body.checkCollision.left = false;
      sp.body.checkCollision.right = false;
      this.movingList.push({ sprite: sp, sx, sy, ex, ey, duration: mp.duration || 2200, elapsed: 0 });
    }

    // Crumbling Platforms & Breaking Ice (#4 & #12)
    for (const cp of levelData.crumblingPlatforms || []) {
      const tex = cp.ice ? 'ice_breakable' : 'tile_crumble';
      const count = cp.len || 2;
      for (let i = 0; i < count; i++) {
        const x = (cp.col + i) * 64 + 32;
        const y = cp.row * 64 + 18;
        const tile = this.crumblePlatforms.create(x, y, tex, 0);
        tile.setImmovable(true);
        tile.body.setAllowGravity(false);
        tile.body.checkCollision.down = false;
        tile.body.checkCollision.left = false;
        tile.body.checkCollision.right = false;
        tile.body.setSize(60, 28);
        tile.body.setOffset(2, 4);
        tile.homeX = x;
        tile.homeY = y;
        tile.crumbling = false;
      }
    }

    // Vanishing Platforms (#5)
    for (const vp of levelData.vanishingPlatforms || []) {
      const count = vp.len || 2;
      const groupSprites = [];
      for (let i = 0; i < count; i++) {
        const sp = this.vanishPlatforms.create((vp.col + i) * 64 + 32, vp.row * 64 + 20, 'tile_vanish', 0);
        sp.setImmovable(true);
        sp.body.setAllowGravity(false);
        sp.body.checkCollision.down = false;
        sp.body.checkCollision.left = false;
        sp.body.checkCollision.right = false;
        sp.body.setSize(56, 26);
        sp.body.setOffset(4, 8);
        groupSprites.push(sp);
      }
      this.vanishList.push({
        sprites: groupSprites,
        offsetMs: vp.offsetMs || 0,
        cycleMs: vp.cycleMs || 4400
      });
    }

    // Spring Pads & Bouncy Mushrooms (#15)
    for (const s of levelData.springs || []) {
      const sp = this.springPads.create(s.col * 64 + 32, s.row * 64 - 22, 'spring_pad', 0);
      sp.body.setSize(52, 34);
      sp.body.setOffset(6, 12);
      sp.nextTriggerAt = 0;
    }
    for (const m of levelData.mushrooms || []) {
      const mush = this.mushrooms.create(m.col * 64 + 32, m.row * 64 - 30, 'mushroom_bounce', 0);
      mush.body.setSize(52, 38);
      mush.body.setOffset(6, 24);
      mush.nextTriggerAt = 0;
    }

    // Ground Spikes (#2)
    for (const sp of levelData.spikes || []) {
      const spike = this.spikes.create(sp.col * 64 + 32, sp.row * 64 - 18, w.spikeKey);
      spike.body.setSize(40, 20);
      spike.body.setOffset(12, 18);
    }

    // Quicksand (#10)
    for (const qs of levelData.quicksands || []) {
      for (let c = qs.startCol; c <= qs.endCol; c++) {
        const q = this.quicksandZones.create(c * 64 + 32, qs.row * 64 + 34, 'quicksand_tile').setDepth(22);
        q.body.setSize(60, 48);
      }
    }

    // Water Current / Mountain Wind / Sandstorm Gust Zones (#9)
    for (const cz of levelData.currentZones || []) {
      for (let c = cz.startCol; c <= cz.endCol; c++) {
        const z = this.currentZones.create(c * 64 + 32, cz.row * 64 - 20, 'water_current');
        z.pushX = cz.pushX || -120;
        if (cz.pushX < 0) z.setFlipX(true);
        if (cz.isWind) z.setAlpha(0.45).setTint(0xdff9fb);
        z.refreshBody();
      }
    }

    // Spear Traps (#14) with visual golden glint warning!
    for (const st of levelData.spearTraps || []) {
      const x = st.col * 64 + 32;
      const y = st.row * 64 - 38;
      const trap = this.spearTraps.create(x, y, 'spear_trap', 0).setDepth(21);
      trap.body.setSize(22, 54);
      trap.body.setOffset(13, 22);
      trap.body.enable = false;
      const warn = this.scene.add.image(x, y - 34, 'danger_sign').setScale(0.65).setVisible(false).setDepth(45);
      this.spearList.push({ sprite: trap, warn, offsetMs: st.offsetMs || 0 });
    }

    // Flame Jets (#7) with nozzle + warning sign before flame burst!
    for (const fj of levelData.flameJets || []) {
      const x = fj.col * 64 + 32;
      const baseY = fj.row * 64 - 14;
      this.scene.add.image(x, baseY, 'flame_jet_base').setDepth(23);
      const pillar = this.flamePillars.create(x, baseY - 62, 'flame_pillar', 0).setDepth(22);
      pillar.setVisible(false);
      pillar.body.enable = false;
      pillar.body.setSize(28, 92);
      const warn = this.scene.add.image(x, baseY - 38, 'danger_sign').setScale(0.7).setVisible(false).setDepth(45);
      this.flameList.push({ pillar, warn, offsetMs: fj.offsetMs || 0 });
    }

    // Jumping Fireballs (#8)
    for (const fb of levelData.fireballs || []) {
      const x = fb.col * 64 + 32;
      const baseY = (fb.baseRow || 11.8) * 64;
      const sp = this.fireballs.create(x, baseY, 'fireball_lava', 0).setDepth(24);
      sp.play('fireball-burn');
      sp.body.setCircle(16, 8, 8);
      this.fireballList.push({
        sprite: sp,
        baseY,
        jumpHeight: fb.jumpHeight || 320,
        offset: fb.offset || 0
      });
    }

    // Falling Icicles / Stalactites / Hot Rocks (#12) with '!' Shake Indicator!
    for (const fh of levelData.fallingHazards || []) {
      const x = fh.col * 64 + 32;
      const y = fh.row * 64 + 24;
      const frame = w.id === 3 ? 1 : w.id === 5 ? 2 : 0;
      const sp = this.fallingHazards.create(x, y, 'falling_hazard', frame).setDepth(24);
      sp.body.setSize(28, 48);
      const warn = this.scene.add.image(x, y + 42, 'danger_sign').setScale(0.7).setVisible(false).setDepth(45);
      this.fallingList.push({
        sprite: sp,
        warn,
        homeX: x,
        homeY: y,
        state: 'idle', // idle -> warn -> fall -> cooldown
        timer: 0
      });
    }

    // Rolling Boulder / Snowball Spawners (#6) with '!' Indicator!
    for (const bs of levelData.boulderSpawners || []) {
      const x = bs.col * 64 + 32;
      const y = bs.row * 64 - 32;
      const warn = this.scene.add.image(x, y - 36, 'danger_sign').setScale(0.78).setVisible(false).setDepth(45);
      this.boulderSpawners.push({
        x,
        y,
        dir: bs.dir || -1,
        snow: w.id === 3,
        intervalMs: bs.intervalMs || 4200,
        timer: 1200,
        warned: false,
        warn
      });
    }

    // Simple Kid-Friendly Puzzle Switch + Gate!
    for (const pz of levelData.puzzles || []) {
      const sw = this.puzzleSwitches.create(pz.switchCol * 64 + 32, pz.switchRow * 64 - 20, 'puzzle_switch', 0);
      sw.pressed = false;
      sw.refreshBody();

      const gate = this.puzzleGates.create(pz.gateCol * 64 + 24, pz.gateRow * 64 - 64, 'puzzle_gate');
      gate.refreshBody();
      sw.linkedGate = gate;
    }

    // Rising & Falling Lava Tide in World 5!
    if (levelData.lavaTide) {
      this.lavaBaseY = levelData.heightPx - 28;
      this.lavaGraphic = this.scene.add.rectangle(
        levelData.widthPx / 2,
        this.lavaBaseY,
        levelData.widthPx + 800,
        280,
        0xff4500,
        0.86
      ).setOrigin(0.5, 0.135).setDepth(19);
      this.lavaTide = { amp: levelData.lavaTide.amp || 26 };
    }
  }

  spawnRollingBoulder(x, y, dir, isSnow = false) {
    const tex = isSnow ? 'snowball_roll' : 'boulder_roll';
    const b = this.boulderPool.get(x, y, tex);
    if (!b) return;
    b.setActive(true).setVisible(true).setScale(0.92).setDepth(24);
    b.body.enable = true;
    b.body.setAllowGravity(true);
    b.body.setBounce(0.25);
    b.body.setCircle(26, 6, 6);
    b.body.setVelocity(dir * 185, -40);
    b.lifespan = 5200;
  }

  hasSolidTileAbove(tile) {
    const checkGroup = (group) => {
      const children = group.getChildren();
      for (let i = 0; i < children.length; i++) {
        const other = children[i];
        if (!other.active || !other.body || other === tile) continue;
        if (
          Math.abs(other.body.center.x - tile.body.center.x) < 42 &&
          other.body.bottom <= tile.body.top + 8 &&
          other.body.bottom >= tile.body.top - 72
        ) {
          return true;
        }
      }
      return false;
    };
    return checkGroup(this.staticGround) || checkGroup(this.slipperyTiles);
  }

  applyLedgeCornerForgiveness(player, tile) {
    if (
      !(player.body.blocked.down || player.body.touching.down) &&
      player.body.velocity.y >= -150 &&
      player.body.bottom > tile.body.top + 1 &&
      player.body.bottom <= tile.body.top + 18 &&
      (player.body.center.x < tile.body.left + 14 || player.body.center.x > tile.body.right - 14) &&
      !this.hasSolidTileAbove(tile)
    ) {
      const lift = player.body.bottom - tile.body.top + 1;
      player.y -= lift;
      player.body.y -= lift;
      player.body.velocity.y = Math.max(0, player.body.velocity.y);
    }
    return true;
  }

  setupCollisions(player, enemyGroup, onPlayerHit) {
    this.scene.physics.add.collider(player, this.staticGround, null, (p, tile) =>
      this.applyLedgeCornerForgiveness(p, tile)
    );
    this.scene.physics.add.collider(player, this.oneWayPlatforms);
    this.scene.physics.add.collider(player, this.oneWaySlipperyPlatforms, () => {
      player.onSlipperyIce = true;
    });
    this.scene.physics.add.collider(player, this.ropeBridgeTiles);
    this.scene.physics.add.collider(player, this.movingPlatforms);
    this.scene.physics.add.collider(player, this.puzzleGates);
    this.scene.physics.add.collider(this.boulderPool, this.staticGround);
    this.scene.physics.add.collider(this.boulderPool, this.oneWayPlatforms);

    if (enemyGroup) {
      this.scene.physics.add.collider(enemyGroup, this.ropeBridgeTiles);
      this.scene.physics.add.collider(enemyGroup, this.slipperyTiles);
      this.scene.physics.add.collider(enemyGroup, this.oneWayPlatforms);
      this.scene.physics.add.collider(enemyGroup, this.oneWaySlipperyPlatforms);
    }

    // Slippery Ice sets ice friction + corner forgiveness
    this.scene.physics.add.collider(
      player,
      this.slipperyTiles,
      () => {
        player.onSlipperyIce = true;
      },
      (p, tile) => this.applyLedgeCornerForgiveness(p, tile)
    );

    // Crumbling Platform shakes then drops, then regenerates safely!
    this.scene.physics.add.collider(player, this.crumblePlatforms, (p, tile) => {
      if (tile.crumbling || !p.body.touching.down) return;
      tile.crumbling = true;
      tile.setFrame(1);
      AudioManager.playCrumble();
      this.scene.tweens.add({
        targets: tile,
        x: tile.homeX + 4,
        duration: 55,
        yoyo: true,
        repeat: 7,
        onComplete: () => {
          if (!tile.active) return;
          tile.body.enable = false;
          this.scene.tweens.add({
            targets: tile,
            y: tile.homeY + 75,
            alpha: 0,
            duration: 260,
            onComplete: () => {
              this.scene.time.delayedCall(2800, () => {
                if (!tile.scene) return;
                tile.setPosition(tile.homeX, tile.homeY);
                tile.setAlpha(1).setFrame(0);
                tile.body.enable = true;
                tile.crumbling = false;
              });
            }
          });
        }
      });
    });

    // Vanishing Platforms
    this.scene.physics.add.collider(player, this.vanishPlatforms);

    // Spring Pads & Mushrooms (overlap-based so running into spring preserves horizontal speed & launches accurately!)
    this.scene.physics.add.overlap(player, this.springPads, (p, sp) => {
      const now = this.scene.time.now;
      if (now < (sp.nextTriggerAt || 0)) return;
      if (p.body.velocity.y < -220 && p.body.bottom < sp.body.top + 10) return;
      if (p.body.bottom < sp.body.top) return;

      sp.nextTriggerAt = now + 200;
      p.y = Math.min(p.y, sp.body.top - p.body.height * 0.5 - 2);
      p.setVelocityY(-970);
      p.jumpsUsed = 1;
      p.isDoubleJumping = false;
      p.springLaunchTimer = 420;
      AudioManager.playSpring();
      sp.setFrame(1);
      this.scene.emitSparkles(sp.x, sp.y - 16, 0x7effa1, 14);
      this.scene.time.delayedCall(220, () => {
        if (sp.active) sp.setFrame(0);
      });
    });

    this.scene.physics.add.overlap(player, this.mushrooms, (p, mush) => {
      const now = this.scene.time.now;
      if (now < (mush.nextTriggerAt || 0)) return;
      if (p.body.velocity.y < -220 && p.body.bottom < mush.body.top + 10) return;
      if (p.body.bottom < mush.body.top) return;

      mush.nextTriggerAt = now + 200;
      p.y = Math.min(p.y, mush.body.top - p.body.height * 0.5 - 2);
      p.setVelocityY(-835);
      p.jumpsUsed = 1;
      p.isDoubleJumping = false;
      p.springLaunchTimer = 340;
      AudioManager.playSpring();
      mush.setFrame(1);
      this.scene.emitSparkles(mush.x, mush.y - 16, 0xffffff, 12);
      this.scene.time.delayedCall(220, () => {
        if (mush.active) mush.setFrame(0);
      });
    });

    // Quicksand & Water/Wind Current overlaps
    this.scene.physics.add.overlap(player, this.quicksandZones, () => {
      player.inQuicksand = true;
    });
    this.scene.physics.add.overlap(player, this.currentZones, (_p, z) => {
      player.externalPushX = z.pushX;
    });

    // Puzzle Switch opens Gate!
    this.scene.physics.add.overlap(player, this.puzzleSwitches, (_p, sw) => {
      if (sw.pressed) return;
      sw.pressed = true;
      sw.setFrame(1);
      AudioManager.playStar();
      createFloatingText(this.scene, sw.x, sw.y - 30, '🔓 GERBANG TERBUKA!', '#7effa1', 22);
      if (sw.linkedGate && sw.linkedGate.active) {
        sw.linkedGate.body.enable = false;
        this.scene.tweens.add({
          targets: sw.linkedGate,
          y: sw.linkedGate.y - 130,
          alpha: 0,
          duration: 500,
          onComplete: () => sw.linkedGate.destroy()
        });
      }
    });

    // Damaging Hazards
    this.scene.physics.add.overlap(player, this.spikes, (_p, s) => onPlayerHit(s.x));
    this.scene.physics.add.overlap(player, this.spearTraps, (_p, s) => onPlayerHit(s.x));
    this.scene.physics.add.overlap(player, this.flamePillars, (_p, s) => onPlayerHit(s.x));
    this.scene.physics.add.overlap(player, this.fireballs, (_p, s) => onPlayerHit(s.x));
    this.scene.physics.add.overlap(player, this.fallingHazards, (_p, s) => onPlayerHit(s.x));
    this.scene.physics.add.overlap(player, this.boulderPool, (_p, b) => {
      if (b.active) onPlayerHit(b.x);
    });
  }

  update(time, delta, player, onPlayerHit) {
    const dtSec = Math.max(0.001, delta / 1000);

    // 1. Moving Platforms
    for (const mp of this.movingList) {
      mp.elapsed += delta;
      const progress = (mp.elapsed % (mp.duration * 2)) / mp.duration;
      const t = progress <= 1 ? progress : 2 - progress;
      const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
      const nx = Phaser.Math.Linear(mp.sx, mp.ex, eased);
      const ny = Phaser.Math.Linear(mp.sy, mp.ey, eased);
      mp.sprite.body.setVelocity((nx - mp.sprite.x) / dtSec, (ny - mp.sprite.y) / dtSec);
    }

    // 2. Vanishing Platforms (Solid -> Warning Outline -> Invisible)
    for (const vp of this.vanishList) {
      const phase = (time + vp.offsetMs) % vp.cycleMs;
      const solidEnd = vp.cycleMs * 0.54;
      const warnEnd = vp.cycleMs * 0.72;
      for (const sp of vp.sprites) {
        if (phase < solidEnd) {
          sp.setVisible(true).setAlpha(1).setFrame(0);
          sp.body.enable = true;
        } else if (phase < warnEnd) {
          sp.setVisible(true).setAlpha(0.85).setFrame(1);
          sp.body.enable = true;
        } else {
          sp.setVisible(false);
          sp.body.enable = false;
        }
      }
    }

    // 3. Spear Traps (Safe -> Warning -> Extended)
    for (const st of this.spearList) {
      const phase = (time + st.offsetMs) % 3600;
      if (phase < 1700) {
        st.sprite.setFrame(0);
        st.sprite.body.enable = false;
        st.warn.setVisible(false);
      } else if (phase < 2500) {
        st.sprite.setFrame(0);
        st.sprite.body.enable = false;
        st.warn.setVisible(Math.floor(phase / 120) % 2 === 0);
      } else {
        st.sprite.setFrame(1);
        st.sprite.body.enable = true;
        st.warn.setVisible(false);
      }
    }

    // 4. Flame Jets (Rest -> Warning -> Fire Pillar)
    for (const fj of this.flameList) {
      const phase = (time + fj.offsetMs) % 4000;
      if (phase < 1900) {
        fj.pillar.setVisible(false);
        fj.pillar.body.enable = false;
        fj.warn.setVisible(false);
      } else if (phase < 2700) {
        fj.pillar.setVisible(false);
        fj.pillar.body.enable = false;
        fj.warn.setVisible(Math.floor(phase / 110) % 2 === 0);
      } else {
        fj.pillar.setVisible(true).setFrame(Math.floor(time / 90) % 2);
        fj.pillar.body.enable = true;
        fj.warn.setVisible(false);
      }
    }

    // 5. Jumping Fireballs
    for (const fb of this.fireballList) {
      const cycle = (Math.sin(time * 0.003 + fb.offset) + 1) * 0.5;
      const prevY = fb.sprite.y;
      fb.sprite.y = fb.baseY - cycle * fb.jumpHeight;
      fb.sprite.setFlipY(fb.sprite.y > prevY);
    }

    // 6. Falling Icicles / Stalactites / Rocks with proximity '!' warning
    for (const fh of this.fallingList) {
      if (fh.state === 'idle' && player) {
        if (Math.abs(player.x - fh.homeX) < 165 && player.y > fh.homeY) {
          fh.state = 'warn';
          fh.timer = 580;
          fh.warn.setVisible(true);
          AudioManager.playHazardWarn();
        }
      } else if (fh.state === 'warn') {
        fh.timer -= delta;
        fh.sprite.x = fh.homeX + Math.sin(time * 0.06) * 3.5;
        if (fh.timer <= 0) {
          fh.state = 'fall';
          fh.warn.setVisible(false);
          fh.sprite.x = fh.homeX;
          fh.sprite.body.setVelocityY(420);
        }
      } else if (fh.state === 'fall') {
        if (fh.sprite.y > this.scene.levelData.heightPx + 40) {
          fh.state = 'cooldown';
          fh.timer = 2600;
          fh.sprite.body.setVelocityY(0);
          fh.sprite.setVisible(false);
          fh.sprite.body.enable = false;
        }
      } else if (fh.state === 'cooldown') {
        fh.timer -= delta;
        if (fh.timer <= 0) {
          fh.state = 'idle';
          fh.sprite.setPosition(fh.homeX, fh.homeY).setVisible(true);
          fh.sprite.body.enable = true;
        }
      }
    }

    // 7. Rolling Boulder Spawners + Pool Lifecycle
    for (const bs of this.boulderSpawners) {
      bs.timer -= delta;
      if (bs.timer <= 750 && bs.timer > 0) {
        bs.warn.setVisible(Math.floor(bs.timer / 110) % 2 === 0);
      } else if (bs.timer <= 0) {
        bs.warn.setVisible(false);
        bs.timer = bs.intervalMs;
        if (player && Math.abs(player.x - bs.x) < 900) {
          this.spawnRollingBoulder(bs.x, bs.y, bs.dir, bs.snow);
        }
      }
    }

    const boulders = this.boulderPool.getChildren();
    for (let i = 0; i < boulders.length; i++) {
      const b = boulders[i];
      if (!b.active) continue;
      b.rotation += (b.body.velocity.x >= 0 ? 1 : -1) * 0.09;
      b.lifespan -= delta;
      if (b.lifespan <= 0 || b.y > this.scene.levelData.heightPx + 80) {
        this.boulderPool.killAndHide(b);
        b.body.enable = false;
      }
    }

    // 8. Rising & Falling Lava Tide (World 5)
    if (this.lavaTide && this.lavaGraphic) {
      const tideY = this.lavaBaseY + Math.sin(time * 0.0022) * this.lavaTide.amp;
      this.lavaGraphic.y = tideY;
      if (player && player.y + 24 > tideY - 26) {
        onPlayerHit(player.x);
      }
    }
  }
}
