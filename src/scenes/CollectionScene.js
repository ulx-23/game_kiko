import Phaser from 'phaser';
import { ACHIEVEMENTS, DAILY_REWARDS, ENEMY_CATALOG, WORLDS } from '../config/worlds.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText, bindSceneResize } from '../systems/UIHelper.js';
import { getSafeInsets } from '../systems/ResponsiveHelper.js';

export class CollectionScene extends Phaser.Scene {
  constructor() {
    super('CollectionScene');
  }

  create() {
    this._isTransitioning = false;
    this.activeTab = 'rewards'; // 'rewards' | 'bestiary'
    this.cameras.main.fadeIn(240, 15, 25, 45);
    AudioManager.playMusic('menu');

    this.bg = this.add.graphics();
    this.topLayer = this.add.container(0, 0);
    this.contentContainer = this.add.container(0, 0);

    this.renderAll();
    bindSceneResize(this, () => this.renderAll());
  }

  renderAll() {
    const { width, height } = this.scale;
    const safe = getSafeInsets(this);
    const leftPad = Math.max(14, safe.left + 10);
    const rightPad = Math.max(14, safe.right + 10);
    const topPad = Math.max(12, safe.top + 8);
    const bottomPad = Math.max(12, safe.bottom + 10);
    const usableW = width - leftPad - rightPad;

    this.bg.clear();
    this.bg.fillGradientStyle(0x4b3869, 0x4b3869, 0x2c224d, 0x634b8a, 1);
    this.bg.fillRect(0, 0, width, height);

    this.topLayer.removeAll(true);

    const twoRowHeader = usableW < 920;

    const menuBtn = createCartoonButton(this, {
      x: leftPad + 72,
      y: topPad + 25,
      width: 144,
      height: 46,
      radius: 20,
      label: '⬅ MENU',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 19,
      onClick: () => fadeToScene(this, 'MenuScene')
    });
    this.topLayer.add(menuBtn);

    const pillW = Math.min(206, Math.max(168, usableW - 170));
    const pillX = width - rightPad - pillW;
    const coinBox = this.add.graphics();
    coinBox.fillStyle(0x1f1638, 0.9);
    coinBox.fillRoundedRect(pillX, topPad + 2, pillW, 46, 23);
    coinBox.lineStyle(3, 0xffd32a, 1);
    coinBox.strokeRoundedRect(pillX, topPad + 2, pillW, 46, 23);

    const coinSp = this.add.sprite(pillX + 28, topPad + 25, 'coin_sheet').setScale(0.7).play('coin-spin');
    this.coinText = this.add.text(pillX + 54, topPad + 25, `${SaveManager.getCoins()} Koin`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);
    this.topLayer.add([coinBox, coinSp, this.coinText]);

    const headerW = twoRowHeader ? Math.min(460, usableW) : Math.min(460, usableW - 400);
    const headerH = twoRowHeader ? 46 : 54;
    const headerY = twoRowHeader ? topPad + 58 : topPad + 2;

    const header = this.add.graphics();
    header.fillStyle(0x8c521e, 1);
    header.fillRoundedRect(width / 2 - headerW / 2, headerY, headerW, headerH, 20);
    header.lineStyle(5, 0x3b1d04, 1);
    header.strokeRoundedRect(width / 2 - headerW / 2, headerY, headerW, headerH, 20);

    const headerTxt = this.add.text(width / 2, headerY + headerH / 2, '🏆  KOLEKSI & HADIAH HARIAN', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: headerW < 380 ? '18px' : '23px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 5
    }).setOrigin(0.5);
    this.topLayer.add([header, headerTxt]);

    // Tab Switcher Buttons
    const tabY = headerY + headerH + 34;
    const tabW = Math.min(300, (usableW - 14) / 2);
    const tabGap = tabW / 2 + 7;

