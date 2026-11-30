import Phaser from 'phaser';
import { ACHIEVEMENTS, DAILY_REWARDS, ENEMY_CATALOG, WORLDS } from '../config/worlds.js';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { createCartoonButton, fadeToScene, createFloatingText } from '../systems/UIHelper.js';

export class CollectionScene extends Phaser.Scene {
  constructor() {
    super('CollectionScene');
  }

  create() {
    this._isTransitioning = false;
    this.activeTab = 'rewards'; // 'rewards' | 'bestiary'
    const { width, height } = this.scale;
    this.cameras.main.fadeIn(240, 15, 25, 45);
    AudioManager.playMusic('menu');

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x4b3869, 0x4b3869, 0x2c224d, 0x634b8a, 1);
    bg.fillRect(0, 0, width, height);

    // Header
    const header = this.add.graphics();
    header.fillStyle(0x8c521e, 1);
    header.fillRoundedRect(width / 2 - 230, 14, 460, 58, 22);
    header.lineStyle(5, 0x3b1d04, 1);
    header.strokeRoundedRect(width / 2 - 230, 14, 460, 58, 22);

    this.add.text(width / 2, 43, '🏆  KOLEKSI & HADIAH HARIAN', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '25px',
      fontStyle: 'bold',
      color: '#ffe047',
      stroke: '#3b1d04',
      strokeThickness: 6
    }).setOrigin(0.5);

    createCartoonButton(this, {
      x: 102,
      y: 43,
      width: 160,
      height: 50,
      radius: 22,
      label: '⬅ MENU',
      fillTop: 0xff7675,
      fillBottom: 0xd63031,
      strokeColor: 0x5c0e0e,
      shadowColor: 0x5c0e0e,
      fontSize: 20,
      onClick: () => fadeToScene(this, 'MenuScene')
    });

    // Coin Pill
    const coinBox = this.add.graphics();
    coinBox.fillStyle(0x1f1638, 0.9);
    coinBox.fillRoundedRect(width - 230, 18, 206, 50, 24);
    coinBox.lineStyle(3, 0xffd32a, 1);
    coinBox.strokeRoundedRect(width - 230, 18, 206, 50, 24);
    this.add.sprite(width - 198, 43, 'coin_sheet').setScale(0.75).play('coin-spin');
    this.coinText = this.add.text(width - 170, 43, `${SaveManager.getCoins()} Koin`, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#ffe047'
    }).setOrigin(0, 0.5);

    // Tab Switcher Buttons
    createCartoonButton(this, {
      x: width / 2 - 165,
      y: 108,
      width: 300,
      height: 46,
      radius: 20,
      label: '🎁 HADIAH & PENCAPAIAN',
      fillTop: 0x6ee03b,
      fillBottom: 0x35a112,
      strokeColor: 0x1d5c07,
      shadowColor: 0x1d5c07,
      fontSize: 18,
      onClick: () => {
        this.activeTab = 'rewards';
        this.renderTab();
      }
    });

    createCartoonButton(this, {
      x: width / 2 + 165,
      y: 108,
      width: 300,
      height: 46,
      radius: 20,
      label: '📖 ENSIKLOPEDIA MONSTER',
      fillTop: 0x48dbfb,
      fillBottom: 0x0abde3,
      strokeColor: 0x084c61,
      shadowColor: 0x084c61,
      fontSize: 18,
      onClick: () => {
        this.activeTab = 'bestiary';
        this.renderTab();
      }
    });

    this.contentContainer = this.add.container(0, 0);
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
    const { width } = this.scale;
    const cx = width / 2;

    // 1. Offline Local Daily Reward Strip
    const dailyBox = this.add.graphics();
    dailyBox.fillStyle(0xfffdf6, 0.96);
    dailyBox.fillRoundedRect(cx - 560, 148, 1120, 140, 26);
    dailyBox.lineStyle(5, 0xf6b93b, 1);
    dailyBox.strokeRoundedRect(cx - 560, 148, 1120, 140, 26);

    const streak = SaveManager.data.dailyReward.streak || 0;
    const canClaim = SaveManager.canClaimDailyReward();
    const activeDayIdx = streak % DAILY_REWARDS.length;

    const dTitle = this.add.text(cx - 530, 174, '🎁 Hadiah Harian Lokal (Tanpa Internet):', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#d35400'
    });
    this.contentContainer.add([dailyBox, dTitle]);

    DAILY_REWARDS.forEach((amt, idx) => {
      const dx = cx - 445 + idx * 112;
      const dy = 236;
      const isToday = idx === activeDayIdx && canClaim;
      const isDone = idx < activeDayIdx || (!canClaim && idx === (streak - 1 + 7) % 7);

      const box = this.add.graphics();
      box.fillStyle(isToday ? 0xfff3b0 : isDone ? 0xdff9fb : 0xf1f2f6, 1);
      box.fillRoundedRect(dx - 48, dy - 34, 96, 68, 14);
      box.lineStyle(3, isToday ? 0x4cd137 : 0xb2bec3, 1);
      box.strokeRoundedRect(dx - 48, dy - 34, 96, 68, 14);

      const tDay = this.add.text(dx, dy - 16, `Hari ${idx + 1}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2d3436'
      }).setOrigin(0.5);

      const tAmt = this.add.text(dx, dy + 10, isDone ? `✓ +${amt}` : `🪙 +${amt}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: isDone ? '#009432' : '#e67e22'
      }).setOrigin(0.5);

      this.contentContainer.add([box, tDay, tAmt]);
    });

    const claimBtn = createCartoonButton(this, {
      x: cx + 430,
      y: 224,
      width: 210,
      height: 56,
      radius: 22,
      label: canClaim ? '🎁 KLAIM HARI INI!' : '✓ SUDAH DIKLAIM',
      fillTop: canClaim ? 0x6ee03b : 0xb2bec3,
      fillBottom: canClaim ? 0x35a112 : 0x636e72,
      strokeColor: canClaim ? 0x1d5c07 : 0x2d3436,
      shadowColor: canClaim ? 0x1d5c07 : 0x2d3436,
      fontSize: 18,
      onClick: () => {
        const res = SaveManager.claimDailyReward();
        if (res) {
          AudioManager.playChest();
          createFloatingText(this, cx + 430, 180, `+${res.coins} Koin Hadiah Hari ${res.day}!`, '#ffe047', 22);
          this.renderTab();
        }
      }
    });
    this.contentContainer.add(claimBtn);

    // 2. 8 Achievements Grid (2 columns x 4 rows)
    SaveManager.evaluateAchievements();
    ACHIEVEMENTS.forEach((ach, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ax = cx + (col === 0 ? -285 : 285);
      const ay = 344 + row * 92;

      const unlocked = SaveManager.data.achievements.unlocked.includes(ach.id);
      const claimed = SaveManager.data.achievements.claimed.includes(ach.id);

      const card = this.add.graphics();
      card.fillStyle(unlocked ? 0xffffff : 0xe5e9f0, 0.96);
      card.fillRoundedRect(ax - 270, ay - 38, 540, 76, 18);
      card.lineStyle(3.5, unlocked ? 0x4cd137 : 0x95a5a6, 1);
      card.strokeRoundedRect(ax - 270, ay - 38, 540, 76, 18);

      const title = this.add.text(ax - 245, ay - 14, `${unlocked ? '🏅' : '🔒'} ${ach.title}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: unlocked ? '#2d3436' : '#636e72'
      }).setOrigin(0, 0.5);

      const desc = this.add.text(ax - 245, ay + 14, ach.desc, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '14px',
        color: '#57606f'
      }).setOrigin(0, 0.5);

      this.contentContainer.add([card, title, desc]);

      if (unlocked && !claimed) {
        const btn = createCartoonButton(this, {
          x: ax + 185,
          y: ay,
          width: 142,
          height: 42,
          radius: 16,
          label: `KLAIM +${ach.rewardCoins}`,
          fillTop: 0xffb338,
          fillBottom: 0xe66b0b,
          strokeColor: 0x612b02,
          shadowColor: 0x612b02,
          fontSize: 15,
          onClick: () => {
            const got = SaveManager.claimAchievementReward(ach.id);
            if (got) {
              AudioManager.playBuy();
              createFloatingText(this, ax + 185, ay - 26, `+${got} Koin!`, '#ffe047', 21);
              this.renderTab();
            }
          }
        });
        this.contentContainer.add(btn);
      } else {
        const tag = this.add.text(
          ax + 185,
          ay,
          claimed ? '✓ Diklaim' : `🪙 +${ach.rewardCoins}`,
          {
            fontFamily: 'Fredoka, Nunito, sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: claimed ? '#009432' : '#7f8c8d'
          }
        ).setOrigin(0.5);
        this.contentContainer.add(tag);
      }
    });
  }

  renderBestiary() {
    const { width } = this.scale;
    const cx = width / 2;

    // 10 Enemies Grid (5 cols x 2 rows)
    ENEMY_CATALOG.forEach((en, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const ex = cx + (col - 2) * 222;
      const ey = 235 + row * 165;

      const card = this.add.graphics();
      card.fillStyle(0xfffdf6, 0.96);
      card.fillRoundedRect(ex - 102, ey - 72, 204, 144, 20);
      card.lineStyle(3.5, 0xd9893b, 1);
      card.strokeRoundedRect(ex - 102, ey - 72, 204, 144, 20);

      const sp = this.add.sprite(ex, ey - 22, en.key, 0).setScale(0.95).play(`${en.key}-walk`);
      const nm = this.add.text(ex, ey + 24, en.name, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#3b1d04'
      }).setOrigin(0.5);
      const rl = this.add.text(ex, ey + 46, en.role, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '11px',
        color: '#57606f',
        align: 'center',
        wordWrap: { width: 186 }
      }).setOrigin(0.5);

      this.contentContainer.add([card, sp, nm, rl]);
    });

    // Bottom Strip: 5 World Bosses Status!
    WORLDS.forEach((w, idx) => {
      const bx = cx + (idx - 2) * 222;
      const by = 595;
      const defeated = SaveManager.data.bossesDefeated.includes(w.id) || SaveManager.getLevelStat(w.id * 10).completed;

      const box = this.add.graphics();
      box.fillStyle(defeated ? 0xfff3cd : 0xdfe6e9, 0.96);
      box.fillRoundedRect(bx - 102, by - 78, 204, 156, 20);
      box.lineStyle(4, defeated ? 0x4cd137 : 0x7f8c8d, 1);
      box.strokeRoundedRect(bx - 102, by - 78, 204, 156, 20);

      const bSp = this.add.image(bx, by - 16, w.bossSprite, 0).setScale(0.58);
      if (!defeated) bSp.setTint(0x636e72);

      const bTxt = this.add.text(bx, by + 48, `👑 ${w.bossName}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#2d3436'
      }).setOrigin(0.5);

      const stTxt = this.add.text(bx, by + 66, defeated ? '✅ Sudah Dikalahkan!' : `Level ${w.id * 10}`, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: defeated ? '#009432' : '#d63031'
      }).setOrigin(0.5);

      this.contentContainer.add([box, bSp, bTxt, stTxt]);
    });
  }
}
