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
  fs.writeFileSync(fullPath, resvg.render().asPng());
}

// ============================================================================
// 1. UPGRADED KIKO SPRITESHEET (30 frames in 6x5 grid of 96x96 => 576x480)
// Includes: Idle(0..3), Walk(4..7), Run(8..11), Jump(12..13), Fall(14..15),
// Land(16..17), Victory(18..20), Hit(21..22), Wave(23), DoubleJump(24..27), SuperPose(28..29)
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
    eyeState = 'open',
    mouthState = 'smile',
    hairLift = 0,
    spinCenter = false,
    spinAngle = 0
  } = pose;

  const cx = ox + 48;
  const baseFootY = oy + (spinCenter ? 54 : 86);
  const pivotOffsetY = spinCenter ? 26 : 0;

  let eyesMarkup = '';
  if (eyeState === 'blink') {
    eyesMarkup = `
      <path d="M -8 -36 Q -5 -33 -2 -36" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M 5 -36 Q 8 -33 11 -36" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  } else if (eyeState === 'hurt') {
    eyesMarkup = `
      <path d="M -9 -39 L -3 -35 L -9 -32" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 11 -39 L 5 -35 L 11 -32" stroke="#2d190a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (eyeState === 'star') {
    eyesMarkup = `
      <ellipse cx="-5" cy="-36" rx="4.2" ry="5" fill="#2d190a"/>
      <ellipse cx="8" cy="-36" rx="4.2" ry="5" fill="#2d190a"/>
      <circle cx="-6" cy="-38" r="2" fill="#fff799"/>
      <circle cx="7" cy="-38" r="2" fill="#fff799"/>
      <circle cx="-3.5" cy="-34" r="1" fill="#ffffff"/>
      <circle cx="9.5" cy="-34" r="1" fill="#ffffff"/>`;
  } else {
    eyesMarkup = `
      <ellipse cx="-5" cy="-36" rx="3.8" ry="4.8" fill="#2d190a"/>
      <ellipse cx="8" cy="-36" rx="3.8" ry="4.8" fill="#2d190a"/>
      <circle cx="-6.2" cy="-38" r="1.6" fill="#ffffff"/>
      <circle cx="6.8" cy="-38" r="1.6" fill="#ffffff"/>
      <circle cx="-4" cy="-34.2" r="0.8" fill="#ffffff"/>
      <circle cx="9" cy="-34.2" r="0.8" fill="#ffffff"/>`;
  }

  let mouthMarkup = '';
  if (mouthState === 'big') {
    mouthMarkup = `
      <path d="M -3 -28 Q 2 -21 7 -28 Z" fill="#d94545" stroke="#2d190a" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M -1 -25 Q 2 -23 5 -25" fill="#ff8f8f"/>`;
  } else if (mouthState === 'open') {
    mouthMarkup = `<ellipse cx="2" cy="-27" rx="3.4" ry="3.8" fill="#d94545" stroke="#2d190a" stroke-width="1.8"/>`;
  } else if (mouthState === 'hurt') {
    mouthMarkup = `<path d="M -3 -26 Q 0 -29 2 -26 Q 5 -23 7 -26" stroke="#2d190a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  } else {
    mouthMarkup = `<path d="M -2.5 -28 Q 2 -24 6.5 -28" stroke="#2d190a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }

  return `
    <g transform="translate(${cx}, ${baseFootY + bobY}) rotate(${spinCenter ? spinAngle : bodyTilt}) scale(${squashX}, ${squashY}) translate(0, ${pivotOffsetY})">
      ${!spinCenter ? `<ellipse cx="0" cy="2" rx="18" ry="4.5" fill="rgba(0,0,0,0.22)"/>` : `<circle cx="0" cy="-26" r="28" fill="none" stroke="#7ef0e8" stroke-width="2.5" stroke-dasharray="12 8" opacity="0.75"/>`}
      <g transform="translate(8, -23) rotate(${rightArm})">
        <rect x="-3.5" y="0" width="7" height="14" rx="3.5" fill="#148580" stroke="#1f1610" stroke-width="2"/>
        <circle cx="0" cy="15" r="4.3" fill="#ffcca3" stroke="#1f1610" stroke-width="2"/>
      </g>
      <g transform="translate(5, -12) rotate(${rightLeg})">
        <rect x="-4.5" y="0" width="9" height="8" rx="3" fill="#633d22" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5" y="6" width="11" height="7" rx="3.5" fill="#462814" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5.5" y="5" width="10" height="3" rx="1.5" fill="#c78846"/>
      </g>
      <g transform="translate(-5, -12) rotate(${leftLeg})">
        <rect x="-4.5" y="0" width="9" height="8" rx="3" fill="#7a4c2a" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5" y="6" width="11.5" height="7" rx="3.5" fill="#57331a" stroke="#1f1610" stroke-width="2"/>
        <rect x="-5.5" y="5" width="10.5" height="3" rx="1.5" fill="#dfa05b"/>
      </g>
      <path d="M -12 -26 Q -13 -12 -10 -10 L 10 -10 Q 13 -12 12 -26 Z" fill="#1fb5ad" stroke="#1f1610" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M -8 -25 L 0 -21 L 8 -25" fill="none" stroke="#7ef0e8" stroke-width="2" stroke-linecap="round"/>
      <rect x="-11.5" y="-15.5" width="23" height="4.5" rx="2" fill="#5c381e" stroke="#1f1610" stroke-width="1.8"/>
      <rect x="-2.5" y="-16" width="6" height="5.5" rx="1.2" fill="#ffd24c" stroke="#1f1610" stroke-width="1.5"/>
      <g transform="translate(-9, -23) rotate(${leftArm})">
        <rect x="-3.8" y="0" width="7.6" height="14" rx="3.8" fill="#23c7be" stroke="#1f1610" stroke-width="2"/>
        <circle cx="0" cy="15" r="4.5" fill="#ffd6b3" stroke="#1f1610" stroke-width="2"/>
      </g>
      <g>
        <circle cx="-15" cy="-35" r="4.5" fill="#ffc9a1" stroke="#1f1610" stroke-width="2"/>
        <rect x="-15" y="-51" width="31" height="27" rx="13" fill="#ffd8b5" stroke="#1f1610" stroke-width="2.4"/>
        <ellipse cx="-9.5" cy="-31" rx="3.6" ry="2" fill="#ff8e7a" opacity="0.65"/>
        <ellipse cx="12" cy="-31" rx="3.6" ry="2" fill="#ff8e7a" opacity="0.65"/>
        <path d="M -8.5 -42.5 Q -5 -44.5 -1.5 -42.5" stroke="#4d2b13" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M 4.5 -42.5 Q 8 -44.5 11.5 -42.5" stroke="#4d2b13" stroke-width="2" fill="none" stroke-linecap="round"/>
        ${eyesMarkup}
        ${mouthMarkup}
        <g transform="translate(0, ${hairLift})">
          <path d="M -17 -39 C -21 -48, -14 -58, -5 -57 C -2 -62, 8 -62, 11 -56 C 18 -57, 21 -48, 17 -39 C 16 -45, 11 -47, 7 -46 C 3 -49, -3 -48, -6 -45 C -11 -47, -15 -44, -17 -39 Z"
                fill="#734222" stroke="#1f1610" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M -9 -52 Q -1 -57 8 -52" stroke="#9e5f34" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M -16 -41 Q -20 -37 -15 -34" fill="#734222" stroke="#1f1610" stroke-width="2" stroke-linecap="round"/>
        </g>
      </g>
    </g>`;
}

