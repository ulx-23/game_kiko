import Phaser from 'phaser';

let cachedProbe = null;

function ensureSafeAreaProbe() {
  if (cachedProbe || typeof document === 'undefined') return cachedProbe;
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'width:0',
    'height:0',
    'pointer-events:none',
    'visibility:hidden',
    'padding-top:env(safe-area-inset-top, 0px)',
    'padding-right:env(safe-area-inset-right, 0px)',
    'padding-bottom:env(safe-area-inset-bottom, 0px)',
    'padding-left:env(safe-area-inset-left, 0px)'
  ].join(';');
  document.body.appendChild(probe);
  cachedProbe = probe;
  return probe;
}

/**
 * Computes the logical Phaser game canvas resolution that matches the exact
 * aspect ratio of the current browser viewport while keeping UI readable and
 * touch targets comfortable across phones (portrait/landscape), tablets, and laptops.
 */
export function computeLogicalViewport(cssWidth, cssHeight) {
  const vw = Math.max(1, cssWidth || window.innerWidth || 1280);
  const vh = Math.max(1, cssHeight || window.innerHeight || 720);
  const aspect = vw / vh;
  const isPortrait = vh > vw;

  if (!isPortrait) {
    // Compact mobile landscape gets slightly larger UI scale for easy thumb taps
    const isShortMobileLandscape = vh < 500 && vw < 1024;
    const targetHeight = isShortMobileLandscape ? 640 : 720;
    const width = Math.max(540, Math.round(targetHeight * aspect));
    return {
      width,
      height: targetHeight,
      isPortrait: false,
      aspect
    };
  }

  // Portrait (HP & Tablet & narrow window): ensure wide enough logical width so text & cards stay crisp
  const targetWidth =
    vw <= 520
      ? Math.max(540, Math.round(vw * 1.45))
      : Phaser.Math.Clamp(Math.round(vw * 1.05), 580, 760);

  const height = Math.max(640, Math.round(targetWidth / aspect));
  return {
    width: targetWidth,
    height,
    isPortrait: true,
    aspect
  };
}

/**
 * Reads container CSS size (prefers #game-container bounding box, falls back to visualViewport / window).
 */
export function getContainerCssSize(containerId = 'game-container') {
  const el = typeof document !== 'undefined' ? document.getElementById(containerId) : null;
  if (el) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { width: rect.width, height: rect.height };
    }
  }
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  if (vv && vv.width > 0 && vv.height > 0) {
    return { width: vv.width, height: vv.height };
  }
  return {
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720
  };
}

/**
 * Returns safe-area insets converted into current Phaser scene logical coordinates.
 */
export function getSafeInsets(scene) {
  const fallback = { top: 0, right: 0, bottom: 0, left: 0 };
  if (typeof window === 'undefined' || typeof document === 'undefined' || !scene?.scale) {
    return fallback;
  }

  const probe = ensureSafeAreaProbe();
  if (!probe) return fallback;

  const cs = window.getComputedStyle(probe);
  const topPx = parseFloat(cs.paddingTop) || 0;
  const rightPx = parseFloat(cs.paddingRight) || 0;
  const bottomPx = parseFloat(cs.paddingBottom) || 0;
  const leftPx = parseFloat(cs.paddingLeft) || 0;

  const bounds = scene.scale.canvasBounds;
  const scaleX = bounds && bounds.width > 0 ? scene.scale.width / bounds.width : 1;
  const scaleY = bounds && bounds.height > 0 ? scene.scale.height / bounds.height : 1;

  return {
    top: Math.round(topPx * scaleY),
    right: Math.round(rightPx * scaleX),
    bottom: Math.round(bottomPx * scaleY),
    left: Math.round(leftPx * scaleX)
  };
}

export function isTouchDevice(scene) {
  if (typeof window === 'undefined') return false;
  return Boolean(
    scene?.sys?.game?.device?.input?.touch ||
      'ontouchstart' in window ||
      (navigator && navigator.maxTouchPoints > 0) ||
      window.matchMedia?.('(pointer: coarse)')?.matches ||
      window.innerWidth <= 960
  );
}

