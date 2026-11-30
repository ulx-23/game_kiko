import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const ROOT = process.cwd();
const ASSETS = path.join(ROOT, 'public', 'assets');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function renderSvgToPng(svgString, outRelPath) {
  const fullPath = path.join(ASSETS, outRelPath);
  ensureDir(path.dirname(fullPath));
  const resvg = new Resvg(svgString, {
    background: 'rgba(0, 0, 0, 0)',
    font: { loadSystemFonts: true }
  });
  const pngBuffer = resvg.render().asPng();
  fs.writeFileSync(fullPath, pngBuffer);
}

// ============================================================================
// 1. CHARACTER: KIKO (24 frames in 6x4 grid, each 96x96 => 576x384)
// Animations:
//  0..3  : idle (4)
//  4..7  : walk (4)
//  8..11 : run (4)
// 12..13 : jump (2)
// 14..15 : fall (2)
// 16..17 : land (2)
// 18..20 : win (3)
// 21..22 : hurt (2)
// 23     : wave (1)
// ============================================================================
function drawKikoFrame(ox, oy, pose) {
  const {
    bobY = 0,
    bodyTilt = 0,
    squashX = 1,
    squashY = 1,
    leftLeg = 0,
    rightLeg = 0,
    leftArm = 20,
    rightArm = -20,
    eyeState = 'open', // open | blink | hurt | star
    mouthState = 'smile', // smile | big | open | hurt
    hairLift = 0
  } = pose;

  const cx = ox + 48;
  const baseFootY = oy + 86;

  let eyesMarkup = '';
  if (eyeState === 'blink') {
    eyesMarkup = `
      <path d="M -8 -36 Q -5 -33 -2 -36" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M 5 -36 Q 8 -33 11 -36" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    `;
  } else if (eyeState === 'hurt') {
    eyesMarkup = `
      <path d="M -9 -39 L -3 -35 L -9 -32" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 11 -39 L 5 -35 L 11 -32" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  } else if (eyeState === 'star') {
    eyesMarkup = `
      <ellipse cx="-5" cy="-36" rx="4.2" ry="5" fill="#2d190a"/>
      <ellipse cx="8" cy="-36" rx="4.2" ry="5" fill="#2d190a"/>
      <circle cx="-6" cy="-38" r="2" fill="#fff799"/>
      <circle cx="7" cy="-38" r="2" fill="#fff799"/>
      <circle cx="-3.5" cy="-34" r="1" fill="#ffffff"/>
      <circle cx="9.5" cy="-34" r="1" fill="#ffffff"/>
    `;
  } else {
    eyesMarkup = `
      <ellipse cx="-5" cy="-36" rx="3.8" ry="4.8" fill="#2d190a"/>
      <ellipse cx="8" cy="-36" rx="3.8" ry="4.8" fill="#2d190a"/>
      <circle cx="-6.2" cy="-38" r="1.6" fill="#ffffff"/>
      <circle cx="6.8" cy="-38" r="1.6" fill="#ffffff"/>
      <circle cx="-4" cy="-34.2" r="0.8" fill="#ffffff"/>
      <circle cx="9" cy="-34.2" r="0.8" fill="#ffffff"/>
    `;
  }

  let mouthMarkup = '';
  if (mouthState === 'big') {
    mouthMarkup = `
      <path d="M -3 -28 Q 2 -21 7 -28 Z" fill="#d94545" stroke="#2d190a" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M -1 -25 Q 2 -23 5 -25" fill="#ff8f8f"/>
    `;
  } else if (mouthState === 'open') {
    mouthMarkup = `<ellipse cx="2" cy="-27" rx="3.4" ry="3.8" fill="#d94545" stroke="#2d190a" stroke-width="1.8"/>`;
  } else if (mouthState === 'hurt') {
    mouthMarkup = `<path d="M -3 -26 Q 0 -29 2 -26 Q 5 -23 7 -26" stroke="#2d190a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  } else {
    mouthMarkup = `<path d="M -2.5 -28 Q 2 -24 6.5 -28" stroke="#2d190a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }

  return `
    <g transform="translate(${cx}, ${baseFootY + bobY}) scale(${squashX}, ${squashY}) rotate(${bodyTilt})">
      <!-- Ground soft shadow -->
      <ellipse cx="0" cy="2" rx="18" ry="4.5" fill="rgba(0,0,0,0.22)"/>

      <!-- Back Arm -->
      <g transform="translate(8, -23) rotate(${rightArm})">
        <rect x="-3.5" y="0" width="7" height="14" rx="3.5" fill="#148580" stroke="#1f1610" stroke-width="2"/>
        <circle cx="0" cy="15" r="4.3" fill="#ffcca3" stroke="#1f1610" stroke-width="2"/>
      </g>

      <!-- Back Leg & Adventurer Boot -->
      <g transform="translate(5, -12) rotate(${rightLeg})">
        <rect x="-4.5" y="0" width="9" height="8" rx="3" fill="#633d22" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5" y="6" width="11" height="7" rx="3.5" fill="#462814" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5.5" y="5" width="10" height="3" rx="1.5" fill="#c78846"/>
      </g>

      <!-- Front Leg & Adventurer Boot -->
      <g transform="translate(-5, -12) rotate(${leftLeg})">
        <rect x="-4.5" y="0" width="9" height="8" rx="3" fill="#7a4c2a" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5" y="6" width="11.5" height="7" rx="3.5" fill="#57331a" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5.5" y="5" width="10.5" height="3" rx="1.5" fill="#dfa05b"/>
      </g>

      <!-- Torso: Teal/Blue-green Adventurer Tunic + Brown Pants + Belt -->
      <path d="M -12 -26 Q -13 -12 -10 -10 L 10 -10 Q 13 -12 12 -26 Z" fill="#1fb5ad" stroke="#1f1610" stroke-width="2.3" stroke-linejoin="round"/>
      <!-- Tunic highlight & collar -->
      <path d="M -8 -25 L 0 -21 L 8 -25" fill="none" stroke="#7ef0e8" stroke-width="2" stroke-linecap="round"/>
      <!-- Belt -->
      <rect x="-11.5" y="-15.5" width="23" height="4.5" rx="2" fill="#5c381e" stroke="#1f1610" stroke-width="1.8"/>
      <rect x="-2.5" y="-16" width="6" height="5.5" rx="1.2" fill="#ffd24c" stroke="#1f1610" stroke-width="1.5"/>

      <!-- Front Arm -->
      <g transform="translate(-9, -23) rotate(${leftArm})">
        <rect x="-3.8" y="0" width="7.6" height="14" rx="3.8" fill="#23c7be" stroke="#1f1610" stroke-width="2"/>
        <circle cx="0" cy="15" r="4.5" fill="#ffd6b3" stroke="#1f1610" stroke-width="2"/>
      </g>

      <!-- Head -->
      <g transform="translate(0, 0)">
        <!-- Left Ear -->
        <circle cx="-15" cy="-35" r="4.5" fill="#ffc9a1" stroke="#1f1610" stroke-width="2"/>
        <!-- Face -->
        <rect x="-15" y="-51" width="31" height="27" rx="13" fill="#ffd8b5" stroke="#1f1610" stroke-width="2.4"/>
        <!-- Rosy cheeks -->
        <ellipse cx="-9.5" cy="-31" rx="3.6" ry="2" fill="#ff8e7a" opacity="0.65"/>
        <ellipse cx="12" cy="-31" rx="3.6" ry="2" fill="#ff8e7a" opacity="0.65"/>
        <!-- Eyebrows -->
        <path d="M -8.5 -42.5 Q -5 -44.5 -1.5 -42.5" stroke="#4d2b13" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M 4.5 -42.5 Q 8 -44.5 11.5 -42.5" stroke="#4d2b13" stroke-width="2" fill="none" stroke-linecap="round"/>
        <!-- Eyes & Mouth -->
        ${eyesMarkup}
        ${mouthMarkup}

        <!-- Fluffy Brown Cartoon Hair -->
        <g transform="translate(0, ${hairLift})">
          <path d="M -17 -39
                   C -21 -48, -14 -58, -5 -57
                   C -2 -62, 8 -62, 11 -56
                   C 18 -57, 21 -48, 17 -39
                   C 16 -45, 11 -47, 7 -46
                   C 3 -49, -3 -48, -6 -45
                   C -11 -47, -15 -44, -17 -39 Z"
                fill="#734222" stroke="#1f1610" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Hair warm highlight -->
          <path d="M -9 -52 Q -1 -57 8 -52" stroke="#9e5f34" stroke-width="3" fill="none" stroke-linecap="round"/>
          <!-- Side hair tuft -->
          <path d="M -16 -41 Q -20 -37 -15 -34" fill="#734222" stroke="#1f1610" stroke-width="2" stroke-linecap="round"/>
        </g>
      </g>
    </g>
  `;
}

function generateKikoSpritesheet() {
  const poses = [
    // 0..3 Idle
    { bobY: 0, leftArm: 18, rightArm: -18, eyeState: 'open', mouthState: 'smile' },
    { bobY: -1.5, squashX: 1.02, squashY: 0.98, leftArm: 22, rightArm: -22, eyeState: 'open', mouthState: 'smile' },
    { bobY: -2, leftArm: 20, rightArm: -20, eyeState: 'blink', mouthState: 'smile' },
    { bobY: -0.8, leftArm: 16, rightArm: -16, eyeState: 'open', mouthState: 'smile' },
    // 4..7 Walk
    { bobY: -1, leftLeg: -24, rightLeg: 24, leftArm: 28, rightArm: -28, bodyTilt: 3 },
    { bobY: 0, leftLeg: -6, rightLeg: 6, leftArm: 8, rightArm: -8, bodyTilt: 2 },
    { bobY: -1, leftLeg: 24, rightLeg: -24, leftArm: -28, rightArm: 28, bodyTilt: 3 },
    { bobY: 0, leftLeg: 6, rightLeg: -6, leftArm: -8, rightArm: 8, bodyTilt: 2 },
    // 8..11 Run
    { bobY: -3, leftLeg: -42, rightLeg: 40, leftArm: 52, rightArm: -48, bodyTilt: 10, mouthState: 'big', hairLift: -1 },
    { bobY: -1, leftLeg: -14, rightLeg: 14, leftArm: 18, rightArm: -18, bodyTilt: 9, mouthState: 'big' },
    { bobY: -3, leftLeg: 40, rightLeg: -42, leftArm: -48, rightArm: 52, bodyTilt: 10, mouthState: 'big', hairLift: -1 },
    { bobY: -1, leftLeg: 14, rightLeg: -14, leftArm: -18, rightArm: 18, bodyTilt: 9, mouthState: 'big' },
    // 12..13 Jump
    { bobY: -6, squashX: 0.94, squashY: 1.06, leftLeg: -20, rightLeg: 26, leftArm: -125, rightArm: -110, mouthState: 'open', hairLift: 1 },
    { bobY: -8, squashX: 0.96, squashY: 1.04, leftLeg: -28, rightLeg: 20, leftArm: -135, rightArm: -120, mouthState: 'big', hairLift: 1 },
    // 14..15 Fall
    { bobY: -5, leftLeg: 14, rightLeg: -18, leftArm: -75, rightArm: 75, mouthState: 'open', hairLift: -2.5 },
    { bobY: -4, leftLeg: 20, rightLeg: -12, leftArm: -85, rightArm: 85, mouthState: 'open', hairLift: -3 },
    // 16..17 Land
    { bobY: 2, squashX: 1.14, squashY: 0.86, leftLeg: -18, rightLeg: 18, leftArm: 42, rightArm: -42, mouthState: 'smile' },
    { bobY: 1, squashX: 1.06, squashY: 0.94, leftLeg: -8, rightLeg: 8, leftArm: 26, rightArm: -26, mouthState: 'smile' },
    // 18..20 Win
    { bobY: -2, leftLeg: -12, rightLeg: 12, leftArm: -140, rightArm: 140, eyeState: 'star', mouthState: 'big' },
    { bobY: -10, leftLeg: -26, rightLeg: 26, leftArm: -155, rightArm: 155, eyeState: 'star', mouthState: 'big', hairLift: -1 },
    { bobY: -6, leftLeg: -18, rightLeg: 18, leftArm: -145, rightArm: 145, eyeState: 'star', mouthState: 'big' },
    // 21..22 Hurt
    { bobY: -4, bodyTilt: -14, leftLeg: -20, rightLeg: 25, leftArm: -60, rightArm: 65, eyeState: 'hurt', mouthState: 'hurt', hairLift: -2 },
    { bobY: -2, bodyTilt: -10, leftLeg: -12, rightLeg: 18, leftArm: -45, rightArm: 50, eyeState: 'hurt', mouthState: 'hurt' },
    // 23 Wave (Menu special)
    { bobY: -1, leftArm: -138, rightArm: -18, eyeState: 'star', mouthState: 'big' }
  ];

  let framesSvg = '';
  poses.forEach((pose, idx) => {
    const col = idx % 6;
    const row = Math.floor(idx / 6);
    framesSvg += drawKikoFrame(col * 96, row * 96, pose);
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="576" height="384" viewBox="0 0 576 384">${framesSvg}</svg>`;
  renderSvgToPng(svg, 'characters/kiko_sheet.png');
}

// ============================================================================
// 2. COMPANION FOX: RUBI (12 frames in 4x3 grid, each 72x72 => 288x216)
// ============================================================================
function drawFoxFrame(ox, oy, pose) {
  const {
    bobY = 0,
    tilt = 0,
    tailAngle = 0,
    stride = 0,
    happy = false,
    worried = false
  } = pose;
  const cx = ox + 36;
  const cy = oy + 62 + bobY;

  return `
    <g transform="translate(${cx}, ${cy}) rotate(${tilt})">
      <ellipse cx="0" cy="3" rx="14" ry="3.5" fill="rgba(0,0,0,0.2)"/>
      <!-- Fluffy Orange & Cream Tail -->
      <g transform="translate(-11, -10) rotate(${tailAngle})">
        <path d="M 0 0 C -14 -4, -20 -16, -12 -22 C -5 -26, 2 -16, 2 -6 Z" fill="#ff8c24" stroke="#24150b" stroke-width="2"/>
        <path d="M -12 -22 C -17 -19, -17 -12, -10 -12 C -6 -14, -7 -20, -12 -22 Z" fill="#fff6de"/>
      </g>
      <!-- Paws -->
      <ellipse cx="${-7 - stride}" cy="0" rx="4" ry="3" fill="#4a2b13" stroke="#24150b" stroke-width="1.8"/>
      <ellipse cx="${7 + stride}" cy="0" rx="4" ry="3" fill="#4a2b13" stroke="#24150b" stroke-width="1.8"/>
      <!-- Body -->
      <ellipse cx="0" cy="-9" rx="12" ry="9" fill="#ff942e" stroke="#24150b" stroke-width="2"/>
      <!-- Cream Belly Chest -->
      <ellipse cx="3" cy="-8" rx="6.5" ry="6" fill="#fff4d6"/>
      <!-- Cute Big Head -->
      <g transform="translate(3, -22)">
        <!-- Ears -->
        <path d="M -11 -7 L -14 -21 L -3 -12 Z" fill="#ff8c24" stroke="#24150b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M -10 -9 L -12 -17 L -5 -12 Z" fill="#fff4d6"/>
        <path d="M 3 -12 L 13 -21 L 11 -7 Z" fill="#ff8c24" stroke="#24150b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 5 -12 L 11 -17 L 9 -9 Z" fill="#fff4d6"/>
        <!-- Head shape -->
        <ellipse cx="0" cy="-4" rx="13.5" ry="11" fill="#ff9633" stroke="#24150b" stroke-width="2"/>
        <!-- Cream Cheeks -->
        <path d="M -13 -2 Q -7 7 0 6 Q 7 7 13 -2 Q 8 -4 0 0 Q -8 -4 -13 -2 Z" fill="#fff6df"/>
        <!-- Eyes -->
        ${
          worried
            ? `<path d="M -7 -5 L -3 -3 M 7 -5 L 3 -3" stroke="#24150b" stroke-width="2.2" stroke-linecap="round"/>`
            : happy
            ? `<path d="M -8 -4 Q -5 -8 -2 -4" stroke="#24150b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
               <path d="M 3 -4 Q 6 -8 9 -4" stroke="#24150b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
            : `<circle cx="-5" cy="-5" r="2.5" fill="#24150b"/><circle cx="-5.7" cy="-6" r="0.9" fill="#fff"/>
               <circle cx="6" cy="-5" r="2.5" fill="#24150b"/><circle cx="5.3" cy="-6" r="0.9" fill="#fff"/>`
        }
        <!-- Nose & Smile -->
        <ellipse cx="1" cy="-1" rx="2.3" ry="1.6" fill="#24150b"/>
        <path d="M -2 1.8 Q 1 4.2 4 1.8" stroke="#24150b" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

function generateFoxSpritesheet() {
  const poses = [
    // 0..2 Idle
    { bobY: 0, tailAngle: -6 },
    { bobY: -1, tailAngle: 8 },
    { bobY: -0.5, tailAngle: 16, happy: true },
    // 3..6 Run
    { bobY: -2, stride: 5, tailAngle: -18, tilt: 5 },
    { bobY: 0, stride: 1, tailAngle: -8, tilt: 3 },
    { bobY: -3, stride: -4, tailAngle: 12, tilt: 6 },
    { bobY: -1, stride: 2, tailAngle: 0, tilt: 3 },
    // 7..8 Jump / Fall
    { bobY: -7, stride: 5, tailAngle: -24, tilt: -8, happy: true },
    { bobY: -5, stride: 3, tailAngle: 20, tilt: 8 },
    // 9..10 Win
    { bobY: -9, stride: 4, tailAngle: 18, happy: true },
    { bobY: -2, stride: 0, tailAngle: -14, happy: true },
    // 11 Worried
    { bobY: 1, stride: -1, tailAngle: -25, worried: true }
  ];

  let frames = '';
  poses.forEach((p, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    frames += drawFoxFrame(col * 72, row * 72, p);
  });
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="216" viewBox="0 0 288 216">${frames}</svg>`,
    'characters/fox_sheet.png'
  );

  // Shop cosmetic accessories for Kiko & Fox
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="32" viewBox="0 0 48 32">
      <ellipse cx="24" cy="23" rx="21" ry="6" fill="#d48c46" stroke="#24150b" stroke-width="2.2"/>
      <path d="M 10 22 Q 12 6 24 6 Q 36 6 38 22 Z" fill="#e6a15c" stroke="#24150b" stroke-width="2.2"/>
      <rect x="11" y="18" width="26" height="4" rx="2" fill="#c0392b"/>
    </svg>`,
    'characters/hat_explorer.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="36" viewBox="0 0 48 36">
      <path d="M 9 28 L 7 11 L 17 19 L 24 7 L 31 19 L 41 11 L 39 28 Z" fill="#ffd43b" stroke="#24150b" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="24" cy="21" r="3" fill="#ff4757"/>
      <circle cx="15" cy="23" r="2.2" fill="#1e90ff"/>
      <circle cx="33" cy="23" r="2.2" fill="#2ed573"/>
    </svg>`,
    'characters/hat_crown.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="28" viewBox="0 0 36 28">
      <path d="M 18 14 L 5 6 L 7 22 Z" fill="#ff4d6d" stroke="#24150b" stroke-width="2"/>
      <path d="M 18 14 L 31 6 L 29 22 Z" fill="#ff4d6d" stroke="#24150b" stroke-width="2"/>
      <circle cx="18" cy="14" r="4" fill="#ffd166" stroke="#24150b" stroke-width="2"/>
    </svg>`,
    'characters/fox_bow.png'
  );
}