function generateUpgradedKikoAndFox() {
  const poses = [
    { bobY: 0, leftArm: 18, rightArm: -18, eyeState: 'open', mouthState: 'smile' },
    { bobY: -1.5, squashX: 1.02, squashY: 0.98, leftArm: 22, rightArm: -22 },
    { bobY: -2, leftArm: 20, rightArm: -20, eyeState: 'blink' },
    { bobY: -0.8, leftArm: 16, rightArm: -16 },
    { bobY: -1, leftLeg: -24, rightLeg: 24, leftArm: 28, rightArm: -28, bodyTilt: 3 },
    { bobY: 0, leftLeg: -6, rightLeg: 6, leftArm: 8, rightArm: -8, bodyTilt: 2 },
    { bobY: -1, leftLeg: 24, rightLeg: -24, leftArm: -28, rightArm: 28, bodyTilt: 3 },
    { bobY: 0, leftLeg: 6, rightLeg: -6, leftArm: -8, rightArm: 8, bodyTilt: 2 },
    { bobY: -3, leftLeg: -42, rightLeg: 40, leftArm: 52, rightArm: -48, bodyTilt: 10, mouthState: 'big', hairLift: -1 },
    { bobY: -1, leftLeg: -14, rightLeg: 14, leftArm: 18, rightArm: -18, bodyTilt: 9, mouthState: 'big' },
    { bobY: -3, leftLeg: 40, rightLeg: -42, leftArm: -48, rightArm: 52, bodyTilt: 10, mouthState: 'big', hairLift: -1 },
    { bobY: -1, leftLeg: 14, rightLeg: -14, leftArm: -18, rightArm: 18, bodyTilt: 9, mouthState: 'big' },
    { bobY: -6, squashX: 0.94, squashY: 1.06, leftLeg: -20, rightLeg: 26, leftArm: -125, rightArm: -110, mouthState: 'open', hairLift: 1 },
    { bobY: -8, squashX: 0.96, squashY: 1.04, leftLeg: -28, rightLeg: 20, leftArm: -135, rightArm: -120, mouthState: 'big', hairLift: 1 },
    { bobY: -5, leftLeg: 14, rightLeg: -18, leftArm: -75, rightArm: 75, mouthState: 'open', hairLift: -2.5 },
    { bobY: -4, leftLeg: 20, rightLeg: -12, leftArm: -85, rightArm: 85, mouthState: 'open', hairLift: -3 },
    { bobY: 2, squashX: 1.14, squashY: 0.86, leftLeg: -18, rightLeg: 18, leftArm: 42, rightArm: -42 },
    { bobY: 1, squashX: 1.06, squashY: 0.94, leftLeg: -8, rightLeg: 8, leftArm: 26, rightArm: -26 },
    { bobY: -2, leftLeg: -12, rightLeg: 12, leftArm: -140, rightArm: 140, eyeState: 'star', mouthState: 'big' },
    { bobY: -10, leftLeg: -26, rightLeg: 26, leftArm: -155, rightArm: 155, eyeState: 'star', mouthState: 'big', hairLift: -1 },
    { bobY: -6, leftLeg: -18, rightLeg: 18, leftArm: -145, rightArm: 145, eyeState: 'star', mouthState: 'big' },
    { bobY: -4, bodyTilt: -14, leftLeg: -20, rightLeg: 25, leftArm: -60, rightArm: 65, eyeState: 'hurt', mouthState: 'hurt', hairLift: -2 },
    { bobY: -2, bodyTilt: -10, leftLeg: -12, rightLeg: 18, leftArm: -45, rightArm: 50, eyeState: 'hurt', mouthState: 'hurt' },
    { bobY: -1, leftArm: -138, rightArm: -18, eyeState: 'star', mouthState: 'big' },
    // 24..27 Double Jump Aerial Somersault!
    { spinCenter: true, spinAngle: 45, leftLeg: -32, rightLeg: 32, leftArm: -120, rightArm: 120, eyeState: 'star', mouthState: 'big' },
    { spinCenter: true, spinAngle: 155, leftLeg: -35, rightLeg: 35, leftArm: -130, rightArm: 130, eyeState: 'star', mouthState: 'big' },
    { spinCenter: true, spinAngle: 265, leftLeg: -35, rightLeg: 35, leftArm: -130, rightArm: 130, eyeState: 'star', mouthState: 'big' },
    { spinCenter: true, spinAngle: 345, leftLeg: -22, rightLeg: 22, leftArm: -140, rightArm: -115, eyeState: 'star', mouthState: 'big' },
    // 28..29 Extra Cheer
    { bobY: -5, leftArm: -150, rightArm: 150, eyeState: 'star', mouthState: 'big' },
    { bobY: 0, leftArm: 20, rightArm: -20, eyeState: 'open', mouthState: 'smile' }
  ];

  let svgContent = '';
  poses.forEach((p, idx) => {
    svgContent += drawKikoFrame((idx % 6) * 96, Math.floor(idx / 6) * 96, p);
  });
  renderSvgToPng(`<svg xmlns="http://www.w3.org/2000/svg" width="576" height="480" viewBox="0 0 576 480">${svgContent}</svg>`, 'characters/kiko_sheet.png');

  // Extra Costumes for Toko & Koleksi
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="44" viewBox="0 0 52 44">
      <ellipse cx="26" cy="36" rx="23" ry="6" fill="#3c40c6" stroke="#191a4f" stroke-width="2.2"/>
      <path d="M 11 35 L 28 4 L 41 35 Z" fill="#575fcf" stroke="#191a4f" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="26,18 28,23 33,23 29,26 30,31 26,28 22,31 23,26 19,23 24,23" fill="#ffd32a"/>
    </svg>`,
    'characters/hat_wizard.png'
  );
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="52" height="40" viewBox="0 0 52 40">
      <path d="M 8 34 C 8 12, 44 12, 44 34 Z" fill="#2ed573" stroke="#144524" stroke-width="2.2"/>
      <polygon points="15,17 19,8 23,15" fill="#ffa502" stroke="#144524" stroke-width="1.6"/>
      <polygon points="24,14 28,5 32,14" fill="#ffa502" stroke="#144524" stroke-width="1.6"/>
      <polygon points="33,17 38,9 40,19" fill="#ffa502" stroke="#144524" stroke-width="1.6"/>
      <circle cx="34" cy="24" r="2.6" fill="#144524"/>
    </svg>`,
    'characters/hat_dino.png'
  );

  // Fox Sheet Expanded to 16 frames (4x4 of 72x72 => 288x288, frames 12..15 = Coin Sense Alert!)
  const foxPoses = [
    { bobY: 0, tail: -6 },
    { bobY: -1, tail: 8 },
    { bobY: -0.5, tail: 16, happy: true },
    { bobY: -2, stride: 5, tail: -18, tilt: 5 },
    { bobY: 0, stride: 1, tail: -8, tilt: 3 },
    { bobY: -3, stride: -4, tail: 12, tilt: 6 },
    { bobY: -1, stride: 2, tail: 0, tilt: 3 },
    { bobY: -7, stride: 5, tail: -24, tilt: -8, happy: true },
    { bobY: -5, stride: 3, tail: 20, tilt: 8 },
    { bobY: -9, stride: 4, tail: 18, happy: true },
    { bobY: -2, stride: 0, tail: -14, happy: true },
    { bobY: 1, stride: -1, tail: -25, worried: true },
    // 12..15 Coin Sense Alert!
    { bobY: -4, stride: 2, tail: 24, happy: true, coinAlert: true },
    { bobY: -8, stride: -2, tail: -20, happy: true, coinAlert: true },
    { bobY: -4, stride: 2, tail: 24, happy: true, coinAlert: true },
    { bobY: -1, stride: 0, tail: 12, happy: true, coinAlert: true }
  ];

  let foxSvg = '';
  foxPoses.forEach((p, idx) => {
    const ox = (idx % 4) * 72;
    const oy = Math.floor(idx / 4) * 72;
    foxSvg += `
      <g transform="translate(${ox + 36}, ${oy + 62 + p.bobY}) rotate(${p.tilt || 0})">
        <ellipse cx="0" cy="3" rx="14" ry="3.5" fill="rgba(0,0,0,0.2)"/>
        <g transform="translate(-11, -10) rotate(${p.tail})">
          <path d="M 0 0 C -14 -4, -20 -16, -12 -22 C -5 -26, 2 -16, 2 -6 Z" fill="#ff8c24" stroke="#24150b" stroke-width="2"/>
          <path d="M -12 -22 C -17 -19, -17 -12, -10 -12 C -6 -14, -7 -20, -12 -22 Z" fill="#fff6de"/>
        </g>
        <ellipse cx="${-7 - (p.stride || 0)}" cy="0" rx="4" ry="3" fill="#4a2b13" stroke="#24150b" stroke-width="1.8"/>
        <ellipse cx="${7 + (p.stride || 0)}" cy="0" rx="4" ry="3" fill="#4a2b13" stroke="#24150b" stroke-width="1.8"/>
        <ellipse cx="0" cy="-9" rx="12" ry="9" fill="#ff942e" stroke="#24150b" stroke-width="2"/>
        <ellipse cx="3" cy="-8" rx="6.5" ry="6" fill="#fff4d6"/>
        <g transform="translate(3, -22)">
          <path d="M -11 -7 L -14 -21 L -3 -12 Z" fill="#ff8c24" stroke="#24150b" stroke-width="2" stroke-linejoin="round"/>
          <path d="M -10 -9 L -12 -17 L -5 -12 Z" fill="#fff4d6"/>
          <path d="M 3 -12 L 13 -21 L 11 -7 Z" fill="#ff8c24" stroke="#24150b" stroke-width="2" stroke-linejoin="round"/>
          <path d="M 5 -12 L 11 -17 L 9 -9 Z" fill="#fff4d6"/>
          <ellipse cx="0" cy="-4" rx="13.5" ry="11" fill="#ff9633" stroke="#24150b" stroke-width="2"/>
          <path d="M -13 -2 Q -7 7 0 6 Q 7 7 13 -2 Q 8 -4 0 0 Q -8 -4 -13 -2 Z" fill="#fff6df"/>
          ${
            p.worried
              ? `<path d="M -7 -5 L -3 -3 M 7 -5 L 3 -3" stroke="#24150b" stroke-width="2.2" stroke-linecap="round"/>`
              : p.happy
              ? `<path d="M -8 -4 Q -5 -8 -2 -4 M 3 -4 Q 6 -8 9 -4" stroke="#24150b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
              : `<circle cx="-5" cy="-5" r="2.5" fill="#24150b"/><circle cx="6" cy="-5" r="2.5" fill="#24150b"/>`
          }
          <ellipse cx="1" cy="-1" rx="2.3" ry="1.6" fill="#24150b"/>
          <path d="M -2 1.8 Q 1 4.2 4 1.8" stroke="#24150b" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          ${p.coinAlert ? `<circle cx="14" cy="-18" r="6" fill="#ffd32a" stroke="#5c3b00" stroke-width="1.6"/><text x="14" y="-14" text-anchor="middle" font-size="10" font-weight="bold" fill="#5c3b00">!</text>` : ''}
        </g>
      </g>`;
  });
  renderSvgToPng(`<svg xmlns="http://www.w3.org/2000/svg" width="288" height="288" viewBox="0 0 288 288">${foxSvg}</svg>`, 'characters/fox_sheet.png');
}

// ============================================================================
// 2. ALL 10 ENEMY TYPES (each 6 frames of 80x80 => 480x80)
// Frames: 0=idle1, 1=idle2/walk1, 2=walk2, 3=attack, 4=hit, 5=defeat
// ============================================================================
function generateTenEnemies() {
  const specs = [
    { key: 'enemy_green_slime', body: '#4cd137', hi: '#b8ff9e', stroke: '#193d12', shape: 'slime' },
    { key: 'enemy_purple_slime', body: '#9c88ff', hi: '#dcdde1', stroke: '#2f2659', shape: 'slime_spike' },
    { key: 'enemy_flying_bat', body: '#5f27cd', hi: '#a55eea', stroke: '#1e0b42', shape: 'bat' },
    { key: 'enemy_walking_mushroom', body: '#eb4d4b', hi: '#ffbe76', stroke: '#40120b', shape: 'mushroom' },
    { key: 'enemy_rock_monster', body: '#7f8fa6', hi: '#dcdde1', stroke: '#2f3640', shape: 'rock' },
    { key: 'enemy_snow_monster', body: '#dff9fb', hi: '#7ed6df', stroke: '#1c4966', shape: 'yeti' },
    { key: 'enemy_ice_bat', body: '#48dbfb', hi: '#dff9fb', stroke: '#0c4266', shape: 'bat' },
    { key: 'enemy_desert_scorpion', body: '#f0932b', hi: '#ffbe76', stroke: '#4d2604', shape: 'scorpion' },
    { key: 'enemy_fire_monster', body: '#ff5252', hi: '#ffd32a', stroke: '#4a0a0a', shape: 'flame' },
    { key: 'enemy_mini_dragon', body: '#ff793f', hi: '#ffeaa7', stroke: '#4a1404', shape: 'dragon' }
  ];

  for (const s of specs) {
    let frames = '';
    for (let f = 0; f < 6; f++) {
      const ox = f * 80;
      const isFlyer = s.shape === 'bat' || s.shape === 'dragon';
      const baseY = isFlyer ? 46 : 70;
      const sx = f === 5 ? 1.35 : f === 3 ? 1.14 : f === 1 ? 1.05 : 0.97;
      const sy = f === 5 ? 0.48 : f === 3 ? 1.12 : f === 1 ? 0.95 : 1.03;
      const step = f === 1 ? -4 : f === 2 ? 4 : 0;
      const flashFill = f === 4 ? '#ffffff' : s.body;
      const wingY = f === 1 || f === 3 ? -18 : 6;

      let bodyMarkup = '';
      if (s.shape === 'bat' || s.shape === 'dragon') {
        bodyMarkup = `
          <path d="M -10 -4 Q -28 ${wingY} -34 4 Q -22 9 -10 4 Z" fill="${s.hi}" stroke="${s.stroke}" stroke-width="2.2"/>
          <path d="M 10 -4 Q 28 ${wingY} 34 4 Q 22 9 10 4 Z" fill="${s.hi}" stroke="${s.stroke}" stroke-width="2.2"/>
          <ellipse cx="0" cy="0" rx="16" ry="14" fill="${flashFill}" stroke="${s.stroke}" stroke-width="2.5"/>
          ${s.shape === 'dragon' ? `<polygon points="-8,-12 -13,-22 -3,-14" fill="#ffd32a" stroke="${s.stroke}" stroke-width="1.6"/><polygon points="8,-12 13,-22 3,-14" fill="#ffd32a" stroke="${s.stroke}" stroke-width="1.6"/>` : ''}`;
      } else if (s.shape === 'mushroom') {
        bodyMarkup = `
          <rect x="${-11 + step}" y="-20" width="22" height="20" rx="6" fill="#fff0d4" stroke="${s.stroke}" stroke-width="2.4"/>
          <path d="M -26 -16 C -26 -42, 26 -42, 26 -16 Z" fill="${flashFill}" stroke="${s.stroke}" stroke-width="2.5"/>
          <circle cx="-10" cy="-28" r="4.5" fill="#ffffff"/><circle cx="10" cy="-30" r="5" fill="#ffffff"/>`;
      } else if (s.shape === 'scorpion') {
        const clawLift = f === 3 ? -12 : -4;
        bodyMarkup = `
          <path d="M 12 -14 Q 26 -24 20 -38 Q 14 -42 10 -36" fill="none" stroke="${flashFill}" stroke-width="6" stroke-linecap="round"/>
          <circle cx="10" cy="-36" r="4" fill="#ff3f34"/>
          <ellipse cx="0" cy="-12" rx="18" ry="12" fill="${flashFill}" stroke="${s.stroke}" stroke-width="2.5"/>
          <circle cx="-20" cy="${-16 + clawLift}" r="7" fill="${s.hi}" stroke="${s.stroke}" stroke-width="2"/>`;
      } else if (s.shape === 'rock') {
        bodyMarkup = `
          <polygon points="-22,0 -25,-28 -10,-44 12,-44 25,-28 22,0" fill="${flashFill}" stroke="${s.stroke}" stroke-width="2.6" stroke-linejoin="round"/>
          ${f >= 4 ? `<path d="M -6 -42 L 2 -28 L -4 -16" stroke="#2f3640" stroke-width="2.5" fill="none"/>` : ''}`;
      } else {
        bodyMarkup = `
          <path d="M -22 0 C -24 -26, -14 -42, 0 -42 C 14 -42, 24 -26, 22 0 Z" fill="${flashFill}" stroke="${s.stroke}" stroke-width="2.6"/>
          ${s.shape === 'slime_spike' ? `<polygon points="-6,-42 0,-52 6,-42" fill="#ffd32a" stroke="${s.stroke}" stroke-width="2"/>` : ''}
          ${s.shape === 'flame' ? `<path d="M -12 -38 L -6 -52 L 0 -40 L 7 -54 L 13 -38" fill="#ffd32a" stroke="${s.stroke}" stroke-width="2"/>` : ''}`;
      }

      const eyeY = isFlyer ? -2 : -18;
      const eyes =
        f === 4 || f === 5
          ? `<path d="M -9 ${eyeY - 3} L -3 ${eyeY + 2} M -3 ${eyeY - 3} L -9 ${eyeY + 2} M 3 ${eyeY - 3} L 9 ${eyeY + 2} M 9 ${eyeY - 3} L 3 ${eyeY + 2}" stroke="${s.stroke}" stroke-width="2.2"/>`
          : `<circle cx="-6" cy="${eyeY}" r="4" fill="#fff"/><circle cx="-6" cy="${eyeY}" r="2.1" fill="${s.stroke}"/>
             <circle cx="6" cy="${eyeY}" r="4" fill="#fff"/><circle cx="6" cy="${eyeY}" r="2.1" fill="${s.stroke}"/>
             ${f === 3 ? `<circle cx="0" cy="${eyeY + 8}" r="4.2" fill="#ff3f34"/>` : `<path d="M -4 ${eyeY + 7} Q 0 ${eyeY + 10} 4 ${eyeY + 7}" stroke="${s.stroke}" stroke-width="2" fill="none"/>`}`;

      frames += `<g transform="translate(${ox + 40}, ${baseY}) scale(${sx}, ${sy})">${bodyMarkup}${eyes}</g>`;
    }
    renderSvgToPng(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="80" viewBox="0 0 480 80">${frames}</svg>`, `enemies/${s.key}.png`);
  }
}

