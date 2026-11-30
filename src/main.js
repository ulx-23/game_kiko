import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { ShopScene } from './scenes/ShopScene.js';
import { CollectionScene } from './scenes/CollectionScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';
import { AudioManager } from './systems/AudioManager.js';
import { LevelManager } from './systems/LevelManager.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 1280,
  height: 720,
  backgroundColor: '#1e90ff',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  input: {
    activePointers: 3
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1380 },
      debug: false
    }
  },
  scene: [
    BootScene,
    MenuScene,
    LevelSelectScene,
    ShopScene,
    CollectionScene,
    SettingsScene,
    GameScene,
    UIScene
  ]
};

const game = new Phaser.Game(config);

// Expose game & LevelManager validator for live verification
window.__KIKO_GAME__ = game;
window.__KIKO_LEVEL_MANAGER__ = LevelManager;

const unlockAudio = () => AudioManager.init();
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

const hintEl = document.getElementById('orientation-hint');
const dismissBtn = document.getElementById('dismiss-hint-btn');
let hintDismissed = false;

function checkOrientation() {
  if (hintDismissed || !hintEl) return;
  const isSmallPortrait = window.innerWidth < 600 && window.innerHeight > window.innerWidth;
  hintEl.classList.toggle('visible', isSmallPortrait);
}

if (dismissBtn) {
  dismissBtn.addEventListener('click', () => {
    hintDismissed = true;
    hintEl.classList.remove('visible');
    AudioManager.init();
  });
}

window.addEventListener('resize', checkOrientation);
checkOrientation();