// ============================================================================
// 3. ENEMIES FOR ALL 5 WORLDS (each 3 frames: anim1, anim2, squished/dizzy)
// ============================================================================
function generateEnemies() {
  // Helper for 3-frame 72x72 spritesheet (216x72)
  const makeEnemySheet = (filename, drawFn) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="216" height="72" viewBox="0 0 216 72">
      ${drawFn(0, 0)}
      ${drawFn(72, 1)}
      ${drawFn(144, 2)}
    </svg>`;
    renderSvgToPng(svg, `enemies/${filename}`);
  };

  // World 1A: Cute Green Slime (like reference bottom-left!)
  makeEnemySheet('slime_green.png', (ox, f) => {
    const sx = f === 2 ? 1.32 : f === 1 ? 1.08 : 0.96;
    const sy = f === 2 ? 0.52 : f === 1 ? 0.92 : 1.05;
    return `
      <g transform="translate(${ox + 36}, 64) scale(${sx}, ${sy})">
        <path d="M -22 0 C -24 -24, -14 -38, 0 -38 C 14 -38, 24 -24, 22 0 Z" fill="#4cd137" stroke="#193d12" stroke-width="2.6"/>
        <ellipse cx="-8" cy="-26" rx="6" ry="3.5" fill="#9c88ff" opacity="0.25"/>
        <ellipse cx="-8" cy="-27" rx="5" ry="2.8" fill="#b8ff9e" opacity="0.7"/>
        <circle cx="-7" cy="-15" r="4.5" fill="#ffffff"/><circle cx="-6" cy="-15" r="2.4" fill="#193d12"/>
        <circle cx="8" cy="-15" r="4.5" fill="#ffffff"/><circle cx="7" cy="-15" r="2.4" fill="#193d12"/>
        <path d="M -4 -7 Q 0 -3 4 -7" stroke="#193d12" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      </g>`;
  });

  // World 1B: Cute Forest Goblin (like reference middle-right!)
  makeEnemySheet('goblin_forest.png', (ox, f) => {
    const sy = f === 2 ? 0.55 : 1;
    const step = f === 0 ? -4 : f === 1 ? 4 : 0;
    return `
      <g transform="translate(${ox + 36}, 65) scale(1, ${sy})">
        <rect x="${-10 + step}" y="-10" width="7" height="10" rx="3" fill="#5c3c20" stroke="#1c2b13" stroke-width="2"/>
        <rect x="${3 - step}" y="-10" width="7" height="10" rx="3" fill="#5c3c20" stroke="#1c2b13" stroke-width="2"/>
        <rect x="-13" y="-26" width="26" height="18" rx="7" fill="#6ab04c" stroke="#1c2b13" stroke-width="2.4"/>
        <rect x="-12" y="-15" width="24" height="5" fill="#784b25"/>
        <!-- Goblin Head & Pointy Ears -->
        <path d="M -16 -36 L -26 -42 L -15 -29 Z" fill="#7bed9f" stroke="#1c2b13" stroke-width="2"/>
        <path d="M 16 -36 L 26 -42 L 15 -29 Z" fill="#7bed9f" stroke="#1c2b13" stroke-width="2"/>
        <rect x="-16" y="-49" width="32" height="25" rx="11" fill="#78e08f" stroke="#1c2b13" stroke-width="2.4"/>
        <!-- Leafy Hat -->
        <path d="M -14 -47 Q 0 -58 14 -47 Z" fill="#4b6584" stroke="#1c2b13" stroke-width="2"/>
        <circle cx="-6" cy="-36" r="4.2" fill="#fff"/><circle cx="-6" cy="-36" r="2.2" fill="#1c2b13"/>
        <circle cx="6" cy="-36" r="4.2" fill="#fff"/><circle cx="6" cy="-36" r="2.2" fill="#1c2b13"/>
        <path d="M -5 -28 Q 0 -25 5 -28" stroke="#1c2b13" stroke-width="2" fill="none"/>
      </g>`;
  });

  // World 1C: Happy Honey Bee (Flying)
  makeEnemySheet('bee_happy.png', (ox, f) => {
    const wingY = f === 0 ? -16 : -8;
    const scaleY = f === 2 ? 0.65 : 1;
    return `
      <g transform="translate(${ox + 36}, 42) scale(1, ${scaleY})">
        <ellipse cx="-6" cy="${wingY}" rx="9" ry="6" fill="#dff9fb" stroke="#2c3e50" stroke-width="1.8"/>
        <ellipse cx="6" cy="${wingY}" rx="9" ry="6" fill="#dff9fb" stroke="#2c3e50" stroke-width="1.8"/>
        <ellipse cx="0" cy="0" rx="18" ry="13" fill="#ffd32a" stroke="#2c2408" stroke-width="2.4"/>
        <path d="M -4 -12 L -4 12 M 5 -12 L 5 12" stroke="#2c2408" stroke-width="4.5"/>
        <circle cx="-10" cy="-3" r="3" fill="#2c2408"/><circle cx="-11" cy="-4" r="1" fill="#fff"/>
        <path d="M -12 3 Q -9 6 -6 3" stroke="#2c2408" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </g>`;
  });

  // World 2A: Cute Crystal Rock Golem
  makeEnemySheet('golem_rock.png', (ox, f) => {
    const sy = f === 2 ? 0.55 : 1;
    const bob = f === 1 ? -3 : 0;
    return `
      <g transform="translate(${ox + 36}, ${64 + bob}) scale(1, ${sy})">
        <polygon points="-20,0 -24,-28 -10,-44 12,-44 24,-26 20,0" fill="#8c7ae6" stroke="#2f2659" stroke-width="2.6" stroke-linejoin="round"/>
        <polygon points="-8,-44 0,-56 9,-44" fill="#00d2d3" stroke="#2f2659" stroke-width="2"/>
        <circle cx="-7" cy="-22" r="4" fill="#fff200"/><circle cx="7" cy="-22" r="4" fill="#fff200"/>
        <rect x="-6" y="-12" width="12" height="3.5" rx="1.5" fill="#2f2659"/>
      </g>`;
  });

  // World 2B: Purple Wind Bird (Flying)
  makeEnemySheet('bird_wind.png', (ox, f) => {
    const wing = f === 0 ? -14 : 6;
    const sy = f === 2 ? 0.6 : 1;
    return `
      <g transform="translate(${ox + 36}, 40) scale(1, ${sy})">
        <ellipse cx="0" cy="0" rx="17" ry="13" fill="#a55eea" stroke="#2d1447" stroke-width="2.4"/>
        <path d="M -4 -2 Q 8 ${wing} 16 -2" fill="#d1a3ff" stroke="#2d1447" stroke-width="2.2"/>
        <polygon points="-17,-2 -26,2 -17,6" fill="#fed330" stroke="#2d1447" stroke-width="2"/>
        <circle cx="-9" cy="-4" r="3.2" fill="#fff"/><circle cx="-10" cy="-4" r="1.7" fill="#2d1447"/>
      </g>`;
  });

  // World 3A: Cute Sliding Penguin
  makeEnemySheet('penguin_slide.png', (ox, f) => {
    const sy = f === 2 ? 0.55 : 1;
    const tilt = f === 0 ? -4 : f === 1 ? 4 : 0;
    return `
      <g transform="translate(${ox + 36}, 64) rotate(${tilt}) scale(1, ${sy})">
        <ellipse cx="-7" cy="0" rx="5" ry="3" fill="#ff9f1a" stroke="#1e272e" stroke-width="1.8"/>
        <ellipse cx="7" cy="0" rx="5" ry="3" fill="#ff9f1a" stroke="#1e272e" stroke-width="1.8"/>
        <ellipse cx="0" cy="-21" rx="16" ry="20" fill="#2f3542" stroke="#1e272e" stroke-width="2.4"/>
        <ellipse cx="0" cy="-18" rx="10.5" ry="14" fill="#ffffff"/>
        <circle cx="-5" cy="-29" r="2.8" fill="#1e272e"/><circle cx="-5.6" cy="-30" r="1" fill="#fff"/>
        <circle cx="5" cy="-29" r="2.8" fill="#1e272e"/><circle cx="4.4" cy="-30" r="1" fill="#fff"/>
        <polygon points="-4,-24 4,-24 0,-19" fill="#ffa502" stroke="#1e272e" stroke-width="1.5"/>
        <!-- Red winter scarf -->
        <rect x="-13" y="-17" width="26" height="4.5" rx="2" fill="#ff4757"/>
      </g>`;
  });

  // World 3B: Fluffy Snow Yeti
  makeEnemySheet('yeti_cute.png', (ox, f) => {
    const sy = f === 2 ? 0.55 : 1;
    const arm = f === 0 ? -12 : 12;
    return `
      <g transform="translate(${ox + 36}, 64) scale(1, ${sy})">
        <ellipse cx="0" cy="-22" rx="20" ry="22" fill="#eafafc" stroke="#2c4c63" stroke-width="2.4"/>
        <ellipse cx="0" cy="-25" rx="12" ry="9" fill="#70a1ff"/>
        <path d="M -14 -40 L -19 -49 L -9 -43 Z M 14 -40 L 19 -49 L 9 -43 Z" fill="#70a1ff" stroke="#2c4c63" stroke-width="2"/>
        <circle cx="-5" cy="-26" r="2.8" fill="#1e272e"/><circle cx="5" cy="-26" r="2.8" fill="#1e272e"/>
        <path d="M -4 -20 Q 0 -17 4 -20" stroke="#1e272e" stroke-width="2" fill="none"/>
        <circle cx="-20" cy="${-20 + arm * 0.2}" r="5" fill="#eafafc" stroke="#2c4c63" stroke-width="2"/>
        <circle cx="20" cy="${-20 - arm * 0.2}" r="5" fill="#eafafc" stroke="#2c4c63" stroke-width="2"/>
      </g>`;
  });

  // World 4A: Cute Cartoon Mummy
  makeEnemySheet('mummy_cute.png', (ox, f) => {
    const sy = f === 2 ? 0.55 : 1;
    const step = f === 0 ? -3 : 3;
    return `
      <g transform="translate(${ox + 36}, 64) scale(1, ${sy})">
        <rect x="${-9 + step}" y="-9" width="7" height="9" rx="3" fill="#f5e6c8" stroke="#4a3b22" stroke-width="2"/>
        <rect x="${2 - step}" y="-9" width="7" height="9" rx="3" fill="#f5e6c8" stroke="#4a3b22" stroke-width="2"/>
        <rect x="-14" y="-44" width="28" height="36" rx="12" fill="#f7ebd2" stroke="#4a3b22" stroke-width="2.4"/>
        <path d="M -13 -36 L 13 -33 M -14 -26 L 14 -29 M -13 -17 L 13 -15" stroke="#d8c39e" stroke-width="2.4"/>
        <rect x="-10" y="-34" width="20" height="8" rx="4" fill="#2f2418"/>
        <circle cx="-4.5" cy="-30" r="2.6" fill="#ffeaa7"/>
        <circle cx="4.5" cy="-30" r="2.6" fill="#ffeaa7"/>
      </g>`;
  });

  // World 4B: Golden Flying Scarab
  makeEnemySheet('scarab_gold.png', (ox, f) => {
    const wing = f === 0 ? -14 : -6;
    const sy = f === 2 ? 0.6 : 1;
    return `
      <g transform="translate(${ox + 36}, 40) scale(1, ${sy})">
        <ellipse cx="-6" cy="${wing}" rx="10" ry="5" fill="#fff6d1" opacity="0.85" stroke="#5c4308" stroke-width="1.6"/>
        <ellipse cx="6" cy="${wing}" rx="10" ry="5" fill="#fff6d1" opacity="0.85" stroke="#5c4308" stroke-width="1.6"/>
        <ellipse cx="0" cy="0" rx="17" ry="12" fill="#f9ca24" stroke="#5c4308" stroke-width="2.4"/>
        <ellipse cx="-6" cy="-2" rx="7" ry="8" fill="#00b894" opacity="0.45"/>
        <circle cx="-11" cy="-2" r="2.8" fill="#2d1e04"/><circle cx="-11.8" cy="-3" r="1" fill="#fff"/>
      </g>`;
  });

  // World 5A: Cute Magma Slime / Imp
  makeEnemySheet('magma_imp.png', (ox, f) => {
    const sy = f === 2 ? 0.55 : f === 1 ? 1.06 : 0.96;
    return `
      <g transform="translate(${ox + 36}, 64) scale(1, ${sy})">
        <path d="M -12 -38 L -17 -50 L -6 -41 Z M 12 -38 L 17 -50 L 6 -41 Z" fill="#ffd32a" stroke="#3d0e05" stroke-width="2"/>
        <path d="M -19 0 C -21 -25, -12 -42, 0 -42 C 12 -42, 21 -25, 19 0 Z" fill="#ff5252" stroke="#3d0e05" stroke-width="2.5"/>
        <path d="M -12 -10 Q 0 -22 12 -10" fill="#ffb142" opacity="0.7"/>
        <circle cx="-6" cy="-22" r="4" fill="#fff200"/><circle cx="-6" cy="-22" r="2" fill="#3d0e05"/>
        <circle cx="6" cy="-22" r="4" fill="#fff200"/><circle cx="6" cy="-22" r="2" fill="#3d0e05"/>
        <path d="M -5 -13 Q 0 -9 5 -13" stroke="#3d0e05" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      </g>`;
  });

  // World 5B: Ember Bat (Flying)
  makeEnemySheet('bat_ember.png', (ox, f) => {
    const wingY = f === 0 ? -15 : 8;
    const sy = f === 2 ? 0.6 : 1;
    return `
      <g transform="translate(${ox + 36}, 40) scale(1, ${sy})">
        <path d="M -10 0 Q -25 ${wingY} -31 4 Q -20 8 -10 4 Z" fill="#ff793f" stroke="#2c0b0e" stroke-width="2"/>
        <path d="M 10 0 Q 25 ${wingY} 31 4 Q 20 8 10 4 Z" fill="#ff793f" stroke="#2c0b0e" stroke-width="2"/>
        <circle cx="0" cy="0" r="12" fill="#706fd3" stroke="#2c0b0e" stroke-width="2.4"/>
        <circle cx="-4.5" cy="-2" r="2.8" fill="#ffda79"/><circle cx="4.5" cy="-2" r="2.8" fill="#ffda79"/>
        <path d="M -3 4 Q 0 7 3 4" stroke="#fff" stroke-width="1.8" fill="none"/>
      </g>`;
  });

  // Lava Fireball hazard (48x48 x 2 frames = 96x48)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="48" viewBox="0 0 96 48">
      <g transform="translate(24,24)">
        <path d="M -14 4 C -14 -12, 0 -22, 0 -22 C 0 -22, 14 -12, 14 4 A 14 14 0 1 1 -14 4 Z" fill="#ff5e2b" stroke="#591202" stroke-width="2"/>
        <circle cx="0" cy="5" r="8" fill="#ffe047"/>
        <circle cx="-4" cy="4" r="2" fill="#591202"/><circle cx="4" cy="4" r="2" fill="#591202"/>
      </g>
      <g transform="translate(72,24) scale(1.06, 0.94)">
        <path d="M -14 4 C -14 -14, 0 -23, 0 -23 C 0 -23, 14 -14, 14 4 A 14 14 0 1 1 -14 4 Z" fill="#ff793f" stroke="#591202" stroke-width="2"/>
        <circle cx="0" cy="5" r="9" fill="#fff275"/>
        <circle cx="-4" cy="4" r="2" fill="#591202"/><circle cx="4" cy="4" r="2" fill="#591202"/>
      </g>
    </svg>`,
    'enemies/fireball_lava.png'
  );
}

