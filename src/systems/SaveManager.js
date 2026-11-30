import { ACHIEVEMENTS, DAILY_REWARDS } from '../config/worlds.js';

const STORAGE_KEY = 'petualangan_si_kiko_adventure_v2';
const LEGACY_KEY = 'petualangan_si_kiko_save_v1';

const DEFAULT_SAVE = {
  coins: 0,
  lifetimeCoins: 0,
  unlockedLevel: 1, // 1..50
  secretsFound: 0,
  bossesDefeated: [],
  levels: {}, // e.g. "1": { completed: true, stars: 3, bestScore: 1850, bestTimeSec: 42, missionDone: true }
  achievements: {
    unlocked: [],
    claimed: []
  },
  dailyReward: {
    lastClaimDate: null,
    streak: 0
  },
  shop: {
    owned: [],
    equippedHat: null,
    foxBowEquipped: false,
    magnetActive: false,
    shieldActive: false
  },
  settings: {
    musicVolume: 0.55,
    sfxVolume: 0.8,
    muted: false,
    touchControls: 'auto' // 'auto' | 'always' | 'off'
  }
};

function getLocalDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

class SaveManagerClass {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return this.mergeWithDefault(parsed);
      }
      // Migrate smoothly from v1 save if present!
      const legacyRaw = window.localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const leg = JSON.parse(legacyRaw);
        const migrated = structuredClone(DEFAULT_SAVE);
        migrated.coins = leg.coins || 0;
        migrated.lifetimeCoins = leg.coins || 0;
        migrated.unlockedLevel = Math.min(50, (leg.unlockedIndex || 0) + 1);
        migrated.shop = { ...migrated.shop, ...(leg.shop || {}) };
        migrated.settings = { ...migrated.settings, ...(leg.settings || {}) };
        return migrated;
      }
      return structuredClone(DEFAULT_SAVE);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  mergeWithDefault(parsed) {
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      levels: { ...(parsed.levels || {}) },
      achievements: { ...structuredClone(DEFAULT_SAVE.achievements), ...(parsed.achievements || {}) },
      dailyReward: { ...structuredClone(DEFAULT_SAVE.dailyReward), ...(parsed.dailyReward || {}) },
      shop: { ...structuredClone(DEFAULT_SAVE.shop), ...(parsed.shop || {}) },
      settings: { ...structuredClone(DEFAULT_SAVE.settings), ...(parsed.settings || {}) }
    };
  }

  save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  resetProgress() {
    const settings = { ...this.data.settings };
    this.data = structuredClone(DEFAULT_SAVE);
    this.data.settings = settings;
    this.save();
  }

  getCoins() {
    return this.data.coins;
  }

  addCoins(amount) {
    this.data.coins = Math.max(0, this.data.coins + amount);
    if (amount > 0) this.data.lifetimeCoins += amount;
    this.evaluateAchievements();
    this.save();
    return this.data.coins;
  }

  spendCoins(amount) {
    if (this.data.coins < amount) return false;
    this.data.coins -= amount;
    this.save();
    return true;
  }

  getMaxLives() {
    return this.hasItem('extra_heart_1') ? 4 : 3;
  }

  hasItem(itemId) {
    return this.data.shop.owned.includes(itemId);
  }

  buyItem(item) {
    if (this.hasItem(item.id)) return { ok: true, alreadyOwned: true };
    if (!this.spendCoins(item.price)) return { ok: false, reason: 'Koin belum cukup!' };

    this.data.shop.owned.push(item.id);
    if (item.type === 'hat') {
      this.data.shop.equippedHat = item.id;
    } else if (item.id === 'fox_bow') {
      this.data.shop.foxBowEquipped = true;
    } else if (item.id === 'coin_magnet') {
      this.data.shop.magnetActive = true;
    } else if (item.id === 'start_shield') {
      this.data.shop.shieldActive = true;
    }
    this.evaluateAchievements();
    this.save();
    return { ok: true };
  }

  toggleEquipItem(item) {
    if (!this.hasItem(item.id)) return;
    if (item.type === 'hat') {
      this.data.shop.equippedHat = this.data.shop.equippedHat === item.id ? null : item.id;
    } else if (item.id === 'fox_bow') {
      this.data.shop.foxBowEquipped = !this.data.shop.foxBowEquipped;
    } else if (item.id === 'coin_magnet') {
      this.data.shop.magnetActive = !this.data.shop.magnetActive;
    } else if (item.id === 'start_shield') {
      this.data.shop.shieldActive = !this.data.shop.shieldActive;
    }
    this.save();
  }

  isItemEquipped(item) {
    if (!this.hasItem(item.id)) return false;
    if (item.type === 'hat') return this.data.shop.equippedHat === item.id;
    if (item.id === 'fox_bow') return this.data.shop.foxBowEquipped;
    if (item.id === 'coin_magnet') return this.data.shop.magnetActive;
    if (item.id === 'start_shield') return this.data.shop.shieldActive;
    if (item.id === 'extra_heart_1') return true;
    return false;
  }

  // ---- 50-Level Progression ----
  getLevelStat(levelNumber) {
    return (
      this.data.levels[String(levelNumber)] || {
        completed: false,
        stars: 0,
        bestScore: 0,
        bestTimeSec: null,
        missionDone: false
      }
    );
  }

  isLevelUnlocked(levelNumber) {
    return levelNumber <= this.data.unlockedLevel;
  }

  recordSecretRoomFound() {
    this.data.secretsFound = (this.data.secretsFound || 0) + 1;
    this.evaluateAchievements();
    this.save();
  }

  recordBossDefeated(worldId) {
    if (!this.data.bossesDefeated.includes(worldId)) {
      this.data.bossesDefeated.push(worldId);
    }
    this.evaluateAchievements();
    this.save();
  }

  completeLevel({ levelNumber, starsEarned, scoreEarned, coinsEarned, elapsedSec, missionDone }) {
    const key = String(levelNumber);
    const prev = this.getLevelStat(levelNumber);
    const bestTime =
      prev.bestTimeSec === null ? elapsedSec : Math.min(prev.bestTimeSec, elapsedSec);

    this.data.levels[key] = {
      completed: true,
      stars: Math.max(prev.stars, starsEarned),
      bestScore: Math.max(prev.bestScore, scoreEarned),
      bestTimeSec: bestTime,
      missionDone: Boolean(prev.missionDone || missionDone)
    };

    // Bonus mission is NEVER required to unlock the next level!
    if (levelNumber + 1 > this.data.unlockedLevel) {
      this.data.unlockedLevel = Math.min(50, levelNumber + 1);
    }

    this.data.coins += coinsEarned;
    this.data.lifetimeCoins += coinsEarned;
    const newlyUnlockedAch = this.evaluateAchievements();
    this.save();
    return newlyUnlockedAch;
  }

  getTotalStars() {
    return Object.values(this.data.levels).reduce((sum, item) => sum + (item.stars || 0), 0);
  }

  getWorldStars(worldId) {
    const start = (worldId - 1) * 10 + 1;
    let total = 0;
    for (let l = start; l < start + 10; l++) {
      total += this.getLevelStat(l).stars;
    }
    return total;
  }

  getTotalScore() {
    return Object.values(this.data.levels).reduce((sum, item) => sum + (item.bestScore || 0), 0);
  }

  // ---- Local Offline Daily Reward ----
  canClaimDailyReward() {
    return this.data.dailyReward.lastClaimDate !== getLocalDateString();
  }

  claimDailyReward() {
    if (!this.canClaimDailyReward()) return null;
    const today = getLocalDateString();
    const streakIdx = this.data.dailyReward.streak % DAILY_REWARDS.length;
    const rewardCoins = DAILY_REWARDS[streakIdx];

    this.data.dailyReward.lastClaimDate = today;
    this.data.dailyReward.streak += 1;
    this.data.coins += rewardCoins;
    this.data.lifetimeCoins += rewardCoins;
    this.evaluateAchievements();
    this.save();
    return { day: streakIdx + 1, coins: rewardCoins };
  }

  // ---- Achievements ----
  evaluateAchievements() {
    const newly = [];
    const check = (id, cond) => {
      if (cond && !this.data.achievements.unlocked.includes(id)) {
        this.data.achievements.unlocked.push(id);
        newly.push(ACHIEVEMENTS.find((a) => a.id === id));
      }
    };

    check('first_win', this.getLevelStat(1).completed);
    check('coins_150', this.data.lifetimeCoins >= 150);
    check('boss_1', this.data.bossesDefeated.includes(1) || this.getLevelStat(10).completed);
    check('secret_3', (this.data.secretsFound || 0) >= 3);
    check('stars_30', this.getTotalStars() >= 30);
    check('boss_3', this.data.bossesDefeated.includes(3) || this.getLevelStat(30).completed);
    check('fashion_3', this.data.shop.owned.length >= 3);
    check('boss_5', this.data.bossesDefeated.includes(5) || this.getLevelStat(50).completed);
    return newly.filter(Boolean);
  }

  claimAchievementReward(achId) {
    if (!this.data.achievements.unlocked.includes(achId)) return false;
    if (this.data.achievements.claimed.includes(achId)) return false;
    const ach = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach) return false;

    this.data.achievements.claimed.push(achId);
    this.data.coins += ach.rewardCoins;
    this.data.lifetimeCoins += ach.rewardCoins;
    this.save();
    return ach.rewardCoins;
  }

  getSettings() {
    return this.data.settings;
  }

  updateSettings(partial) {
    this.data.settings = { ...this.data.settings, ...partial };
    this.save();
    return this.data.settings;
  }
}

export const SaveManager = new SaveManagerClass();