// ============================================================================
// 3. ALL 5 WORLD BOSSES (each 5 frames of 160x160 => 800x160)
// Frames: 0=idle1, 1=move, 2=attack, 3=hit/vulnerable, 4=defeat
// ============================================================================
function generateFiveBosses() {
  const bosses = [
    { id: 1, main: '#44bd32', sec: '#ffd32a', stroke: '#143d0d', type: 'king_slime' },
    { id: 2, main: '#7158e2', sec: '#18dcff', stroke: '#22164d', type: 'giant_golem' },
    { id: 3, main: '#0abde3', sec: '#dff9fb', stroke: '#083b54', type: 'ice_dragon' },
    { id: 4, main: '#f6b93b', sec: '#38ada9', stroke: '#4a2c04', type: 'pyramid_guardian' },
    { id: 5, main: '#eb2f06', sec: '#ffd32a', stroke: '#3b0702', type: 'fire_dragon' }
  ];

  for (const b of bosses) {
    let svg = '';
    for (let f = 0; f < 5; f++) {
      const ox = f * 160 + 80;
      const sx = f === 4 ? 1.28 : f === 2 ? 1.12 : f === 1 ? 1.04 : 1;
      const sy = f === 4 ? 0.52 : f === 2 ? 1.08 : f === 1 ? 0.96 : 1;
      const fillCol = f === 3 ? '#fff59d' : b.main;

      let art = '';
      if (b.type === 'king_slime') {
        art = `
          <path d="M -56 0 C -60 -58, -36 -94, 0 -94 C 36 -94, 60 -58, 56 0 Z" fill="${fillCol}" stroke="${b.stroke}" stroke-width="4"/>
          <path d="M -26 -90 L -30 -122 L -10 -104 L 0 -128 L 10 -104 L 30 -122 L 26 -90 Z" fill="${b.sec}" stroke="${b.stroke}" stroke-width="3.5" stroke-linejoin="round"/>`;
      } else if (b.type === 'giant_golem') {
        art = `
          <polygon points="-52,0 -62,-64 -28,-108 28,-108 62,-64 52,0" fill="${fillCol}" stroke="${b.stroke}" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="-18,-108 0,-134 18,-108" fill="${b.sec}" stroke="${b.stroke}" stroke-width="3"/>`;
      } else if (b.type === 'pyramid_guardian') {
        art = `
          <polygon points="-54,0 -34,-104 34,-104 54,0" fill="${fillCol}" stroke="${b.stroke}" stroke-width="4"/>
          <rect x="-40" y="-116" width="80" height="22" rx="8" fill="${b.sec}" stroke="${b.stroke}" stroke-width="3.5"/>
          <circle cx="0" cy="-105" r="7" fill="#ff3f34"/>`;
      } else {
        // Ice Dragon & Final Fire Dragon!
        const wingLift = f === 1 || f === 2 ? -96 : -54;
        art = `
          <path d="M -26 -54 Q -74 ${wingLift} -76 -26 Q -52 -16 -28 -32 Z" fill="${b.sec}" stroke="${b.stroke}" stroke-width="3.5"/>
          <path d="M 26 -54 Q 74 ${wingLift} 76 -26 Q 52 -16 28 -32 Z" fill="${b.sec}" stroke="${b.stroke}" stroke-width="3.5"/>
          <ellipse cx="0" cy="-48" rx="44" ry="46" fill="${fillCol}" stroke="${b.stroke}" stroke-width="4"/>
          <ellipse cx="0" cy="-38" rx="26" ry="28" fill="${b.sec}" opacity="0.65"/>
          <polygon points="-24,-88 -38,-122 -10,-94" fill="${b.sec}" stroke="${b.stroke}" stroke-width="3"/>
          <polygon points="24,-88 38,-122 10,-94" fill="${b.sec}" stroke="${b.stroke}" stroke-width="3"/>`;
      }

      const face =
        f === 3 || f === 4
          ? `<path d="M -24 -60 L -10 -46 M -10 -60 L -24 -46 M 10 -60 L 24 -46 M 24 -60 L 10 -46" stroke="${b.stroke}" stroke-width="4" stroke-linecap="round"/>
             <circle cx="0" cy="-30" r="8" fill="#ff4757"/>`
          : `<circle cx="-18" cy="-54" r="9" fill="#ffffff"/><circle cx="-18" cy="-54" r="4.5" fill="${b.stroke}"/>
             <circle cx="18" cy="-54" r="9" fill="#ffffff"/><circle cx="18" cy="-54" r="4.5" fill="${b.stroke}"/>
             ${f === 2 ? `<ellipse cx="0" cy="-28" rx="16" ry="12" fill="#ff3f34" stroke="${b.stroke}" stroke-width="3"/>` : `<path d="M -16 -30 Q 0 -18 16 -30" stroke="${b.stroke}" stroke-width="4" fill="none" stroke-linecap="round"/>`}`;

      svg += `<g transform="translate(${ox}, 146) scale(${sx}, ${sy})">${art}${face}</g>`;
    }
    renderSvgToPng(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="160" viewBox="0 0 800 160">${svg}</svg>`, `enemies/boss_${b.id}.png`);
  }
}

// ============================================================================
// 4. ALL 15+ OBSTACLES, HAZARD INDICATORS & PUZZLE ELEMENTS
// ============================================================================
function generateObstaclesAndPowerUps() {
  // Crumbling platform (2 frames 64x64 => 128x64)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="64" viewBox="0 0 128 64">
      <g>
        <rect x="3" y="4" width="58" height="32" rx="8" fill="#b86f28" stroke="#3b1e06" stroke-width="3"/>
        <path d="M 20 5 L 28 20 L 22 35 M 44 5 L 38 22" stroke="#3b1e06" stroke-width="2.5" fill="none"/>
      </g>
      <g transform="translate(64, 4)">
        <rect x="4" y="6" width="24" height="24" rx="5" fill="#9c5a25" stroke="#3b1e06" stroke-width="2.5" transform="rotate(-10 16 18)"/>
        <rect x="34" y="8" width="24" height="24" rx="5" fill="#9c5a25" stroke="#3b1e06" stroke-width="2.5" transform="rotate(12 46 20)"/>
      </g>
    </svg>`,
    'tiles/tile_crumble.png'
  );

  // Vanishing magic platform (2 frames 64x64 => 128x64)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="64" viewBox="0 0 128 64">
      <rect x="4" y="8" width="56" height="28" rx="10" fill="#a55eea" stroke="#2f1654" stroke-width="3"/>
      <circle cx="32" cy="22" r="6" fill="#fff275"/>
      <rect x="68" y="8" width="56" height="28" rx="10" fill="rgba(165,94,234,0.22)" stroke="#fff275" stroke-width="3" stroke-dasharray="7 5"/>
    </svg>`,
    'tiles/tile_vanish.png'
  );

  // Rolling Boulder & Giant Snowball (64x64 each)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="28" fill="#7f8fa6" stroke="#2f3640" stroke-width="3.5"/>
      <path d="M 18 20 Q 28 14 38 22 M 22 44 Q 34 48 44 38" stroke="#57606f" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`,
    'tiles/boulder_roll.png'
  );
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="28" fill="#ffffff" stroke="#7ed6df" stroke-width="3.5"/>
      <circle cx="22" cy="22" r="7" fill="#dff9fb"/>
    </svg>`,
    'tiles/snowball_roll.png'
  );

  // Flame Jet Base + Flame Pillar (2 frames 48x112 => 96x112)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="32" viewBox="0 0 64 32">
      <rect x="6" y="8" width="52" height="22" rx="6" fill="#3d333d" stroke="#140c14" stroke-width="3"/>
      <rect x="16" y="2" width="32" height="10" rx="4" fill="#ff5252" stroke="#140c14" stroke-width="2"/>
    </svg>`,
    'tiles/flame_jet_base.png'
  );
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="112" viewBox="0 0 96 112">
      <g transform="translate(24, 108)">
        <path d="M -18 0 C -22 -45, -12 -85, 0 -102 C 12 -85, 22 -45, 18 0 Z" fill="#ff5252" stroke="#801100" stroke-width="2.5"/>
        <path d="M -10 0 C -12 -35, -6 -68, 0 -80 C 6 -68, 12 -35, 10 0 Z" fill="#ffd32a"/>
      </g>
      <g transform="translate(72, 108) scale(1.08, 0.94)">
        <path d="M -18 0 C -22 -45, -12 -85, 0 -104 C 12 -85, 22 -45, 18 0 Z" fill="#ff793f" stroke="#801100" stroke-width="2.5"/>
        <path d="M -10 0 C -12 -35, -6 -68, 0 -82 C 6 -68, 12 -35, 10 0 Z" fill="#fff275"/>
      </g>
    </svg>`,
    'tiles/flame_pillar.png'
  );

  // Water Current / Wind Zone / Quicksand / Slippery Ice / Breakable Ice / Rope Bridge / Spear Trap / Spring Pad / Falling Hazard
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="48" viewBox="0 0 64 48">
      <rect x="0" y="6" width="64" height="42" fill="rgba(0, 168, 255, 0.68)"/>
      <path d="M 8 18 Q 20 10 32 18 T 56 18 M 10 32 L 42 32 L 35 26 M 42 32 L 35 38" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`,
    'tiles/water_current.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <rect x="0" y="4" width="64" height="60" rx="6" fill="#e58e26"/>
      <path d="M 8 16 Q 32 26 56 16 M 14 34 Q 32 44 50 34" stroke="#fad390" stroke-width="4" fill="none" stroke-linecap="round"/>
    </svg>`,
    'tiles/quicksand_tile.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <rect x="2" y="2" width="60" height="60" rx="8" fill="#7ed6df" stroke="#103c54" stroke-width="3"/>
      <path d="M 10 14 L 26 8 M 16 32 L 48 16 M 32 48 L 52 38" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
    'tiles/ice_slippery.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="64" viewBox="0 0 128 64">
      <rect x="3" y="4" width="58" height="28" rx="6" fill="#c7ecee" stroke="#103c54" stroke-width="2.5"/>
      <path d="M 22 6 L 34 20 L 28 30" stroke="#103c54" stroke-width="2" fill="none"/>
      <g transform="translate(64, 4)">
        <polygon points="4,4 28,6 22,26 6,22" fill="#dff9fb" stroke="#103c54" stroke-width="2"/>
        <polygon points="34,6 58,4 54,26 38,24" fill="#dff9fb" stroke="#103c54" stroke-width="2"/>
      </g>
    </svg>`,
    'tiles/ice_breakable.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="28" viewBox="0 0 64 28">
      <line x1="0" y1="6" x2="64" y2="6" stroke="#8c521e" stroke-width="3.5"/>
      <rect x="4" y="10" width="24" height="14" rx="4" fill="#c97e38" stroke="#3b1e06" stroke-width="2.2"/>
      <rect x="36" y="10" width="24" height="14" rx="4" fill="#c97e38" stroke="#3b1e06" stroke-width="2.2"/>
    </svg>`,
    'tiles/rope_bridge.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="80" viewBox="0 0 96 80">
      <g transform="translate(24, 78)">
        <rect x="-14" y="-10" width="28" height="10" rx="3" fill="#4b382a" stroke="#1e140c" stroke-width="2"/>
        <polygon points="-5,-10 0,-22 5,-10" fill="#ffd32a"/>
      </g>
      <g transform="translate(72, 78)">
        <rect x="-4" y="-54" width="8" height="50" fill="#8c521e" stroke="#1e140c" stroke-width="2"/>
        <polygon points="-10,-50 0,-74 10,-50" fill="#dfe4ea" stroke="#1e140c" stroke-width="2.2"/>
        <rect x="-14" y="-10" width="28" height="10" rx="3" fill="#4b382a" stroke="#1e140c" stroke-width="2"/>
      </g>
    </svg>`,
    'tiles/spear_trap.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="48" viewBox="0 0 128 48">
      <g transform="translate(32, 46)">
        <rect x="-18" y="-8" width="36" height="8" rx="3" fill="#57606f"/>
        <path d="M -14 -8 L 14 -14 L -14 -20 L 14 -26" stroke="#dfe4ea" stroke-width="4" fill="none"/>
        <rect x="-24" y="-34" width="48" height="10" rx="5" fill="#2ed573" stroke="#144524" stroke-width="2.5"/>
      </g>
      <g transform="translate(96, 46)">
        <rect x="-18" y="-8" width="36" height="8" rx="3" fill="#57606f"/>
        <path d="M -14 -8 L 14 -18 L -14 -28 L 14 -38" stroke="#dfe4ea" stroke-width="4" fill="none"/>
        <rect x="-24" y="-45" width="48" height="10" rx="5" fill="#7bed9f" stroke="#144524" stroke-width="2.5"/>
      </g>
    </svg>`,
    'tiles/spring_pad.png'
  );

  // Falling Stalactite / Icicle / Lava Rock (3 frames of 48x64 => 144x64)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="64" viewBox="0 0 144 64">
      <polygon points="8,4 40,4 24,58" fill="#8c7ae6" stroke="#2f2659" stroke-width="2.5"/>
      <polygon points="56,4 88,4 72,58" fill="#7ed6df" stroke="#103c54" stroke-width="2.5"/>
      <polygon points="104,4 136,4 120,58" fill="#ff5252" stroke="#4a0a0a" stroke-width="2.5"/>
    </svg>`,
    'tiles/falling_hazard.png'
  );

  // Danger Warning Sign (!), Puzzle Switch & Gate
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <polygon points="20,3 37,35 3,35" fill="#ffd32a" stroke="#c0392b" stroke-width="3" stroke-linejoin="round"/>
      <text x="20" y="31" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="21" font-weight="900" fill="#c0392b">!</text>
    </svg>`,
    'tiles/danger_sign.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="48" viewBox="0 0 112 48">
      <g transform="translate(28, 44)">
        <rect x="-18" y="-22" width="36" height="14" rx="6" fill="#ff4757" stroke="#4a0a0a" stroke-width="2.5"/>
        <rect x="-24" y="-10" width="48" height="10" rx="4" fill="#57606f" stroke="#1e272e" stroke-width="2.5"/>
      </g>
      <g transform="translate(84, 44)">
        <rect x="-18" y="-14" width="36" height="8" rx="4" fill="#2ed573" stroke="#144524" stroke-width="2.5"/>
        <rect x="-24" y="-10" width="48" height="10" rx="4" fill="#57606f" stroke="#1e272e" stroke-width="2.5"/>
      </g>
    </svg>`,
    'tiles/puzzle_switch.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="128" viewBox="0 0 48 128">
      <rect x="6" y="4" width="36" height="120" rx="8" fill="#d9893b" stroke="#3b1d04" stroke-width="3.5"/>
      <circle cx="24" cy="64" r="10" fill="#ffd32a" stroke="#3b1d04" stroke-width="2.5"/>
    </svg>`,
    'tiles/puzzle_gate.png'
  );

  // 6 Power-Ups (56x56 each)
  const powerUps = [
    {
      key: 'powerup_shield',
      bg: '#48dbfb',
      inner: `<path d="M 28 11 L 43 17 V 29 C 43 38 36 44 28 47 C 20 44 13 38 13 29 V 17 Z" fill="#ffffff" stroke="#084c61" stroke-width="2.5"/>`
    },
    {
      key: 'powerup_super_jump',
      bg: '#2ed573',
      inner: `<path d="M 28 10 L 41 25 H 33 V 44 H 23 V 25 H 15 Z" fill="#ffffff" stroke="#144524" stroke-width="2.5" stroke-linejoin="round"/>`
    },
    {
      key: 'powerup_magnet',
      bg: '#ff4757',
      inner: `<path d="M 17 15 V 30 A 11 11 0 0 0 39 30 V 15" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>`
    },
    {
      key: 'powerup_speed',
      bg: '#ffa502',
      inner: `<polygon points="31,9 16,30 27,30 24,47 41,25 30,25" fill="#fff275" stroke="#5c3800" stroke-width="2.2" stroke-linejoin="round"/>`
    },
    {
      key: 'powerup_extra_heart',
      bg: '#ff6b81',
      inner: `<path d="M 28 43 C 16 34 12 26 12 20 C 12 15 16 12 21 12 C 24 12 27 14 28 17 C 29 14 32 12 35 12 C 40 12 44 15 44 20 C 44 26 40 34 28 43 Z" fill="#ffffff" stroke="#5c0b16" stroke-width="2.2"/>`
    },
    {
      key: 'powerup_star_power',
      bg: '#a55eea',
      inner: `<polygon points="28,10 33,21 45,22 36,30 39,42 28,36 17,42 20,30 11,22 23,21" fill="#ffd32a" stroke="#3b1d04" stroke-width="2.2" stroke-linejoin="round"/>`
    }
  ];

  for (const p of powerUps) {
    renderSvgToPng(
      `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r="25" fill="${p.bg}" stroke="#ffffff" stroke-width="3.5"/>
        ${p.inner}
      </svg>`,
      `items/${p.key}.png`
    );
  }

  // Butterfly animated sheet (2 frames 36x36 => 72x36) & Falling Leaf (24x24)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="36" viewBox="0 0 72 36">
      <g transform="translate(18, 18)">
        <ellipse cx="-7" cy="-4" rx="8" ry="10" fill="#ff9ff3" stroke="#5f27cd" stroke-width="1.5"/>
        <ellipse cx="7" cy="-4" rx="8" ry="10" fill="#ff9ff3" stroke="#5f27cd" stroke-width="1.5"/>
        <rect x="-1.5" y="-8" width="3" height="16" rx="1.5" fill="#2d1447"/>
      </g>
      <g transform="translate(54, 18)">
        <ellipse cx="-3" cy="-4" rx="3.5" ry="10" fill="#feca57" stroke="#5f27cd" stroke-width="1.5"/>
        <ellipse cx="3" cy="-4" rx="3.5" ry="10" fill="#feca57" stroke="#5f27cd" stroke-width="1.5"/>
        <rect x="-1.5" y="-8" width="3" height="16" rx="1.5" fill="#2d1447"/>
      </g>
    </svg>`,
    'items/butterfly_sheet.png'
  );

  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
      <path d="M 3 20 Q 4 4 21 4 Q 19 19 3 20 Z" fill="#7bed9f" stroke="#1e5c0a" stroke-width="1.8"/>
      <path d="M 4 19 L 18 6" stroke="#1e5c0a" stroke-width="1.5"/>
    </svg>`,
    'items/leaf_particle.png'
  );

  // Upgraded Main Logo: PETUALANGAN SI KIKO — ADVENTURE WORLD (680x225)
  renderSvgToPng(
    `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="225" viewBox="0 0 680 225">
      <defs>
        <linearGradient id="woodG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c47d38"/><stop offset="55%" stop-color="#8c521e"/><stop offset="100%" stop-color="#59300d"/>
        </linearGradient>
        <linearGradient id="goldG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff68f"/><stop offset="55%" stop-color="#ffb800"/><stop offset="100%" stop-color="#e05a00"/>
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="76" rx="44" ry="22" transform="rotate(-24 64 76)" fill="#4cd137" stroke="#1c4711" stroke-width="3"/>
      <ellipse cx="56" cy="126" rx="40" ry="20" transform="rotate(18 56 126)" fill="#44bd32" stroke="#1c4711" stroke-width="3"/>
      <ellipse cx="616" cy="76" rx="44" ry="22" transform="rotate(24 616 76)" fill="#4cd137" stroke="#1c4711" stroke-width="3"/>
      <ellipse cx="624" cy="126" rx="40" ry="20" transform="rotate(-18 624 126)" fill="#44bd32" stroke="#1c4711" stroke-width="3"/>
      <rect x="62" y="18" width="556" height="172" rx="34" fill="url(#woodG)" stroke="#331a06" stroke-width="6"/>
      <rect x="76" y="30" width="528" height="148" rx="24" fill="none" stroke="#dfa05b" stroke-width="3" opacity="0.6"/>
      <text x="340" y="76" text-anchor="middle" font-family="Fredoka, Nunito, Arial Black, sans-serif" font-weight="900" font-size="36" letter-spacing="2" fill="url(#goldG)" stroke="#3b1d04" stroke-width="7" paint-order="stroke">PETUALANGAN</text>
      <text x="340" y="140" text-anchor="middle" font-family="Fredoka, Nunito, Arial Black, sans-serif" font-weight="900" font-size="64" letter-spacing="3" fill="url(#goldG)" stroke="#3b1d04" stroke-width="9" paint-order="stroke">SI KIKO</text>
      <rect x="175" y="158" width="330" height="44" rx="22" fill="#1fb5ad" stroke="#0d4a47" stroke-width="4"/>
      <text x="340" y="187" text-anchor="middle" font-family="Fredoka, Nunito, Arial Black, sans-serif" font-weight="900" font-size="22" letter-spacing="2" fill="#ffffff" stroke="#0d4a47" stroke-width="4" paint-order="stroke">★ ADVENTURE WORLD ★</text>
    </svg>`,
    'ui/logo_adventure.png'
  );
}

console.log('Generating Adventure World 50-Level Mega Upgrade PNG assets...');
generateUpgradedKikoAndFox();
generateTenEnemies();
generateFiveBosses();
generateObstaclesAndPowerUps();
console.log('Mega Upgrade assets generated cleanly without removing any existing files!');