// ============================================================================
// 4. TILES & WORLD PROPS (64x64 blocks, moving platforms, bounce mushroom, spikes)
// ============================================================================
function generateTiles() {
  const worldTileThemes = [
    { id: 1, top: '#5adbb5', grass: '#5cd82a', grassHi: '#93f55b', body: '#9c6234', dark: '#6e411f', stroke: '#2c1c0d' },
    { id: 2, top: '#a29bfe', grass: '#8c7ae6', grassHi: '#c7bfff', body: '#635985', dark: '#443c68', stroke: '#1f1a36' },
    { id: 3, top: '#dff9fb', grass: '#c7ecee', grassHi: '#ffffff', body: '#48dbfb', dark: '#0abde3', stroke: '#103c54' },
    { id: 4, top: '#ffeaa7', grass: '#f6cf65', grassHi: '#fff3bd', body: '#d99646', dark: '#b37228', stroke: '#42280b' },
    { id: 5, top: '#ff793f', grass: '#ff5252', grassHi: '#ffb142', body: '#3d333d', dark: '#261e26', stroke: '#140c14' }
  ];

  for (const t of worldTileThemes) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <rect x="1.5" y="1.5" width="61" height="61" rx="8" fill="${t.body}" stroke="${t.stroke}" stroke-width="3"/>
      <!-- Subsoil stones -->
      <rect x="9" y="30" width="16" height="10" rx="5" fill="${t.dark}" opacity="0.65"/>
      <rect x="37" y="42" width="18" height="11" rx="5" fill="${t.dark}" opacity="0.65"/>
      <circle cx="24" cy="50" r="4" fill="${t.dark}" opacity="0.5"/>
      <!-- Lush Cartoon Top Cap -->
      <path d="M 2 14 Q 2 2 12 2 L 52 2 Q 62 2 62 14 L 62 19 Q 54 25 46 18 Q 38 25 31 19 Q 22 26 14 18 Q 7 24 2 18 Z"
            fill="${t.grass}" stroke="${t.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="8" y="5" width="48" height="5" rx="2.5" fill="${t.grassHi}" opacity="0.75"/>
    </svg>`;
    renderSvgToPng(svg, `tiles/tile_world${t.id}.png`);

    // World-themed cartoon spikes (64x40)
    const spikeColor = t.id === 1 ? '#a3cb38' : t.id === 2 ? '#d980fa' : t.id === 3 ? '#7ed6df' : t.id === 4 ? '#58b19f' : '#ff5252';
    const spikeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="40" viewBox="0 0 64 40">
      <polygon points="4,38 14,8 24,38" fill="${spikeColor}" stroke="${t.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="22,38 32,5 42,38" fill="${spikeColor}" stroke="${t.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="40,38 50,8 60,38" fill="${spikeColor}" stroke="${t.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="2" y="34" width="60" height="6" rx="3" fill="${t.dark}" stroke="${t.stroke}" stroke-width="2"/>
    </svg>`;
    renderSvgToPng(spikeSvg, `tiles/spikes_world${t.id}.png`);
  }

  // Moving Wooden/Gold Platform (128x36)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="36" viewBox="0 0 128 36">
      <rect x="2" y="3" width="124" height="28" rx="12" fill="#c97e38" stroke="#38200a" stroke-width="3"/>
      <rect x="8" y="7" width="112" height="7" rx="3.5" fill="#eba760"/>
      <circle cx="18" cy="17" r="3.5" fill="#ffd32a" stroke="#38200a" stroke-width="1.5"/>
      <circle cx="110" cy="17" r="3.5" fill="#ffd32a" stroke="#38200a" stroke-width="1.5"/>
    </svg>`,
    'tiles/platform_moving.png'
  );

  // Wooden Crate (64x64)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <rect x="3" y="3" width="58" height="58" rx="8" fill="#d4893f" stroke="#3b2108" stroke-width="3"/>
      <rect x="10" y="10" width="44" height="44" rx="4" fill="#b86f28" stroke="#3b2108" stroke-width="2"/>
      <path d="M 11 11 L 53 53 M 53 11 L 11 53" stroke="#d4893f" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
    'tiles/crate_wood.png'
  );

  // Bouncy Red Mushroom (2 frames: 64x64 each => 128x64)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="64" viewBox="0 0 128 64">
      <!-- Frame 0: Normal -->
      <g transform="translate(32, 62)">
        <rect x="-10" y="-24" width="20" height="24" rx="6" fill="#fff0d4" stroke="#2d1a0b" stroke-width="2.5"/>
        <path d="M -27 -20 C -28 -44, -14 -52, 0 -52 C 14 -52, 28 -44, 27 -20 Z" fill="#ff3f34" stroke="#2d1a0b" stroke-width="2.6"/>
        <circle cx="-11" cy="-34" r="5" fill="#ffffff"/>
        <circle cx="9" cy="-37" r="6" fill="#ffffff"/>
        <circle cx="1" cy="-26" r="3.5" fill="#ffffff"/>
      </g>
      <!-- Frame 1: Bounced / Stretched -->
      <g transform="translate(96, 62) scale(1.16, 0.82)">
        <rect x="-10" y="-24" width="20" height="24" rx="6" fill="#fff0d4" stroke="#2d1a0b" stroke-width="2.5"/>
        <path d="M -27 -20 C -28 -44, -14 -52, 0 -52 C 14 -52, 28 -44, 27 -20 Z" fill="#ff5e57" stroke="#2d1a0b" stroke-width="2.6"/>
        <circle cx="-11" cy="-34" r="5" fill="#ffffff"/>
        <circle cx="9" cy="-37" r="6" fill="#ffffff"/>
        <circle cx="1" cy="-26" r="3.5" fill="#ffffff"/>
      </g>
    </svg>`,
    'tiles/mushroom_bounce.png'
  );
}

