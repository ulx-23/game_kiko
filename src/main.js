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
import {
  attachResponsiveScaler,
  computeLogicalViewport,
  getContainerCssSize
} from './systems/ResponsiveHelper.js';

const initialCss = getContainerCssSize('game-container');
const initialViewport = computeLogicalViewport(initialCss.width, initialCss.height);

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: initialViewport.width,
  height: initialViewport.height,
  backgroundColor: '#1e90ff',
  scale: {
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.NO_CENTER,
    fullscreenTarget: 'app-wrapper'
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
attachResponsiveScaler(game, 'game-container');

// Expose game & LevelManager validator for live verification
window.__KIKO_GAME__ = game;
window.__KIKO_LEVEL_MANAGER__ = LevelManager;

const unlockAudio = () => AudioManager.init();
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });
