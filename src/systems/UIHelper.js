import { AudioManager } from './AudioManager.js';
import {
  isFullscreenActive,
  isFullscreenAvailable,
  toggleFullscreen
} from './ResponsiveHelper.js';

export function createCartoonButton(scene, {
  x,
  y,
  width = 240,
  height = 64,
  label = 'TOMBOL',
  fillTop = 0xffa826,
  fillBottom = 0xe86f0c,
  strokeColor = 0x5c2b04,
  shadowColor = 0x8f3f00,
  fontSize = 26,
  radius = 28,
  triggerOnPointerUp = false,
  onClick
}) {
  const container = scene.add.container(x, y);

  // Drop shadow base
  const shadow = scene.add.graphics();
  shadow.fillStyle(shadowColor, 1);
  shadow.fillRoundedRect(-width / 2, -height / 2 + 6, width, height, radius);

  // Main button body
  const bg = scene.add.graphics();
  const drawBody = (topCol, botCol) => {
    bg.clear();
    bg.fillGradientStyle(topCol, topCol, botCol, botCol, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    bg.lineStyle(4, strokeColor, 1);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
    // Glossy cartoon top highlight
    bg.fillStyle(0xffffff, 0.28);
    bg.fillRoundedRect(-width / 2 + 12, -height / 2 + 6, width - 24, height * 0.34, radius * 0.45);
  };
  drawBody(fillTop, fillBottom);

  const text = scene.add.text(0, -1, label, {
    fontFamily: 'Fredoka, Nunito, sans-serif',
    fontSize: `${fontSize}px`,
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#3d1c02',
    strokeThickness: 6,
    shadow: { offsetX: 0, offsetY: 2, color: '#3d1c02', blur: 0, fill: true }
  }).setOrigin(0.5);

  container.add([shadow, bg, text]);
  container.setSize(width, height);
  container.setInteractive({ useHandCursor: true });

  let pressedInside = false;

  container.on('pointerover', () => {
    scene.tweens.add({ targets: container, scale: 1.05, duration: 110, ease: 'Back.easeOut' });
  });

  container.on('pointerout', () => {
    pressedInside = false;
    scene.tweens.add({ targets: container, scale: 1, duration: 110, ease: 'Quad.easeOut' });
  });

  container.on('pointerdown', () => {
    pressedInside = true;
    AudioManager.init();
    AudioManager.playClick();
    if (triggerOnPointerUp) {
      scene.tweens.add({
        targets: container,
        scale: 0.94,
        duration: 60,
        ease: 'Quad.easeOut'
      });
    } else {
      scene.tweens.add({
        targets: container,
        scale: 0.95,
        duration: 65,
        yoyo: true,
        onComplete: () => {
          if (onClick) onClick();
        }
      });
    }
  });

  if (triggerOnPointerUp) {
    container.on('pointerup', () => {
      if (!pressedInside) return;
      pressedInside = false;
      scene.tweens.add({ targets: container, scale: 1, duration: 90, ease: 'Back.easeOut' });
      if (onClick) onClick();
    });
  }

  container.setLabel = (newText) => text.setText(newText);
  return container;
}

/**
 * Fullscreen toggle button triggered synchronously on pointerup so mobile & desktop
 * browsers always honor the Fullscreen API user-activation requirement.
 */
export function createFullscreenButton(scene, {
  x,
  y,
  width = 58,
  height = 50,
  radius = 22,
  fontSize = 22,
  iconOnly = true,
  onAfterToggle
} = {}) {
  if (!isFullscreenAvailable(scene)) return null;

  const getLabel = () => {
    const active = isFullscreenActive();
    if (iconOnly) return '';
    return active ? 'KELUAR FULLSCREEN' : 'LAYAR PENUH';
  };

  const btn = createCartoonButton(scene, {
    x,
    y,
    width,
    height,
    radius,
    label: getLabel(),
    fillTop: 0xa55eea,
    fillBottom: 0x6c34bd,
    strokeColor: 0x311163,
    shadowColor: 0x311163,
    fontSize: iconOnly ? fontSize : Math.min(fontSize, 16),
    triggerOnPointerUp: true,
    onClick: () => {
      toggleFullscreen(scene);
      syncVisual();
      if (onAfterToggle) onAfterToggle();
    }
  });

  let iconGfx = null;
  if (iconOnly) {
    iconGfx = scene.add.graphics();
    btn.add(iconGfx);
  }

  const drawIcon = (active) => {
    if (!iconGfx) return;
    iconGfx.clear();
    const s = Math.min(width, height) * 0.25;
    const arm = Math.max(5, s * 0.62);

    const drawCorners = (col, lw, ox, oy) => {
      iconGfx.lineStyle(lw, col, 1);
      if (!active) {
        // Outward corner brackets (enter fullscreen)
        iconGfx.beginPath();
        iconGfx.moveTo(-s + ox, -s + arm + oy); iconGfx.lineTo(-s + ox, -s + oy); iconGfx.lineTo(-s + arm + ox, -s + oy);
        iconGfx.moveTo(s - arm + ox, -s + oy); iconGfx.lineTo(s + ox, -s + oy); iconGfx.lineTo(s + ox, -s + arm + oy);
        iconGfx.moveTo(-s + ox, s - arm + oy); iconGfx.lineTo(-s + ox, s + oy); iconGfx.lineTo(-s + arm + ox, s + oy);
        iconGfx.moveTo(s - arm + ox, s + oy); iconGfx.lineTo(s + ox, s + oy); iconGfx.lineTo(s + ox, s - arm + oy);
        iconGfx.strokePath();
      } else {
        // Inward corner brackets (exit fullscreen)
        const ins = s * 0.28;
        iconGfx.beginPath();
        iconGfx.moveTo(-s + ox, -ins + oy); iconGfx.lineTo(-ins + ox, -ins + oy); iconGfx.lineTo(-ins + ox, -s + oy);
        iconGfx.moveTo(s + ox, -ins + oy); iconGfx.lineTo(ins + ox, -ins + oy); iconGfx.lineTo(ins + ox, -s + oy);
        iconGfx.moveTo(-s + ox, ins + oy); iconGfx.lineTo(-ins + ox, ins + oy); iconGfx.lineTo(-ins + ox, s + oy);
        iconGfx.moveTo(s + ox, ins + oy); iconGfx.lineTo(ins + ox, ins + oy); iconGfx.lineTo(ins + ox, s + oy);
        iconGfx.strokePath();
      }
    };

    drawCorners(0x311163, 3.6, 0, 1);
    drawCorners(0xffffff, 2.3, 0, -0.5);
  };

  const syncVisual = () => {
    if (!btn || !btn.active) return;
    const active = isFullscreenActive();
    if (iconOnly) drawIcon(active);
    else btn.setLabel(getLabel());
  };

  syncVisual();

  document.addEventListener('fullscreenchange', syncVisual);
  document.addEventListener('webkitfullscreenchange', syncVisual);
  btn.once('destroy', () => {
    document.removeEventListener('fullscreenchange', syncVisual);
    document.removeEventListener('webkitfullscreenchange', syncVisual);
  });

  return btn;
}

/**
 * Subscribes a scene to ScaleManager resize events and auto-cleans up on shutdown.
 */
export function bindSceneResize(scene, handler) {
  let lastW = scene.scale.width;
  let lastH = scene.scale.height;

  const onResize = (gameSize) => {
    if (!scene.sys || !scene.sys.isActive()) return;
    const w = gameSize?.width || scene.scale.width;
    const h = gameSize?.height || scene.scale.height;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    handler(w, h);
  };

  scene.scale.on('resize', onResize);
  scene.events.once('shutdown', () => {
    scene.scale.off('resize', onResize);
  });
}

export function createFloatingText(scene, x, y, message, color = '#ffe047', size = 24) {
  const txt = scene.add.text(x, y, message, {
    fontFamily: 'Fredoka, Nunito, sans-serif',
    fontSize: `${size}px`,
    fontStyle: 'bold',
    color,
    stroke: '#2c1604',
    strokeThickness: 5
  }).setOrigin(0.5).setDepth(150);

  scene.tweens.add({
    targets: txt,
    y: y - 48,
    alpha: 0,
    scale: 1.15,
    duration: 850,
    ease: 'Cubic.easeOut',
    onComplete: () => txt.destroy()
  });
}

export function fadeToScene(scene, targetKey, data = {}) {
  if (scene._isTransitioning) return;
  scene._isTransitioning = true;
  scene.cameras.main.fadeOut(260, 15, 25, 45);
  scene.cameras.main.once('camerafadeoutcomplete', () => {
    scene.scene.start(targetKey, data);
  });
}