export function isFullscreenAvailable(scene) {
  if (typeof document === 'undefined') return false;
  if (scene?.scale?.fullscreen?.available) return true;
  return Boolean(
    document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      document.mozFullScreenEnabled ||
      document.msFullscreenEnabled
  );
}

export function isFullscreenActive() {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
  );
}

export function toggleFullscreen(scene) {
  if (typeof document === 'undefined') return false;

  const fsTarget =
    document.getElementById('app-wrapper') ||
    scene?.scale?.getFullscreenTarget?.() ||
    document.documentElement;

  if (isFullscreenActive()) {
    const exitFn =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.mozCancelFullScreen ||
      document.msExitFullscreen;
    if (exitFn) {
      Promise.resolve(exitFn.call(document)).catch(() => {});
      return true;
    }
    if (scene?.scale?.fullscreen?.available) {
      scene.scale.stopFullscreen();
      return true;
    }
    return false;
  }

  const reqFn =
    fsTarget?.requestFullscreen ||
    fsTarget?.webkitRequestFullscreen ||
    fsTarget?.mozRequestFullScreen ||
    fsTarget?.msRequestFullscreen;

  if (reqFn) {
    try {
      const res = reqFn.call(fsTarget, { navigationUI: 'hide' });
      if (res && typeof res.catch === 'function') {
        res.catch(() => {
          // Fallback without options object if browser rejects navigationUI dict
          try {
            Promise.resolve(reqFn.call(fsTarget)).catch(() => {});
          } catch {
            // Ignore blocked fullscreen errors gracefully
          }
        });
      }
      return true;
    } catch {
      try {
        Promise.resolve(reqFn.call(fsTarget)).catch(() => {});
        return true;
      } catch {
        return false;
      }
    }
  }

  if (scene?.scale?.fullscreen?.available) {
    scene.scale.startFullscreen();
    return true;
  }
  return false;
}

/**
 * Keeps Phaser canvas filling 100% of #game-container at matched aspect ratio
 * whenever browser window resizes, mobile address bar hides, device rotates, or fullscreen toggles.
 */
export function attachResponsiveScaler(game, containerId = 'game-container') {
  let lastCssW = 0;
  let lastCssH = 0;
  let rafId = null;

  const applySync = () => {
    rafId = null;
    if (!game || !game.scale || !game.canvas) return;

    const { width: cssW, height: cssH } = getContainerCssSize(containerId);
    if (cssW <= 0 || cssH <= 0) return;

    const canvasStyle = game.canvas.style;
    canvasStyle.width = '100%';
    canvasStyle.height = '100%';
    canvasStyle.marginLeft = '0px';
    canvasStyle.marginTop = '0px';

    const target = computeLogicalViewport(cssW, cssH);
    const logicalChanged = game.scale.width !== target.width || game.scale.height !== target.height;
    const cssChanged = Math.abs(cssW - lastCssW) > 0.5 || Math.abs(cssH - lastCssH) > 0.5;

    lastCssW = cssW;
    lastCssH = cssH;

    if (logicalChanged) {
      game.scale.parentSize.setSize(cssW, cssH);
      game.scale.resize(target.width, target.height);
    } else if (cssChanged) {
      game.scale.setParentSize(cssW, cssH);
    }
  };

  const scheduleSync = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(applySync);
  };

  // Run immediately once canvas is created, and listen to all viewport events
  if (game.isBooted) {
    applySync();
  } else {
    game.events.once('ready', applySync);
  }

  const containerEl = document.getElementById(containerId);
  let ro = null;
  if (typeof ResizeObserver !== 'undefined' && containerEl) {
    ro = new ResizeObserver(scheduleSync);
    ro.observe(containerEl);
  }

  window.addEventListener('resize', scheduleSync, { passive: true });
  window.addEventListener('orientationchange', () => {
    scheduleSync();
    setTimeout(scheduleSync, 150);
    setTimeout(scheduleSync, 350);
  }, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleSync, { passive: true });
  }

  const onFsChange = () => {
    scheduleSync();
    setTimeout(scheduleSync, 120);
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  return () => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (ro) ro.disconnect();
    window.removeEventListener('resize', scheduleSync);
    document.removeEventListener('fullscreenchange', onFsChange);
    document.removeEventListener('webkitfullscreenchange', onFsChange);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', scheduleSync);
    }
  };
}
