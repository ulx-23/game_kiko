import { AudioManager } from './AudioManager.js';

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

  container.on('pointerover', () => {
    scene.tweens.add({ targets: container, scale: 1.05, duration: 110, ease: 'Back.easeOut' });
  });

  container.on('pointerout', () => {
    scene.tweens.add({ targets: container, scale: 1, y, duration: 110, ease: 'Quad.easeOut' });
  });

  container.on('pointerdown', () => {
    AudioManager.init();
    AudioManager.playClick();
    scene.tweens.add({
      targets: container,
      scale: 0.95,
      duration: 65,
      yoyo: true,
      onComplete: () => {
        if (onClick) onClick();
      }
    });
  });

  container.setLabel = (newText) => text.setText(newText);
  return container;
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