// ============================================================================
// 5. COLLECTIBLES, CHESTS, CHECKPOINTS & EXIT PORTAL
// ============================================================================
function generateItems() {
  // Coin sheet (4 frames of 48x48 => 192x48)
  const coinWidths = [18, 12, 5, 12];
  let coinsSvg = '';
  coinWidths.forEach((rx, i) => {
    const cx = i * 48 + 24;
    coinsSvg += `
      <g transform="translate(${cx}, 24)">
        <ellipse cx="0" cy="0" rx="${rx}" ry="18" fill="#ffd32a" stroke="#6e4800" stroke-width="2.5"/>
        ${rx > 7 ? `<ellipse cx="0" cy="0" rx="${rx * 0.68}" ry="12.5" fill="#ffaf00"/>` : ''}
        ${rx > 10 ? `<rect x="-2" y="-7" width="4" height="14" rx="2" fill="#fff59d"/>` : ''}
      </g>`;
  });
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="48" viewBox="0 0 192 48">${coinsSvg}</svg>`,
    'items/coin_sheet.png'
  );

  // Star sheet (2 frames of 56x56 => 112x56: Gold Star & Silver Star)
  const starPath = 'M 0 -22 L 6.5 -8 L 22 -6 L 10.5 5 L 13.5 20.5 L 0 13 L -13.5 20.5 L -10.5 5 L -22 -6 L -6.5 -8 Z';
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="56" viewBox="0 0 112 56">
      <g transform="translate(28, 29)">
        <path d="${starPath}" fill="#ffd32a" stroke="#694300" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="-4" cy="-2" r="2" fill="#4a2e00"/><circle cx="4" cy="-2" r="2" fill="#4a2e00"/>
        <path d="M -3 3 Q 0 6 3 3" stroke="#4a2e00" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </g>
      <g transform="translate(84, 29)">
        <path d="${starPath}" fill="#ced6e0" stroke="#57606f" stroke-width="2.6" stroke-linejoin="round"/>
      </g>
    </svg>`,
    'items/star_sheet.png'
  );

  // Heart Pickup (48x48)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
      <path d="M 24 41 C 10 31, 5 21, 5 14 C 5 8, 10 4, 15.5 4 C 19.5 4, 22.5 6.5, 24 9.5 C 25.5 6.5, 28.5 4, 32.5 4 C 38 4, 43 8, 43 14 C 43 21, 38 31, 24 41 Z"
            fill="#ff4757" stroke="#5c0b16" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="15" cy="13" rx="4.5" ry="2.8" transform="rotate(-25 15 13)" fill="#ff9aa2"/>
    </svg>`,
    'items/heart_item.png'
  );

  // Treasure Chest (2 frames: 72x64 => 144x64: Closed & Opened with gold!)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="64" viewBox="0 0 144 64">
      <!-- Closed Chest -->
      <g transform="translate(36, 58)">
        <rect x="-26" y="-34" width="52" height="34" rx="6" fill="#9c5a25" stroke="#2e1805" stroke-width="2.8"/>
        <path d="M -27 -22 Q -27 -44 0 -44 Q 27 -44 27 -22 Z" fill="#b86d2e" stroke="#2e1805" stroke-width="2.8"/>
        <rect x="-26" y="-24" width="52" height="5" fill="#ffd32a" stroke="#2e1805" stroke-width="2"/>
        <rect x="-6" y="-27" width="12" height="12" rx="3" fill="#ffd32a" stroke="#2e1805" stroke-width="2"/>
        <circle cx="0" cy="-21" r="2" fill="#2e1805"/>
      </g>
      <!-- Opened Chest with Treasure -->
      <g transform="translate(108, 58)">
        <path d="M -25 -34 Q 0 -58 25 -34 Z" fill="#784216" stroke="#2e1805" stroke-width="2.6"/>
        <circle cx="-10" cy="-31" r="7" fill="#ffd32a"/><circle cx="0" cy="-35" r="8" fill="#ffdd59"/>
        <circle cx="10" cy="-31" r="7" fill="#ffd32a"/><polygon points="0,-43 6,-34 0,-28 -6,-34" fill="#00d2d3"/>
        <rect x="-26" y="-30" width="52" height="30" rx="6" fill="#9c5a25" stroke="#2e1805" stroke-width="2.8"/>
        <rect x="-26" y="-28" width="52" height="5" fill="#ffd32a" stroke="#2e1805" stroke-width="2"/>
      </g>
    </svg>`,
    'items/chest_sheet.png'
  );

  // Checkpoint Star Signpost (2 frames: 72x96 => 144x96: Inactive & Lit!)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="96" viewBox="0 0 144 96">
      <!-- Inactive -->
      <g transform="translate(36, 92)">
        <rect x="-5" y="-56" width="10" height="56" rx="3" fill="#8c5628" stroke="#2b1706" stroke-width="2.5"/>
        <rect x="-22" y="-82" width="44" height="32" rx="8" fill="#a87954" stroke="#2b1706" stroke-width="2.5"/>
        <polygon points="0,-77 4,-69 13,-68 6,-62 8,-53 0,-58 -8,-53 -6,-62 -13,-68 -4,-69" fill="#d1d8e0"/>
      </g>
      <!-- Activated Golden Star Signpost -->
      <g transform="translate(108, 92)">
        <circle cx="0" cy="-66" r="28" fill="#fff275" opacity="0.35"/>
        <rect x="-5" y="-56" width="10" height="56" rx="3" fill="#9e622e" stroke="#2b1706" stroke-width="2.5"/>
        <rect x="-22" y="-82" width="44" height="32" rx="8" fill="#d9893b" stroke="#2b1706" stroke-width="2.5"/>
        <polygon points="0,-78 4.5,-69 14,-68 7,-61 9,-52 0,-57 -9,-52 -7,-61 -14,-68 -4.5,-69" fill="#ffd32a" stroke="#5c3800" stroke-width="1.8"/>
      </g>
    </svg>`,
    'items/checkpoint_sheet.png'
  );

  // Exit Portal / Magical Archway Door (2 frames: 96x120 => 192x120)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="120" viewBox="0 0 192 120">
      <g transform="translate(48, 116)">
        <path d="M -36 0 L -36 -66 A 36 36 0 0 1 36 -66 L 36 0 Z" fill="#7f5539" stroke="#26160c" stroke-width="3.5"/>
        <path d="M -26 0 L -26 -64 A 26 26 0 0 1 26 -64 L 26 0 Z" fill="#2ee59d"/>
        <ellipse cx="0" cy="-48" rx="16" ry="30" fill="#a8ffdb" opacity="0.7"/>
        <polygon points="0,-108 5,-98 16,-97 8,-90 10,-79 0,-85 -10,-79 -8,-90 -16,-97 -5,-98" fill="#ffd32a" stroke="#4f3300" stroke-width="2"/>
      </g>
      <g transform="translate(144, 116)">
        <path d="M -36 0 L -36 -66 A 36 36 0 0 1 36 -66 L 36 0 Z" fill="#9c6644" stroke="#26160c" stroke-width="3.5"/>
        <path d="M -26 0 L -26 -64 A 26 26 0 0 1 26 -64 L 26 0 Z" fill="#00d2d3"/>
        <ellipse cx="0" cy="-48" rx="19" ry="34" fill="#fff799" opacity="0.8"/>
        <polygon points="0,-110 5,-99 16,-98 8,-91 10,-80 0,-86 -10,-80 -8,-91 -16,-98 -5,-99" fill="#ffeaa7" stroke="#4f3300" stroke-width="2"/>
      </g>
    </svg>`,
    'items/exit_door.png'
  );

  // Shield bubble aura (108x108)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="0 0 108 108">
      <circle cx="54" cy="54" r="46" fill="rgba(72, 219, 251, 0.22)" stroke="#48dbfb" stroke-width="3.5" stroke-dasharray="10 6"/>
      <ellipse cx="38" cy="34" rx="12" ry="6" transform="rotate(-30 38 34)" fill="rgba(255,255,255,0.65)"/>
    </svg>`,
    'items/shield_bubble.png'
  );
}

// ============================================================================
// 6. UI, LOGO, HUD PORTRAIT & 5 WORLD MAP ISLANDS
// ============================================================================
function generateUI() {
  // Wooden Leafy Logo Board: PETUALANGAN SI KIKO (640x210)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="210" viewBox="0 0 640 210">
      <defs>
        <linearGradient id="woodGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b57435"/>
          <stop offset="50%" stop-color="#8c521e"/>
          <stop offset="100%" stop-color="#5e3410"/>
        </linearGradient>
        <linearGradient id="goldText" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff275"/>
          <stop offset="55%" stop-color="#ffb800"/>
          <stop offset="100%" stop-color="#e66700"/>
        </linearGradient>
      </defs>
      <!-- Lush Leaves Behind Board -->
      <ellipse cx="68" cy="72" rx="42" ry="22" transform="rotate(-25 68 72)" fill="#4cd137" stroke="#1c4711" stroke-width="3"/>
      <ellipse cx="58" cy="118" rx="38" ry="20" transform="rotate(18 58 118)" fill="#44bd32" stroke="#1c4711" stroke-width="3"/>
      <ellipse cx="572" cy="72" rx="42" ry="22" transform="rotate(25 572 72)" fill="#4cd137" stroke="#1c4711" stroke-width="3"/>
      <ellipse cx="582" cy="118" rx="38" ry="20" transform="rotate(-18 582 118)" fill="#44bd32" stroke="#1c4711" stroke-width="3"/>
      <!-- Wooden Sign Board -->
      <rect x="64" y="24" width="512" height="162" rx="34" fill="url(#woodGrad)" stroke="#331a06" stroke-width="6"/>
      <rect x="78" y="36" width="484" height="138" rx="24" fill="none" stroke="#cf8d4c" stroke-width="3" opacity="0.65"/>
      <!-- Corner Gold Bolts -->
      <circle cx="94" cy="54" r="6" fill="#ffd32a" stroke="#331a06" stroke-width="2"/>
      <circle cx="546" cy="54" r="6" fill="#ffd32a" stroke="#331a06" stroke-width="2"/>
      <circle cx="94" cy="156" r="6" fill="#ffd32a" stroke="#331a06" stroke-width="2"/>
      <circle cx="546" cy="156" r="6" fill="#ffd32a" stroke="#331a06" stroke-width="2"/>
      <!-- Title Text -->
      <text x="320" y="88" text-anchor="middle" font-family="Fredoka, Nunito, Arial Black, sans-serif" font-weight="900" font-size="40" letter-spacing="2" fill="url(#goldText)" stroke="#3b1d04" stroke-width="7" paint-order="stroke">PETUALANGAN</text>
      <text x="320" y="154" text-anchor="middle" font-family="Fredoka, Nunito, Arial Black, sans-serif" font-weight="900" font-size="68" letter-spacing="3" fill="url(#goldText)" stroke="#3b1d04" stroke-width="9" paint-order="stroke">SI KIKO</text>
    </svg>`,
    'ui/logo_kiko.png'
  );

  // Kiko HUD Portrait (3 frames of 72x72 => 216x72: Happy, Excited, Hurt)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="216" height="72" viewBox="0 0 216 72">
      ${[0, 1, 2]
        .map((f) => {
          const ox = f * 72 + 36;
          return `
            <g transform="translate(${ox}, 36)">
              <circle cx="0" cy="0" r="31" fill="#1fb5ad" stroke="#ffffff" stroke-width="4"/>
              <circle cx="0" cy="0" r="28" fill="#2bcbba"/>
              <rect x="-15" y="-14" width="30" height="27" rx="12" fill="#ffd8b5" stroke="#1f1610" stroke-width="2.2"/>
              <path d="M -18 -5 C -21 -16, -12 -24, 0 -23 C 12 -24, 21 -16, 18 -5 C 12 -12, -12 -12, -18 -5 Z" fill="#734222" stroke="#1f1610" stroke-width="2.2"/>
              ${
                f === 2
                  ? `<path d="M -9 -3 L -4 1 L -9 4 M 9 -3 L 4 1 L 9 4" stroke="#1f1610" stroke-width="2.2" fill="none"/>
                     <circle cx="0" cy="7" r="3" fill="#d94545"/>`
                  : `<circle cx="-6" cy="0" r="3.2" fill="#1f1610"/><circle cx="6" cy="0" r="3.2" fill="#1f1610"/>
                     <circle cx="-7" cy="-1.2" r="1.2" fill="#fff"/><circle cx="5" cy="-1.2" r="1.2" fill="#fff"/>
                     <path d="M -4 6 Q 0 ${f === 1 ? 12 : 9} 4 6" stroke="#1f1610" stroke-width="2.2" fill="${f === 1 ? '#ff6b6b' : 'none'}" stroke-linecap="round"/>`
              }
            </g>`;
        })
        .join('')}
    </svg>`,
    'ui/kiko_face.png'
  );

  // Single Kiko face icon for favicon (72x72)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r="32" fill="#1fb5ad" stroke="#1f1610" stroke-width="3"/>
      <rect x="21" y="22" width="30" height="27" rx="12" fill="#ffd8b5" stroke="#1f1610" stroke-width="2.2"/>
      <path d="M 18 31 C 15 20, 24 12, 36 13 C 48 12, 57 20, 54 31 C 48 24, 24 24, 18 31 Z" fill="#734222" stroke="#1f1610" stroke-width="2.2"/>
      <circle cx="30" cy="36" r="3.2" fill="#1f1610"/><circle cx="42" cy="36" r="3.2" fill="#1f1610"/>
      <path d="M 32 42 Q 36 46 40 42" stroke="#1f1610" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </svg>`,
    'ui/favicon_kiko.png'
  );

  // Padlock icon (56x56)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
      <path d="M 17 24 L 17 16 A 11 11 0 0 1 39 16 L 39 24" fill="none" stroke="#dfe4ea" stroke-width="6" stroke-linecap="round"/>
      <rect x="11" y="23" width="34" height="27" rx="7" fill="#ffa502" stroke="#3d2600" stroke-width="3"/>
      <circle cx="28" cy="35" r="4" fill="#3d2600"/>
      <rect x="26" y="36" width="4" height="7" rx="1.5" fill="#3d2600"/>
    </svg>`,
    'ui/lock_icon.png'
  );

  // 5 Illustrated Islands for the World Map (220x160 each)
  const islands = [
    {
      id: 1,
      base: '#9c6234',
      top: '#55d624',
      feature: `<circle cx="72" cy="56" r="24" fill="#2ed573" stroke="#164a1c" stroke-width="2.5"/>
                <circle cx="136" cy="52" r="28" fill="#26de81" stroke="#164a1c" stroke-width="2.5"/>
                <rect x="98" y="45" width="22" height="32" rx="4" fill="#f3a683" stroke="#3b1f0b" stroke-width="2"/>
                <polygon points="94,46 109,28 124,46" fill="#eb4d4b" stroke="#3b1f0b" stroke-width="2"/>`
    },
    {
      id: 2,
      base: '#5f5482',
      top: '#a29bfe',
      feature: `<polygon points="65,86 105,22 145,86" fill="#786fa6" stroke="#261f42" stroke-width="3"/>
                <polygon points="92,43 105,22 118,43 105,49" fill="#dff9fb"/>
                <polygon points="135,84 156,42 175,84" fill="#00d2d3" stroke="#261f42" stroke-width="2.5"/>`
    },
    {
      id: 3,
      base: '#38ada9',
      top: '#dff9fb',
      feature: `<polygon points="64,84 95,28 126,84" fill="#82ccdd" stroke="#103c54" stroke-width="2.5"/>
                <polygon points="108,84 138,20 168,84" fill="#b8e994" fill-opacity="0" stroke="#103c54" stroke-width="0"/>
                <polygon points="108,84 138,22 168,84" fill="#c7ecee" stroke="#103c54" stroke-width="2.5"/>
                <circle cx="80" cy="70" r="10" fill="#ffffff"/><circle cx="80" cy="56" r="7" fill="#ffffff"/>`
    },
    {
      id: 4,
      base: '#b8762c',
      top: '#f8c291',
      feature: `<polygon points="68,84 110,28 152,84" fill="#f6b93b" stroke="#4f2e08" stroke-width="2.8"/>
                <line x1="110" y1="28" x2="118" y2="84" stroke="#e58e26" stroke-width="3"/>
                <rect x="155" y="54" width="8" height="28" rx="4" fill="#38ada9" stroke="#143d29" stroke-width="2"/>`
    },
    {
      id: 5,
      base: '#2f242c',
      top: '#ff5252',
      feature: `<polygon points="62,88 94,26 126,26 158,88" fill="#4b3842" stroke="#1a0d14" stroke-width="3"/>
                <path d="M 94 26 Q 110 35 126 26 L 122 50 Q 110 42 98 52 Z" fill="#ff793f"/>
                <circle cx="110" cy="16" r="9" fill="#ffb142" opacity="0.8"/>`
    }
  ];

  for (const isl of islands) {
    renderSvgToPng(
      `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="160" viewBox="0 0 220 160">
        <ellipse cx="110" cy="118" rx="92" ry="26" fill="rgba(255,255,255,0.35)"/>
        <path d="M 28 96 Q 40 138 110 140 Q 180 138 192 96 Z" fill="${isl.base}" stroke="#261708" stroke-width="3"/>
        <ellipse cx="110" cy="94" rx="84" ry="24" fill="${isl.top}" stroke="#261708" stroke-width="3"/>
        ${isl.feature}
      </svg>`,
      `ui/island_${isl.id}.png`
    );
  }
}

// ============================================================================
// 7. PARALLAX BACKGROUNDS FOR MENU & ALL 5 WORLDS (1280x360 seamless strips)
// ============================================================================
function generateBackgrounds() {
  // Fluffy Clouds Layer (1280x260 seamless)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="260" viewBox="0 0 1280 260">
      ${[120, 420, 760, 1080]
        .map(
          (x, idx) => `
        <g transform="translate(${x}, ${75 + (idx % 2) * 35})" opacity="0.9">
          <ellipse cx="0" cy="14" rx="74" ry="24" fill="#ffffff"/>
          <circle cx="-30" cy="0" r="28" fill="#ffffff"/>
          <circle cx="8" cy="-10" r="36" fill="#ffffff"/>
          <circle cx="42" cy="4" r="24" fill="#ffffff"/>
        </g>`
        )
        .join('')}
    </svg>`,
    'backgrounds/clouds_layer.png'
  );

  // Menu & World 1 Distant Castle + Mountains (1280x420)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="420" viewBox="0 0 1280 420">
      <path d="M 0 420 L 0 230 Q 160 120 340 240 Q 520 100 720 230 Q 940 110 1120 220 Q 1210 175 1280 230 L 1280 420 Z" fill="#6cc4a1" opacity="0.7"/>
      <!-- Cute Fantasy Castle Silhouette on Hill -->
      <g transform="translate(260, 150)">
        <rect x="-35" y="20" width="70" height="65" fill="#f5cd79"/>
        <rect x="-50" y="5" width="24" height="80" fill="#f7d794"/>
        <rect x="26" y="5" width="24" height="80" fill="#f7d794"/>
        <rect x="-12" y="-18" width="24" height="95" fill="#fad390"/>
        <polygon points="-54,6 -38,-22 -22,6" fill="#eb4d4b"/>
        <polygon points="22,6 38,-22 54,6" fill="#eb4d4b"/>
        <polygon points="-16,-17 0,-52 16,-17" fill="#e55039"/>
      </g>
      <!-- Distant Waterfall -->
      <rect x="920" y="195" width="36" height="190" rx="12" fill="#82ccdd" opacity="0.75"/>
    </svg>`,
    'backgrounds/bg_far_castle.png'
  );

  const worldHills = [
    { id: 1, far: '#47b868', near: '#289647', tree: '#1d7a37' },
    { id: 2, far: '#706fd3', near: '#474787', tree: '#33d9b2' },
    { id: 3, far: '#82ccdd', near: '#60a3bc', tree: '#dff9fb' },
    { id: 4, far: '#f6b93b', near: '#e58e26', tree: '#b71540' },
    { id: 5, far: '#6d214f', near: '#4a1535', tree: '#ff5252' }
  ];

  for (const w of worldHills) {
    // Far Hills / Pyramids / Glaciers / Volcanoes (1280x360 seamless)
    let silhouette = '';
    if (w.id === 4) {
      silhouette = `<polygon points="80,360 240,120 400,360" fill="${w.far}"/>
                    <polygon points="520,360 720,90 920,360" fill="${w.far}"/>
                    <polygon points="960,360 1120,150 1280,360" fill="${w.far}"/>`;
    } else if (w.id === 5) {
      silhouette = `<polygon points="60,360 210,120 270,120 420,360" fill="${w.far}"/>
                    <path d="M 210 120 Q 240 155 270 120 L 260 180 Q 240 160 220 180 Z" fill="#ff793f"/>
                    <polygon points="680,360 850,95 920,95 1090,360" fill="${w.far}"/>
                    <path d="M 850 95 Q 885 130 920 95 L 908 165 Q 885 140 862 165 Z" fill="#ff5252"/>`;
    } else {
      silhouette = `<path d="M 0 360 L 0 210 Q 160 90 320 210 Q 480 310 640 190 Q 800 80 960 200 Q 1120 300 1280 210 L 1280 360 Z" fill="${w.far}"/>`;
    }
    renderSvgToPng(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="360" viewBox="0 0 1280 360">${silhouette}</svg>`,
      `backgrounds/hills_world${w.id}.png`
    );

    // Near Trees / Spires / Pines / Cacti / Basalt Arches (1280x320 seamless)
    let nearDecor = `<path d="M 0 320 L 0 230 Q 210 165 420 235 Q 640 290 860 220 Q 1070 165 1280 230 L 1280 320 Z" fill="${w.near}"/>`;
    for (let x = 90; x < 1260; x += 240) {
      if (w.id === 1) {
        nearDecor += `<rect x="${x - 8}" y="175" width="16" height="65" fill="#6e411f"/>
                      <circle cx="${x}" cy="160" r="36" fill="#37bd4f"/>
                      <circle cx="${x - 22}" cy="175" r="24" fill="#2ea644"/>
                      <circle cx="${x + 22}" cy="175" r="24" fill="#4cd137"/>`;
      } else if (w.id === 2) {
        nearDecor += `<polygon points="${x - 16},240 ${x},145 ${x + 16},240" fill="#00d2d3" opacity="0.8"/>`;
      } else if (w.id === 3) {
        nearDecor += `<polygon points="${x - 28},235 ${x},140 ${x + 28},235" fill="#c7ecee"/>
                      <polygon points="${x - 22},195 ${x},120 ${x + 22},195" fill="#ffffff"/>`;
      } else if (w.id === 4) {
        nearDecor += `<rect x="${x - 7}" y="160" width="14" height="80" rx="7" fill="#38ada9"/>
                      <rect x="${x - 22}" y="180" width="16" height="10" rx="5" fill="#38ada9"/>
                      <rect x="${x + 6}" y="170" width="16" height="10" rx="5" fill="#38ada9"/>`;
      } else {
        nearDecor += `<polygon points="${x - 24},245 ${x - 6},165 ${x + 18},245" fill="#2c1624"/>`;
      }
    }
    renderSvgToPng(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="320" viewBox="0 0 1280 320">${nearDecor}</svg>`,
      `backgrounds/trees_world${w.id}.png`
    );
  }
}

// ============================================================================
// 8. CLEAN PCM WAV SFX FILES IN public/assets/audio/
// ============================================================================
function writeWavTone(filename, durationSec, sampleFn) {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * durationSec);
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const env = Math.max(0, 1 - t / durationSec);
    const val = Math.max(-1, Math.min(1, sampleFn(t, env)));
    buffer.writeInt16LE(Math.floor(val * 32767 * 0.45), 44 + i * 2);
  }

  const outPath = path.join(ASSETS, 'audio', filename);
  ensureDir(path.dirname(outPath));
  fs.writeFileSync(outPath, buffer);
}

function generateAudioFiles() {
  writeWavTone('jump.wav', 0.18, (t, env) => Math.sin(2 * Math.PI * (280 + t * 1400) * t) * env);
  writeWavTone('coin.wav', 0.22, (t, env) => Math.sin(2 * Math.PI * (t < 0.08 ? 987.77 : 1318.5) * t) * env);
  writeWavTone('star.wav', 0.38, (t, env) => {
    const f = t < 0.12 ? 784 : t < 0.24 ? 1046.5 : 1568;
    return Math.sin(2 * Math.PI * f * t) * env;
  });
  writeWavTone('hurt.wav', 0.28, (t, env) => Math.sin(2 * Math.PI * (320 - t * 650) * t) * env);
  writeWavTone('chest.wav', 0.42, (t, env) => {
    const f = t < 0.14 ? 523.25 : t < 0.28 ? 659.25 : 1046.5;
    return Math.sin(2 * Math.PI * f * t) * env;
  });
  writeWavTone('win.wav', 0.65, (t, env) => {
    const f = t < 0.15 ? 523.25 : t < 0.3 ? 659.25 : t < 0.45 ? 783.99 : 1046.5;
    return Math.sin(2 * Math.PI * f * t) * env;
  });
}

console.log('Generating Petualangan Si Kiko transparent PNG & WAV assets...');
generateKikoSpritesheet();
generateFoxSpritesheet();
generateEnemies();
generateTiles();
generateItems();
generateUI();
generateBackgrounds();
generateAudioFiles();
console.log('All cartoon PNG & WAV assets generated successfully in public/assets!');
