#!/usr/bin/env node
/**
 * Zero-dependency Realistic Poster Mockup Exporter (Node 22+)
 *
 * Places a rendered poster PNG/JPG/WebP or HTML poster artboard (#poster) into
 * photorealistic CSS/SVG presentation scenes via headless Chrome/Edge over CDP:
 *   - gallery      (2000x1500) Warm plaster wall, brushed-obsidian frame, archival mat, track light
 *   - phone-story  (1200x1800) Dark studio backdrop, matte-titanium smartphone bezel (--safe-zones guides)
 *   - street       (2000x1400) Dark architectural concrete wall, angled wheatpaste perspective
 *   - all                      Render all three mockup scenes
 *
 * Usage:
 *   node scripts/export-mockup.mjs <poster.png|poster.html> [--scene gallery|phone-story|street|all] [--safe-zones] [--out-dir mockups/] [--scale 1] [--browser <path>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  CDPClient,
  escapeHtml,
  findBrowser,
  launchBrowser,
  waitForPosterReady,
} from './_cdp.mjs';

const SUPPORTED_SCENES = ['gallery', 'phone-story', 'street'];
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const HTML_EXTS = new Set(['.html', '.htm']);

const SCENE_DIMS = {
  gallery: { width: 2000, height: 1500 },
  'phone-story': { width: 1200, height: 1800 },
  street: { width: 2000, height: 1400 },
};

function parseArgs(argv) {
  const args = {
    input: null,
    scene: 'gallery',
    safeZones: false,
    outDir: null,
    scale: 1,
    browser: process.env.CHROME_PATH || null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--scene') args.scene = String(argv[++i] || '').toLowerCase();
    else if (a === '--safe-zones') args.safeZones = true;
    else if (a === '--out-dir' || a === '-o') args.outDir = argv[++i];
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--browser') args.browser = argv[++i];
    else if (!a.startsWith('-') && !args.input) args.input = a;
  }
  return args;
}

function formatPlaqueTitle(baseName) {
  return baseName
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function buildGalleryHtml({ posterUrl, title }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)} — Gallery Mockup</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 2000px;
      height: 1500px;
      overflow: hidden;
      background: #EAE6DF;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .scene {
      position: relative;
      width: 2000px;
      height: 1500px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding-bottom: 68px;
      background:
        radial-gradient(ellipse 68% 58% at 50% 24%, rgba(255, 251, 244, 0.78) 0%, rgba(234, 230, 223, 0.08) 58%, rgba(164, 155, 142, 0.34) 100%),
        linear-gradient(180deg, #EEEBE4 0%, #E7E2DA 72%, #DDD7CE 88%, #CBC4B8 100%);
    }
    /* Subtle plaster grain texture */
    .grain {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0.22;
      pointer-events: none;
      mix-blend-mode: multiply;
    }
    /* Overhead soft museum spotlight cone */
    .spotlight {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(ellipse 52% 62% at 50% 8%, rgba(255, 250, 238, 0.62) 0%, rgba(255, 249, 235, 0.14) 48%, rgba(255, 249, 235, 0) 76%),
        conic-gradient(from 180deg at 50% -18%, rgba(255, 252, 244, 0) 318deg, rgba(255, 250, 236, 0.22) 346deg, rgba(255, 252, 244, 0.32) 360deg, rgba(255, 250, 236, 0.22) 14deg, rgba(255, 252, 244, 0) 42deg);
    }
    /* Subtle ceiling track rail shadow hint */
    .ceiling-shadow {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 84px;
      background: linear-gradient(180deg, rgba(112, 102, 88, 0.14) 0%, rgba(112, 102, 88, 0) 100%);
      pointer-events: none;
    }
    /* Subtle gallery baseboard */
    .baseboard {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 92px;
      background: linear-gradient(180deg, #E2DDD4 0%, #D9D3C9 14%, #CFC8BC 100%);
      border-top: 1px solid rgba(110, 102, 90, 0.22);
      box-shadow: inset 0 6px 14px rgba(255, 255, 255, 0.32);
    }
    .baseboard::before {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: -12px;
      height: 12px;
      background: linear-gradient(180deg, rgba(84, 76, 66, 0) 0%, rgba(84, 76, 66, 0.16) 100%);
    }
    .hang-group {
      position: relative;
      display: inline-flex;
      align-items: flex-end;
      justify-content: center;
      z-index: 2;
    }
    /* Brushed-obsidian wood/aluminum frame (22px) */
    .frame {
      position: relative;
      padding: 22px;
      background:
        linear-gradient(135deg, #2B2D31 0%, #16171A 38%, #0E0F12 68%, #222428 100%);
      border-radius: 2px;
      box-shadow:
        0 2px 4px rgba(26, 22, 17, 0.28),
        0 14px 24px rgba(38, 32, 24, 0.24),
        0 38px 66px rgba(38, 32, 24, 0.22),
        18px 68px 110px rgba(36, 30, 22, 0.16),
        inset 0 1px 0 rgba(255, 255, 255, 0.22),
        inset 0 -1px 0 rgba(0, 0, 0, 0.65),
        inset 1px 0 0 rgba(255, 255, 255, 0.1),
        inset -1px 0 0 rgba(0, 0, 0, 0.5);
    }
    /* Subtle inner anodized lip */
    .frame::after {
      content: '';
      position: absolute;
      inset: 20px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      pointer-events: none;
    }
    /* Crisp warm archival mat board (56px) */
    .mat {
      position: relative;
      padding: 56px;
      background:
        linear-gradient(160deg, #FBF9F5 0%, #F5F2EB 65%, #EFECE3 100%);
      box-shadow:
        inset 0 4px 10px rgba(0, 0, 0, 0.18),
        inset 2px 0 6px rgba(0, 0, 0, 0.08),
        inset 0 -1px 0 rgba(255, 255, 255, 0.8);
    }
    /* Inner bevel cutout holding poster */
    .window {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #E2DDD3;
      box-shadow:
        inset 0 2px 5px rgba(26, 22, 17, 0.26),
        inset 0 0 0 2px #EBE6DC,
        inset 0 0 0 3px rgba(100, 92, 80, 0.28);
      padding: 3px;
    }
    .window img {
      display: block;
      width: auto;
      height: auto;
      max-width: 1120px;
      max-height: 820px;
      object-fit: contain;
    }
    /* Museum glass whisper reflection */
    .glass-sheen {
      position: absolute;
      inset: 22px;
      pointer-events: none;
      background: linear-gradient(
        118deg,
        rgba(255, 255, 255, 0.10) 0%,
        rgba(255, 255, 255, 0.03) 22%,
        rgba(255, 255, 255, 0) 36%,
        rgba(255, 255, 255, 0) 74%,
        rgba(255, 255, 255, 0.04) 100%
      );
    }
    /* Tiny subtle gallery caption plaque bottom-right */
    .plaque {
      position: absolute;
      left: calc(100% + 44px);
      bottom: 8px;
      width: 184px;
      padding: 12px 14px;
      background: linear-gradient(180deg, #FAF8F4 0%, #F1EDE5 100%);
      border: 1px solid rgba(112, 102, 88, 0.18);
      box-shadow:
        0 4px 10px rgba(42, 36, 28, 0.14),
        0 1px 2px rgba(42, 36, 28, 0.12);
      color: #2B2824;
    }
    .plaque-title {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.09em;
      line-height: 1.3;
      color: #1F1C18;
      margin-bottom: 4px;
      word-break: break-word;
    }
    .plaque-meta {
      font-size: 9.5px;
      line-height: 1.45;
      color: #6B645B;
      letter-spacing: 0.03em;
    }
    .plaque-rule {
      width: 24px;
      height: 1px;
      background: rgba(43, 40, 36, 0.28);
      margin: 6px 0;
    }
  </style>
</head>
<body>
  <main class="scene">
    <svg class="grain" viewBox="0 0 2000 1500" preserveAspectRatio="none" aria-hidden="true">
      <filter id="plasterNoise">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="2000" height="1500" filter="url(#plasterNoise)" opacity="0.55" />
    </svg>
    <div class="ceiling-shadow"></div>
    <div class="spotlight"></div>
    <div class="hang-group">
      <div class="frame">
        <div class="mat">
          <div class="window">
            <img src="${escapeHtml(posterUrl)}" alt="${escapeHtml(title)}" />
          </div>
        </div>
        <div class="glass-sheen"></div>
      </div>
      <aside class="plaque" aria-hidden="true">
        <div class="plaque-title">${escapeHtml(title)}</div>
        <div class="plaque-rule"></div>
        <div class="plaque-meta">Archival pigment print<br />Edition of 25 · Framed proof</div>
      </aside>
    </div>
    <div class="baseboard"></div>
  </main>
</body>
</html>`;
}

function buildPhoneStoryHtml({ posterUrl, title, safeZones }) {
  const safeZoneOverlay = safeZones
    ? `
      <div class="safe-zones" aria-hidden="true">
        <div class="sz-top">
          <span class="sz-label">TOP UI SAFE ZONE (180px)</span>
        </div>
        <div class="sz-rail">
          <div class="rail-avatar"></div>
          <div class="rail-btn"><span class="rail-icon heart"></span><span class="rail-line"></span></div>
          <div class="rail-btn"><span class="rail-icon bubble"></span><span class="rail-line short"></span></div>
          <div class="rail-btn"><span class="rail-icon share"></span><span class="rail-line short"></span></div>
          <div class="rail-btn"><span class="rail-icon disc"></span></div>
        </div>
        <div class="sz-bottom">
          <span class="sz-label">BOTTOM CTA / CAPTION ZONE (240px)</span>
        </div>
      </div>`
    : '';

  const legendFooter = safeZones
    ? `
      <footer class="legend">
        <div class="legend-item">
          <span class="swatch swatch-zone"></span>
          <span>Top UI <strong>180px</strong> (9.4%)</span>
        </div>
        <div class="legend-item">
          <span class="swatch swatch-zone"></span>
          <span>Bottom CTA / Caption <strong>240px</strong> (12.5%)</span>
        </div>
        <div class="legend-item">
          <span class="swatch swatch-rail"></span>
          <span>Right Action Rail (IG / TikTok / Shorts)</span>
        </div>
      </footer>`
    : `
      <footer class="legend subtle">
        <span>9:16 VERTICAL STORY PREVIEW · ${escapeHtml(title)}</span>
      </footer>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)} — Phone Story Mockup</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1200px;
      height: 1800px;
      overflow: hidden;
      background: #0A0C12;
      color: #EEF1F7;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .scene {
      position: relative;
      width: 1200px;
      height: 1800px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 44px;
      background:
        radial-gradient(ellipse 60% 42% at 50% 46%, rgba(84, 108, 152, 0.22) 0%, rgba(28, 36, 54, 0.14) 44%, rgba(10, 12, 18, 0) 76%),
        radial-gradient(circle at 50% 100%, rgba(255, 255, 255, 0.03) 0%, rgba(10, 12, 18, 0) 50%),
        #0A0C12;
    }
    /* Subtle studio floor glow under phone */
    .ambient-floor {
      position: absolute;
      bottom: 240px;
      left: 50%;
      width: 620px;
      height: 140px;
      transform: translateX(-50%);
      background: radial-gradient(ellipse at center, rgba(110, 140, 200, 0.18) 0%, rgba(10, 12, 18, 0) 70%);
      filter: blur(22px);
      pointer-events: none;
    }
    /* Realistic matte-titanium chassis scaled up cleanly */
    .phone-rig {
      position: relative;
      transform: scale(1.18);
      transform-origin: center center;
      margin: 92px 0;
      z-index: 2;
    }
    /* Side hardware buttons */
    .btn-silent, .btn-vol-up, .btn-vol-down, .btn-power {
      position: absolute;
      background: linear-gradient(180deg, #525864 0%, #2B2F37 55%, #464C56 100%);
      border-radius: 3px;
    }
    .btn-silent { left: -4px; top: 170px; width: 4px; height: 34px; }
    .btn-vol-up { left: -4px; top: 226px; width: 4px; height: 64px; }
    .btn-vol-down { left: -4px; top: 304px; width: 4px; height: 64px; }
    .btn-power { right: -4px; top: 256px; width: 4px; height: 92px; }

    .chassis {
      position: relative;
      padding: 15px;
      border-radius: 66px;
      background: linear-gradient(145deg, #4A505C 0%, #23272E 28%, #181B21 56%, #3A404B 84%, #525865 100%);
      box-shadow:
        0 40px 100px rgba(0, 0, 0, 0.72),
        0 18px 40px rgba(0, 0, 0, 0.55),
        inset 0 1px 1px rgba(255, 255, 255, 0.42),
        inset 0 -1px 2px rgba(0, 0, 0, 0.7),
        0 0 0 1.5px rgba(255, 255, 255, 0.14);
    }
    .bezel {
      position: relative;
      padding: 9px;
      border-radius: 53px;
      background: #06070A;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
    }
    .screen {
      position: relative;
      width: 504px;
      height: 896px;
      border-radius: 45px;
      overflow: hidden;
      background: #07080B;
    }
    .screen img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center;
      display: block;
    }
    /* Dynamic Island pill */
    .island {
      position: absolute;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      width: 124px;
      height: 34px;
      border-radius: 999px;
      background: #030406;
      z-index: 20;
      box-shadow:
        0 1px 3px rgba(0, 0, 0, 0.45),
        inset 0 0 0 1px rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding-right: 11px;
    }
    .camera-lens {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #24406B 0%, #0D1422 52%, #04060A 100%);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
    }
    /* Home indicator bar */
    .home-bar {
      position: absolute;
      bottom: 9px;
      left: 50%;
      transform: translateX(-50%);
      width: 146px;
      height: 5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.72);
      z-index: 20;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    }
    /* Subtle screen glass sheen */
    .screen-glare {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 18;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.08) 0%,
        rgba(255, 255, 255, 0.01) 26%,
        rgba(255, 255, 255, 0) 42%
      );
    }

    /* Optional IG / TikTok / Shorts Safe-Zone Overlay */
    .safe-zones {
      position: absolute;
      inset: 0;
      z-index: 15;
      pointer-events: none;
    }
    .sz-top {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 9.375%; /* 180 / 1920 */
      background: rgba(239, 68, 68, 0.24);
      border-bottom: 1.5px dashed rgba(255, 118, 118, 0.95);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 7px;
    }
    .sz-bottom {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 12.5%; /* 240 / 1920 */
      background: rgba(239, 68, 68, 0.24);
      border-top: 1.5px dashed rgba(255, 118, 118, 0.95);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 10px;
    }
    .sz-label {
      font-family: ui-monospace, 'Cascadia Mono', 'JetBrains Mono', monospace;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #FFFFFF;
      background: rgba(127, 29, 29, 0.78);
      padding: 3px 7px;
      border-radius: 3px;
      border: 1px solid rgba(255, 160, 160, 0.45);
      white-space: nowrap;
    }
    /* Right-edge action button rail silhouette */
    .sz-rail {
      position: absolute;
      right: 10px;
      bottom: calc(12.5% + 16px);
      width: 48px;
      padding: 10px 0;
      border-radius: 24px;
      background: rgba(15, 23, 42, 0.34);
      border: 1px dashed rgba(255, 255, 255, 0.52);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }
    .rail-avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.85);
      background: rgba(255, 255, 255, 0.22);
    }
    .rail-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .rail-icon {
      display: block;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.28);
      border: 1.2px solid rgba(255, 255, 255, 0.72);
    }
    .rail-icon.disc {
      width: 24px;
      height: 24px;
      background: radial-gradient(circle, rgba(255,255,255,0.65) 0 28%, rgba(255,255,255,0.18) 29% 100%);
    }
    .rail-line {
      width: 22px;
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.58);
    }
    .rail-line.short { width: 16px; }

    /* Clean legend footer below phone */
    .legend {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 28px;
      padding: 16px 28px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.11);
      font-family: ui-monospace, 'Cascadia Mono', 'JetBrains Mono', monospace;
      font-size: 14px;
      letter-spacing: 0.04em;
      color: #C7CFDF;
      margin-top: 24px;
    }
    .legend.subtle {
      letter-spacing: 0.14em;
      color: #7D879B;
      background: transparent;
      border-color: transparent;
    }
    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: 9px;
    }
    .legend-item strong { color: #FFFFFF; }
    .swatch {
      display: inline-block;
      width: 14px;
      height: 14px;
      border-radius: 3px;
    }
    .swatch-zone {
      background: rgba(239, 68, 68, 0.36);
      border: 1.5px dashed rgba(255, 118, 118, 0.95);
    }
    .swatch-rail {
      background: rgba(255, 255, 255, 0.14);
      border: 1.5px dashed rgba(255, 255, 255, 0.65);
    }
  </style>
</head>
<body>
  <main class="scene">
    <div class="ambient-floor"></div>
    <div class="phone-rig">
      <div class="btn-silent"></div>
      <div class="btn-vol-up"></div>
      <div class="btn-vol-down"></div>
      <div class="btn-power"></div>
      <div class="chassis">
        <div class="bezel">
          <div class="screen">
            <img src="${escapeHtml(posterUrl)}" alt="${escapeHtml(title)}" />
            ${safeZoneOverlay}
            <div class="island"><span class="camera-lens"></span></div>
            <div class="home-bar"></div>
            <div class="screen-glare"></div>
          </div>
        </div>
      </div>
    </div>
    ${legendFooter}
  </main>
</body>
</html>`;
}

function buildStreetHtml({ posterUrl, title }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)} — Street Concrete Mockup</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 2000px;
      height: 1400px;
      overflow: hidden;
      background: #171A1F;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .scene {
      position: relative;
      width: 2000px;
      height: 1400px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background:
        /* Overhead sodium warm key + cool metro ambient */
        radial-gradient(ellipse 56% 52% at 38% 12%, rgba(255, 198, 130, 0.22) 0%, rgba(255, 178, 102, 0.05) 45%, rgba(0, 0, 0, 0) 76%),
        radial-gradient(ellipse 64% 60% at 80% 72%, rgba(92, 128, 168, 0.16) 0%, rgba(0, 0, 0, 0) 70%),
        linear-gradient(170deg, #2B2F36 0%, #20242A 44%, #16191E 82%, #0F1216 100%);
    }
    /* Architectural concrete formwork panels & seams */
    .concrete-panels {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(90deg, transparent 0, transparent 498px, rgba(0, 0, 0, 0.34) 498px, rgba(0, 0, 0, 0.34) 500px, rgba(255, 255, 255, 0.04) 500px, rgba(255, 255, 255, 0.04) 502px, transparent 502px),
        linear-gradient(180deg, transparent 0, transparent 698px, rgba(0, 0, 0, 0.32) 698px, rgba(0, 0, 0, 0.32) 700px, rgba(255, 255, 255, 0.035) 700px, rgba(255, 255, 255, 0.035) 702px, transparent 702px);
      background-size: 502px 702px;
      opacity: 0.9;
    }
    /* Concrete form-tie dimples */
    .tie-holes {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-image:
        radial-gradient(circle at 120px 160px, rgba(8, 10, 12, 0.48) 0 4px, rgba(255, 255, 255, 0.05) 5px, transparent 7px),
        radial-gradient(circle at 380px 160px, rgba(8, 10, 12, 0.48) 0 4px, rgba(255, 255, 255, 0.05) 5px, transparent 7px),
        radial-gradient(circle at 120px 540px, rgba(8, 10, 12, 0.48) 0 4px, rgba(255, 255, 255, 0.05) 5px, transparent 7px),
        radial-gradient(circle at 380px 540px, rgba(8, 10, 12, 0.48) 0 4px, rgba(255, 255, 255, 0.05) 5px, transparent 7px);
      background-size: 502px 702px;
      opacity: 0.72;
    }
    .noise-layer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0.32;
      mix-blend-mode: overlay;
      pointer-events: none;
    }
    /* Soft vignette framing */
    .vignette {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(ellipse 74% 76% at 48% 46%, rgba(0, 0, 0, 0) 40%, rgba(4, 6, 9, 0.62) 100%),
        linear-gradient(180deg, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0) 18%, rgba(0, 0, 0, 0) 76%, rgba(0, 0, 0, 0.56) 100%);
      z-index: 6;
    }
    /* Subtle poster stage with 3D perspective */
    .stage {
      position: relative;
      z-index: 3;
      transform: perspective(1800px) rotateY(-6deg) rotateX(2deg);
      transform-style: preserve-3d;
    }
    /* Grounded contact shadow behind wheatpasted poster */
    .contact-shadow {
      position: absolute;
      inset: 8px -18px -22px 26px;
      background: rgba(0, 0, 0, 0.62);
      filter: blur(26px);
      transform: translateZ(-28px);
      pointer-events: none;
    }
    .poster-sheet {
      position: relative;
      display: inline-block;
      background: #E8E4DC;
      padding: 0;
      box-shadow:
        2px 2px 0 rgba(214, 210, 200, 0.32),
        10px 14px 28px rgba(0, 0, 0, 0.52),
        28px 34px 72px rgba(0, 0, 0, 0.44);
      overflow: hidden;
    }
    .poster-sheet img {
      display: block;
      width: auto;
      height: auto;
      max-width: 820px;
      max-height: 980px;
      object-fit: contain;
      filter: contrast(0.97) brightness(0.94) saturate(0.95);
    }
    /* Matte wheatpaste sheen & gentle pasted-paper ripples */
    .wheatpaste-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(128deg, rgba(255, 224, 184, 0.14) 0%, rgba(255, 255, 255, 0.03) 28%, rgba(0, 0, 0, 0.06) 58%, rgba(0, 0, 0, 0.18) 100%),
        repeating-linear-gradient(
          92deg,
          rgba(255, 255, 255, 0.018) 0px,
          rgba(255, 255, 255, 0.018) 2px,
          rgba(0, 0, 0, 0.02) 14px,
          rgba(255, 255, 255, 0.012) 28px
        );
      mix-blend-mode: soft-light;
    }
    .paper-texture {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0.16;
      mix-blend-mode: multiply;
      pointer-events: none;
    }
    /* Subtle dampness edge shadow at bottom of pasted paper */
    .paste-edges {
      position: absolute;
      inset: 0;
      pointer-events: none;
      box-shadow:
        inset 0 0 28px rgba(0, 0, 0, 0.14),
        inset 0 -36px 56px rgba(10, 12, 16, 0.16),
        inset 0 1px 0 rgba(255, 240, 220, 0.22);
    }
    /* Ambient sodium light flare at top-left */
    .lamp-wash {
      position: absolute;
      top: -120px;
      left: 18%;
      width: 900px;
      height: 520px;
      border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(255, 198, 126, 0.18) 0%, rgba(255, 178, 96, 0.04) 55%, transparent 78%);
      filter: blur(20px);
      pointer-events: none;
      z-index: 5;
    }
  </style>
</head>
<body>
  <main class="scene">
    <div class="concrete-panels"></div>
    <div class="tie-holes"></div>
    <svg class="noise-layer" viewBox="0 0 2000 1400" preserveAspectRatio="none" aria-hidden="true">
      <filter id="concreteNoise">
        <feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves="4" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="2000" height="1400" filter="url(#concreteNoise)" />
    </svg>
    <div class="stage">
      <div class="contact-shadow"></div>
      <div class="poster-sheet">
        <img src="${escapeHtml(posterUrl)}" alt="${escapeHtml(title)}" />
        <div class="wheatpaste-sheen"></div>
        <svg class="paper-texture" viewBox="0 0 1000 1200" preserveAspectRatio="none" aria-hidden="true">
          <filter id="pastePaper">
            <feTurbulence type="fractalNoise" baseFrequency="0.035 0.015" numOctaves="3" seed="11" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1000" height="1200" filter="url(#pastePaper)" />
        </svg>
        <div class="paste-edges"></div>
      </div>
    </div>
    <div class="lamp-wash"></div>
    <div class="vignette"></div>
  </main>
</body>
</html>`;
}

