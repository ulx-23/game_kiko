const STORAGE_KEY = 'petualangan_si_kiko_save_v1';

const DEFAULT_SAVE = {
  coins: 0,
  unlockedIndex: 0, // 0..14 (15 levels total across 5 worlds)
  levels: {}, // e.g. "1-1": { completed: true, stars: 3, bestScore: 1450 }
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

class SaveManagerClass {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        levels: { ...(parsed.levels || {}) },
        shop: { ...structuredClone(DEFAULT_SAVE.shop), ...(parsed.shop || {}) },
        settings: { ...structuredClone(DEFAULT_SAVE.settings), ...(parsed.settings || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }

  resetProgress() {
    const currentSettings = { ...this.data.settings };
    this.data = structuredClone(DEFAULT_SAVE);
    this.data.settings = currentSettings;
    this.save();
  }

  getCoins() {
    return this.data.coins;
  }

  addCoins(amount) {
    this.data.coins = Math.max(0, this.data.coins + amount);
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

  getLevelStat(worldId, levelNum) {
    const key = `${worldId}-${levelNum}`;
    return this.data.levels[key] || { completed: false, stars: 0, bestScore: 0 };
  }

  isLevelUnlocked(globalIndex) {
    return globalIndex <= this.data.unlockedIndex;
  }

  completeLevel(worldId, levelNum, globalIndex, starsEarned, scoreEarned, coinsEarned) {
    const key = `${worldId}-${levelNum}`;
    const prev = this.getLevelStat(worldId, levelNum);
    this.data.levels[key] = {
      completed: true,
      stars: Math.max(prev.stars, starsEarned),
      bestScore: Math.max(prev.bestScore, scoreEarned)
    };
    if (globalIndex + 1 > this.data.unlockedIndex) {
      this.data.unlockedIndex = Math.min(14, globalIndex + 1);
    }
    this.data.coins += coinsEarned;
    this.save();
  }

  getTotalStars() {
    return Object.values(this.data.levels).reduce((sum, item) => sum + (item.stars || 0), 0);
  }

  getTotalScore() {
    return Object.values(this.data.levels).reduce((sum, item) => sum + (item.bestScore || 0), 0);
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