    const tabRewards = createCartoonButton(this, {
      x: width / 2 - tabGap,
      y: tabY,
      width: tabW,
      height: 44,
      radius: 18,
      label: tabW < 230 ? '🎁 HADIAH' : '🎁 HADIAH & PENCAPAIAN',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: tabW < 230 ? 15 : 17,
      onClick: () => {
        this.activeTab = 'rewards';
        this.renderTab();
      }
    });

    const tabBestiary = createCartoonButton(this, {
      x: width / 2 + tabGap,
      y: tabY,
      width: tabW,
      height: 44,
      radius: 18,
      label: tabW < 230 ? '📖 MONSTER' : '📖 ENSIKLOPEDIA MONSTER',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: tabW < 230 ? 15 : 17,
      onClick: () => {
        this.activeTab = 'bestiary';
        this.renderTab();
      }
    });

    this.topLayer.add([tabRewards, tabBestiary]);

    this.layoutRegion = {
      left: leftPad,
      right: width - rightPad,
      usableW,
      cx: width / 2,
      top: tabY + 32,
      bottom: height - bottomPad,
      availH: Math.max(280, height - bottomPad - (tabY + 32))
    };

    this.renderTab();
  }

  renderTab() {
    this.coinText.setText(`${SaveManager.getCoins()} Koin`);
    this.contentContainer.removeAll(true);
    if (this.activeTab === 'rewards') {
      this.renderRewardsAndAchievements();
    } else {
      this.renderBestiary();
    }
  }

  renderRewardsAndAchievements() {
    const { cx, usableW, top, availH } = this.layoutRegion;
    const boxW = Math.min(1120, usableW);
    const isWideDaily = boxW >= 960;

    // 1. Offline Local Daily Reward Strip
    const dailyH = isWideDaily ? 136 : 190;
    const dailyTop = top + 4;

    const dailyBox = this.add.graphics();
    dailyBox.fillStyle(0xfffdf6, 0.96);
    dailyBox.fillRoundedRect(cx - boxW / 2, dailyTop, boxW, dailyH, 24);
    dailyBox.lineStyle(5, 0xf6b93b, 1);
    dailyBox.strokeRoundedRect(cx - boxW / 2, dailyTop, boxW, dailyH, 24);

    const streak = SaveManager.data.dailyReward.streak || 0;
    const canClaim = SaveManager.canClaimDailyReward();
    const activeDayIdx = streak % DAILY_REWARDS.length;

    const dTitle = this.add.text(
      cx - boxW / 2 + 22,
      dailyTop + 20,
      '🎁 Hadiah Harian Lokal (Tanpa Internet):',
      {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: boxW < 620 ? '16px' : '19px',
        fontStyle: 'bold',
        color: '#d35400'
      }
    ).setOrigin(0, 0.5);
    this.contentContainer.add([dailyBox, dTitle]);

    if (isWideDaily) {
      const tileW = 96;
      const startX = cx - boxW / 2 + 72;
      const dy = dailyTop + 82;

      DAILY_REWARDS.forEach((amt, idx) => {
        const dx = startX + idx * 112;
        this.drawDailyTile(dx, dy, tileW, 66, amt, idx, activeDayIdx, canClaim, streak);
      });

      const claimBtn = createCartoonButton(this, {
        x: cx + boxW / 2 - 122,
        y: dailyTop + 76,
        width: 204,
        height: 54,
        radius: 20,
        label: canClaim ? '🎁 KLAIM HARI INI!' : '✓ SUDAH DIKLAIM',
        fillTop: canClaim ? 0x6ee03b : 0xb2bec3,
        fillBottom: canClaim ? 0x35a112 : 0x636e72,
        strokeColor: canClaim ? 0x1d5c07 : 0x2d3436,
        shadowColor: canClaim ? 0x1d5c07 : 0x2d3436,
        fontSize: 17,
        onClick: () => this.handleClaimDaily(cx + boxW / 2 - 122, dailyTop + 34)
      });
      this.contentContainer.add(claimBtn);
    } else {
      // Compact 7 tiles in 1 row (if >= 600) or 4 + 3 rows on portrait phone + full-width claim button
      const twoRowTiles = boxW < 600;
      if (!twoRowTiles) {
        const tileW = Math.min(92, (boxW - 60) / 7 - 8);
        const step = (boxW - 32) / 7;
        const dy = dailyTop + 78;
        DAILY_REWARDS.forEach((amt, idx) => {
          const dx = cx - boxW / 2 + 16 + (idx + 0.5) * step;
          this.drawDailyTile(dx, dy, tileW, 62, amt, idx, activeDayIdx, canClaim, streak);
        });
      } else {
        const step4 = (boxW - 30) / 4;
        const tileW = Math.min(104, step4 - 8);
        DAILY_REWARDS.forEach((amt, idx) => {
          const isRow1 = idx < 4;
          const col = isRow1 ? idx : idx - 4;
          const countInRow = isRow1 ? 4 : 3;
          const rowStart = cx - ((countInRow - 1) * step4) / 2;
          const dx = rowStart + col * step4;
          const dy = isRow1 ? dailyTop + 64 : dailyTop + 114;
          this.drawDailyTile(dx, dy, tileW, 44, amt, idx, activeDayIdx, canClaim, streak);
        });
      }

      const claimBtn = createCartoonButton(this, {
        x: cx,
        y: dailyTop + dailyH - 26,
        width: Math.min(270, boxW - 44),
        height: 40,
        radius: 18,
        label: canClaim ? '🎁 KLAIM HADIAH HARI INI!' : '✓ SUDAH DIKLAIM',
        fillTop: canClaim ? 0x6ee03b : 0xb2bec3,
        fillBottom: canClaim ? 0x35a112 : 0x636e72,
        strokeColor: canClaim ? 0x1d5c07 : 0x2d3436,
        shadowColor: canClaim ? 0x1d5c07 : 0x2d3436,
        fontSize: 16,
        onClick: () => this.handleClaimDaily(cx, dailyTop + dailyH - 60)
      });
      this.contentContainer.add(claimBtn);
    }

    // 2. 8 Achievements Grid
    SaveManager.evaluateAchievements();
    const achTop = dailyTop + dailyH + 14;
    const achAvailH = Math.max(180, availH - dailyH - 18);
    const cols = boxW >= 920 ? 2 : 1;
    const rows = Math.ceil(ACHIEVEMENTS.length / cols);
    const colGap = boxW / cols;
    const rowGap = achAvailH / rows;
    const cardW = cols === 2 ? Math.min(544, colGap - 16) : boxW;
    const cardH = Math.min(76, rowGap - 8);

    ACHIEVEMENTS.forEach((ach, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const ax = cols === 2 ? cx + (col === 0 ? -colGap / 2 : colGap / 2) : cx;
      const ay = achTop + (row + 0.5) * rowGap;

      const unlocked = SaveManager.data.achievements.unlocked.includes(ach.id);
      const claimed = SaveManager.data.achievements.claimed.includes(ach.id);

      const card = this.add.graphics();
      card.fillStyle(unlocked ? 0xffffff : 0xe5e9f0, 0.96);
      card.fillRoundedRect(ax - cardW / 2, ay - cardH / 2, cardW, cardH, 16);
      card.lineStyle(3.5, unlocked ? 0x4cd137 : 0x95a5a6, 1);
      card.strokeRoundedRect(ax - cardW / 2, ay - cardH / 2, cardW, cardH, 16);

      const textLeft = ax - cardW / 2 + 16;
      const rightAreaW = 136;
      const title = this.add.text(textLeft, ay - cardH * 0.2, `${unlocked ? '🏅' : '🔒'} ${ach.title}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: cardW < 480 ? '15px' : '17px',
        fontStyle: 'bold',
        color: unlocked ? '#2d3436' : '#636e72'
      }).setOrigin(0, 0.5);

      const desc = this.add.text(textLeft, ay + cardH * 0.18, ach.desc, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: cardW < 480 ? '12px' : '13.5px',
        color: '#57606f',
        wordWrap: { width: cardW - rightAreaW - 24 }
      }).setOrigin(0, 0.5);

      this.contentContainer.add([card, title, desc]);

      const rightX = ax + cardW / 2 - 74;
      if (unlocked && !claimed) {
        const btn = createCartoonButton(this, {
          x: rightX,
          y: ay,
          width: 124,
          height: Math.min(40, cardH - 12),
          radius: 14,
          label: `KLAIM +${ach.rewardCoins}`,
          fillTop: 0xffb338,
          fillBottom: 0xe66b0b,
          strokeColor: 0x612b02,
          shadowColor: 0x612b02,
          fontSize: 14,
          onClick: () => {
            const got = SaveManager.claimAchievementReward(ach.id);
            if (got) {
              AudioManager.playBuy();
              createFloatingText(this, rightX, ay - 26, `+${got} Koin!`, '#ffe047', 21);
              this.renderTab();
            }
          }
        });
        this.contentContainer.add(btn);
      } else {
        const tag = this.add.text(
          rightX,
          ay,
          claimed ? '✓ Diklaim' : `🪙 +${ach.rewardCoins}`,
          {
            fontFamily: 'Fredoka, Nunito, sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: claimed ? '#009432' : '#7f8c8d'
          }
        ).setOrigin(0.5);
        this.contentContainer.add(tag);
      }
    });
  }

  drawDailyTile(dx, dy, tileW, tileH, amt, idx, activeDayIdx, canClaim, streak) {
    const isToday = idx === activeDayIdx && canClaim;
    const isDone = idx < activeDayIdx || (!canClaim && streak > 0 && idx === (streak - 1 + 7) % 7);

    const box = this.add.graphics();
    box.fillStyle(isToday ? 0xfff3b0 : isDone ? 0xdff9fb : 0xf1f2f6, 1);
    box.fillRoundedRect(dx - tileW / 2, dy - tileH / 2, tileW, tileH, 12);
    box.lineStyle(3, isToday ? 0x4cd137 : 0xb2bec3, 1);
    box.strokeRoundedRect(dx - tileW / 2, dy - tileH / 2, tileW, tileH, 12);

    const tDay = this.add.text(dx, dy - tileH * 0.22, `Hari ${idx + 1}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: tileH < 50 ? '11px' : '12.5px',
      fontStyle: 'bold',
      color: '#2d3436'
    }).setOrigin(0.5);

    const tAmt = this.add.text(dx, dy + tileH * 0.2, isDone ? `✓ +${amt}` : `🪙 +${amt}`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: tileH < 50 ? '13px' : '15px',
      fontStyle: 'bold',
      color: isDone ? '#009432' : '#e67e22'
    }).setOrigin(0.5);

    this.contentContainer.add([box, tDay, tAmt]);
  }

  handleClaimDaily(fxX, fxY) {
    const res = SaveManager.claimDailyReward();
    if (res) {
      AudioManager.playChest();
      createFloatingText(this, fxX, fxY, `+${res.coins} Koin Hadiah Hari ${res.day}!`, '#ffe047', 22);
      this.renderTab();
    }
  }

  renderBestiary() {
    const { cx, usableW, top, availH } = this.layoutRegion;
    const boxW = Math.min(1120, usableW);

    // 10 Enemies + 5 Bosses
    const enemyCols = boxW >= 820 ? 5 : boxW >= 620 ? 4 : 3;
    const enemyRows = Math.ceil(ENEMY_CATALOG.length / enemyCols);
    const bossCols = boxW >= 780 ? 5 : 3;
    const bossRows = Math.ceil(WORLDS.length / bossCols);

    const totalRows = enemyRows + bossRows;
    const rowGap = availH / totalRows;
    const cardH = Math.min(148, rowGap - 10);
    const spriteScale = Math.min(0.9, cardH / 148);

    const enemyColGap = boxW / enemyCols;
    const enemyCardW = Math.min(204, enemyColGap - 10);

    ENEMY_CATALOG.forEach((en, idx) => {
      const col = idx % enemyCols;
      const row = Math.floor(idx / enemyCols);
      const itemsInThisRow = row === enemyRows - 1 ? ENEMY_CATALOG.length - row * enemyCols : enemyCols;
      const rowStartX = cx - ((itemsInThisRow - 1) * enemyColGap) / 2;
      const ex = rowStartX + col * enemyColGap;
      const ey = top + (row + 0.5) * rowGap;

      const card = this.add.graphics();
      card.fillStyle(0xfffdf6, 0.96);
      card.fillRoundedRect(ex - enemyCardW / 2, ey - cardH / 2, enemyCardW, cardH, 18);
      card.lineStyle(3.5, 0xd9893b, 1);
      card.strokeRoundedRect(ex - enemyCardW / 2, ey - cardH / 2, enemyCardW, cardH, 18);

      const sp = this.add.sprite(ex, ey - cardH * 0.16, en.key, 0)
        .setScale(spriteScale)
        .play(`${en.key}-walk`);
      const nm = this.add.text(ex, ey + cardH * 0.18, en.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: enemyCardW < 150 ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#3b1d04'
      }).setOrigin(0.5);
      const rl = this.add.text(ex, ey + cardH * 0.36, en.role, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '10.5px',
        color: '#57606f',
        align: 'center',
        wordWrap: { width: enemyCardW - 14 }
      }).setOrigin(0.5);

      this.contentContainer.add([card, sp, nm, rl]);
    });

    const bossTop = top + enemyRows * rowGap;
    const bossColGap = boxW / bossCols;
    const bossCardW = Math.min(204, bossColGap - 10);

    WORLDS.forEach((w, idx) => {
      const col = idx % bossCols;
      const row = Math.floor(idx / bossCols);
      const itemsInRow = row === bossRows - 1 ? WORLDS.length - row * bossCols : bossCols;
      const rowStartX = cx - ((itemsInRow - 1) * bossColGap) / 2;
      const bx = rowStartX + col * bossColGap;
      const by = bossTop + (row + 0.5) * rowGap;

      const defeated = SaveManager.data.bossesDefeated.includes(w.id) || SaveManager.getLevelStat(w.id * 10).completed;

      const box = this.add.graphics();
      box.fillStyle(defeated ? 0xfff3cd : 0xdfe6e9, 0.96);
      box.fillRoundedRect(bx - bossCardW / 2, by - cardH / 2, bossCardW, cardH, 18);
      box.lineStyle(4, defeated ? 0x4cd137 : 0x7f8c8d, 1);
      box.strokeRoundedRect(bx - bossCardW / 2, by - cardH / 2, bossCardW, cardH, 18);

      const bSp = this.add.image(bx, by - cardH * 0.12, w.bossSprite, 0)
        .setScale(0.54 * Math.min(1, cardH / 145));
      if (!defeated) bSp.setTint(0x636e72);

      const bTxt = this.add.text(bx, by + cardH * 0.28, `👑 ${w.bossName}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: bossCardW < 160 ? '12px' : '14px',
        fontStyle: 'bold',
        color: '#2d3436',
        align: 'center',
        wordWrap: { width: bossCardW - 12 }
      }).setOrigin(0.5);

      const stTxt = this.add.text(bx, by + cardH * 0.42, defeated ? '✅ Dikalahkan!' : `Level ${w.id * 10}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: defeated ? '#009432' : '#d63031'
      }).setOrigin(0.5);

      this.contentContainer.add([box, bSp, bTxt, stTxt]);
    });
  }
}