function buildSceneHtml(scene, opts) {
  if (scene === 'gallery') return buildGalleryHtml(opts);
  if (scene === 'phone-story') return buildPhoneStoryHtml(opts);
  if (scene === 'street') return buildStreetHtml(opts);
  throw new Error(`Unsupported scene: ${scene}`);
}

async function renderHtmlPosterToPng(cdp, htmlPath, outPngPath) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1400,
    height: 2200,
    deviceScaleFactor: 1,
    mobile: false,
  });

  const loadDone = cdp.once('Page.loadEventFired');
  await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href });
  await loadDone;

  await waitForPosterReady(cdp, 12000);

  const measure = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(() => {
      const el = document.querySelector('#poster') || document.body;
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: Math.round(rect.width), height: Math.round(rect.height) };
    })()`,
  });

  const box = measure.result.value;
  if (!box || !box.width || !box.height) {
    throw new Error('Could not measure #poster dimensions in HTML input.');
  }

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: box.width,
    height: box.height,
    deviceScaleFactor: 2,
    mobile: false,
  });

  const remeasure = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const el = document.querySelector('#poster') || document.body;
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: Math.round(rect.width), height: Math.round(rect.height) };
    })()`,
  });
  const finalBox = remeasure.result.value;

  const shot = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    clip: { x: finalBox.x, y: finalBox.y, width: finalBox.width, height: finalBox.height, scale: 1 },
  });
  fs.writeFileSync(outPngPath, Buffer.from(shot.data, 'base64'));
}

async function exportMockup() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error(
      'Usage: node scripts/export-mockup.mjs <poster.png|poster.html> [--scene gallery|phone-story|street|all] [--safe-zones] [--out-dir mockups/] [--scale 1] [--browser <path>]'
    );
    process.exit(1);
  }

  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const ext = path.extname(inputPath).toLowerCase();
  if (!IMAGE_EXTS.has(ext) && !HTML_EXTS.has(ext)) {
    console.error(
      `Unsupported input format "${ext}". Pass a .png, .jpg, .jpeg, .webp, or .html poster file.`
    );
    process.exit(1);
  }

  const scenesToRender = args.scene === 'all' ? SUPPORTED_SCENES : [args.scene];
  if (scenesToRender.some((s) => !SUPPORTED_SCENES.includes(s))) {
    console.error(
      `Invalid --scene "${args.scene}". Use one of: ${SUPPORTED_SCENES.join(', ')}, all.`
    );
    process.exit(1);
  }

  if (!Number.isFinite(args.scale) || args.scale <= 0) {
    console.error(`Invalid --scale "${args.scale}". Must be a positive number.`);
    process.exit(1);
  }

  const baseName = path.basename(inputPath, path.extname(inputPath));
  const outDir = args.outDir
    ? path.resolve(args.outDir)
    : path.join(path.dirname(inputPath), `${baseName}-mockups`);
  fs.mkdirSync(outDir, { recursive: true });

  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    console.error('Could not find Chrome or Edge. Pass --browser <path> or set CHROME_PATH.');
    process.exit(1);
  }

  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);
  const tempFiles = [];

  try {
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    let posterImagePath = inputPath;
    if (HTML_EXTS.has(ext)) {
      const tempPosterPng = path.join(outDir, `.tmp-${baseName}-source.png`);
      tempFiles.push(tempPosterPng);
      await renderHtmlPosterToPng(cdp, inputPath, tempPosterPng);
      posterImagePath = tempPosterPng;
    }

    const posterUrl = pathToFileURL(posterImagePath).href;
    const title = formatPlaqueTitle(baseName);

    for (const scene of scenesToRender) {
      const dims = SCENE_DIMS[scene];
      const tempHtmlPath = path.join(outDir, `.tmp-${baseName}-mockup-${scene}.html`);
      tempFiles.push(tempHtmlPath);

      const html = buildSceneHtml(scene, {
        posterUrl,
        title,
        safeZones: args.safeZones,
      });
      fs.writeFileSync(tempHtmlPath, html, 'utf8');

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: dims.width,
        height: dims.height,
        deviceScaleFactor: args.scale,
        mobile: false,
      });

      const loadDone = cdp.once('Page.loadEventFired');
      await cdp.send('Page.navigate', { url: pathToFileURL(tempHtmlPath).href });
      await loadDone;

      await waitForPosterReady(cdp, 12000);

      const outPath = path.join(outDir, `${baseName}-mockup-${scene}.png`);
      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        clip: { x: 0, y: 0, width: dims.width, height: dims.height, scale: 1 },
      });
      fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));

      const safeTag = scene === 'phone-story' && args.safeZones ? ' + safe-zones' : '';
      console.log(
        `Exported mockup [${scene}${safeTag}] ${Math.round(dims.width * args.scale)}x${Math.round(dims.height * args.scale)} PNG -> ${outPath}`
      );
    }
  } finally {
    for (const tmp of tempFiles) {
      try {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
      } catch {
        // Ignore cleanup errors on already-removed temp files
      }
    }
    cdp.close();
    proc.kill();
  }
}

exportMockup().catch((err) => {
  console.error(err);
  process.exit(1);
});
