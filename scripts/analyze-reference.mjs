#!/usr/bin/env node
/**
 * Zero-Dependency Reference Image Analyzer (Node 22+)
 *
 * Extracts a high-contrast 3-color poster palette (--bg, --ink, --accent)
 * with WCAG contrast ratios from any reference image (.png/.jpg/.webp),
 * optionally computes a 3x3 negative-space / focal-point zone map (--zones),
 * and optionally runs local `rembg` (BiRefNet) for a clean transparent cutout.
 *
 * Usage:
 *   node scripts/analyze-reference.mjs <image-path> [--mode dark|light|auto] [--zones] [--cutout [output.png]] [--json] [--browser <path>]
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { CDPClient, findBrowser, launchBrowser } from './_cdp.mjs';

function parseArgs(argv) {
  const args = {
    input: null,
    mode: 'auto',
    zones: false,
    cutout: null,
    json: false,
    browser: process.env.CHROME_PATH || null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--mode') args.mode = argv[++i];
    else if (a === '--zones') args.zones = true;
    else if (a === '--json') args.json = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (a === '--cutout') {
      const next = argv[i + 1];
      if (next && !next.startsWith('-')) args.cutout = argv[++i];
      else args.cutout = true;
    } else if (!a.startsWith('-') && !args.input) args.input = a;
  }
  return args;
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function relativeLuminance(r, g, b) {
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function contrastRatio(c1, c2) {
  const l1 = relativeLuminance(c1[0], c1[1], c1[2]);
  const l2 = relativeLuminance(c2[0], c2[1], c2[2]);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

function saturation(r, g, b) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  return max === 0 ? 0 : (max - min) / max;
}

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

async function sampleImageColors(browserPath, imagePath, includeZones = false) {
  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);

  try {
    await cdp.ready;
    const b64 = fs.readFileSync(imagePath).toString('base64');
    const dataUrl = `data:${mimeFor(imagePath)};base64,${b64}`;
    const evalRes = await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const img = new Image();
        img.src = ${JSON.stringify(dataUrl)};
        await img.decode();

        // 1. Dominant color extraction (96x96)
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        const buckets = new Map();
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
          const cur = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
          cur.r += r; cur.g += g; cur.b += b; cur.n += 1;
          buckets.set(key, cur);
        }
        const colors = Array.from(buckets.values())
          .sort((a, b) => b.n - a.n)
          .slice(0, 16)
          .map((c) => ({
            rgb: [Math.round(c.r / c.n), Math.round(c.g / c.n), Math.round(c.b / c.n)],
            count: c.n,
          }));

        let zones = null;
        if (${includeZones ? 'true' : 'false'}) {
          const maxW = 360;
          const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
          const zw = Math.max(9, Math.min(maxW, img.naturalWidth || maxW));
          const zh = Math.max(9, Math.round(zw * aspect));
          const zc = document.createElement('canvas');
          zc.width = zw;
          zc.height = zh;
          const zctx = zc.getContext('2d');
          zctx.drawImage(img, 0, 0, zw, zh);
          const zd = zctx.getImageData(0, 0, zw, zh).data;

          // Build normalized luminance & alpha maps (0..1)
          const luma = new Float32Array(zw * zh);
          const alpha = new Float32Array(zw * zh);
          for (let i = 0, p = 0; i < zd.length; i += 4, p++) {
            luma[p] = (0.2126 * zd[i] + 0.7152 * zd[i + 1] + 0.0722 * zd[i + 2]) / 255;
            alpha[p] = zd[i + 3] / 255;
          }

          // Compute finite-difference edge magnitude map
          const grad = new Float32Array(zw * zh);
          let gradSum = 0;
          for (let y = 0; y < zh; y++) {
            const ym = Math.max(0, y - 1);
            const yp = Math.min(zh - 1, y + 1);
            for (let x = 0; x < zw; x++) {
              const xm = Math.max(0, x - 1);
              const xp = Math.min(zw - 1, x + 1);
              const idx = y * zw + x;
              const gx = Math.abs(luma[y * zw + xp] - luma[y * zw + xm]);
              const gy = Math.abs(luma[yp * zw + x] - luma[ym * zw + x]);
              const ax = Math.abs(alpha[y * zw + xp] - alpha[y * zw + xm]);
              const ay = Math.abs(alpha[yp * zw + x] - alpha[ym * zw + x]);
              const mag = gx + gy + (ax + ay) * 0.5;
              grad[idx] = mag;
              gradSum += mag;
            }
          }
          const meanGrad = gradSum / Math.max(1, zw * zh);

          const names = [
            'TOP-LEFT', 'TOP-CENTER', 'TOP-RIGHT',
            'MID-LEFT', 'CENTER', 'MID-RIGHT',
            'BOTTOM-LEFT', 'BOTTOM-CENTER', 'BOTTOM-RIGHT',
          ];

          const cells = [];
          for (let row = 0; row < 3; row++) {
            const y0 = Math.floor((row * zh) / 3);
            const y1 = Math.floor(((row + 1) * zh) / 3);
            for (let col = 0; col < 3; col++) {
              const x0 = Math.floor((col * zw) / 3);
              const x1 = Math.floor(((col + 1) * zw) / 3);
              let sumL = 0, sumL2 = 0, sumG = 0, count = 0;
              for (let y = y0; y < y1; y++) {
                for (let x = x0; x < x1; x++) {
                  const idx = y * zw + x;
                  const l = luma[idx];
                  sumL += l;
                  sumL2 += l * l;
                  sumG += grad[idx];
                  count++;
                }
              }
              const avgLum = count ? sumL / count : 0;
              const variance = count ? Math.max(0, sumL2 / count - avgLum * avgLum) : 0;
              const lumVariance = Math.sqrt(variance);
              const edgeDensity = count ? sumG / count : 0;
              const quietScore = Math.max(
                0,
                Math.min(100, Math.round(100 - (edgeDensity * 220 + lumVariance * 110)))
              );
              cells.push({
                name: names[row * 3 + col],
                avgLuminance: Number(avgLum.toFixed(3)),
                lumVariance: Number(lumVariance.toFixed(3)),
                edgeDensity: Number(edgeDensity.toFixed(4)),
                quietScore,
              });
            }
          }

          let bestCell = cells[0];
          for (const c of cells) {
            if (c.quietScore > bestCell.quietScore) bestCell = c;
          }
          const recommendedInk = bestCell.avgLuminance < 0.45 ? 'light' : 'dark';

          // Weighted centroid of high-edge pixels for smart object-position cropping
          const threshold = Math.max(0.06, meanGrad * 1.5);
          let wx = 0, wy = 0, wSum = 0;
          for (let y = 0; y < zh; y++) {
            for (let x = 0; x < zw; x++) {
              const g = grad[y * zw + x];
              if (g >= threshold) {
                const w = g * (0.3 + alpha[y * zw + x] * 0.7);
                wx += x * w;
                wy += y * w;
                wSum += w;
              }
            }
          }
          const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
          const xPct = wSum > 0 ? Math.round(clamp((wx / wSum / Math.max(1, zw - 1)) * 100, 15, 85)) : 50;
          const yPct = wSum > 0 ? Math.round(clamp((wy / wSum / Math.max(1, zh - 1)) * 100, 15, 85)) : 50;

          zones = {
            grid: cells,
            bestTypeZone: bestCell.name,
            bestQuietScore: bestCell.quietScore,
            recommendedInk,
            focalObjectPosition: xPct + '% ' + yPct + '%',
          };
        }

        return { width: img.naturalWidth, height: img.naturalHeight, colors, zones };
      })()`,
    });
    return evalRes.result.value;
  } finally {
    cdp.close();
    proc.kill();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error(
      'Usage: node analyze-reference.mjs <image-path> [--mode dark|light|auto] [--zones] [--cutout [output.png]] [--json]'
    );
    process.exit(1);
  }
  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Image not found: ${inputPath}`);
    process.exit(1);
  }

  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    console.error('Chrome or Edge is required. Pass --browser <path> or set CHROME_PATH.');
    process.exit(1);
  }

  const info = await sampleImageColors(browserPath, inputPath, args.zones);
  const dominant = info.colors[0]?.rgb || [24, 24, 28];
  const avgLum = relativeLuminance(...dominant);
  const resolvedMode = args.mode === 'auto' ? (avgLum < 0.35 ? 'dark' : 'light') : args.mode;

  // Pick a vibrant accent with good visual separation from background
  const byVivid = [...info.colors].sort((a, b) => saturation(...b.rgb) - saturation(...a.rgb));
  const accentRgb = byVivid[0]?.rgb || [255, 77, 0];

  const bgRgb =
    resolvedMode === 'dark'
      ? dominant.map((c) => Math.round(c * 0.22 + 10))
      : dominant.map((c) => Math.round(238 + c * 0.06));

  const inkRgb = resolvedMode === 'dark' ? [247, 248, 250] : [18, 20, 24];

  const result = {
    source: inputPath,
    dimensions: { width: info.width, height: info.height },
    mode: resolvedMode,
    palette: {
      bg: rgbToHex(...bgRgb),
      ink: rgbToHex(...inkRgb),
      accent: rgbToHex(...accentRgb),
      dominant: rgbToHex(...dominant),
    },
    contrast: {
      inkOnBg: contrastRatio(inkRgb, bgRgb),
      accentOnBg: contrastRatio(accentRgb, bgRgb),
    },
    cutoutPath: null,
  };

  if (args.zones && info.zones) {
    result.zones = info.zones;
  }

  if (args.cutout) {
    const cutoutOut =
      typeof args.cutout === 'string'
        ? path.resolve(args.cutout)
        : path.join(path.dirname(inputPath), `${path.basename(inputPath, path.extname(inputPath))}.cutout.png`);
    const rembgCheck = spawnSync('rembg', ['i', '-m', 'birefnet-general', inputPath, cutoutOut], {
      stdio: 'inherit',
    });
    if (rembgCheck.status === 0) {
      result.cutoutPath = cutoutOut;
    } else {
      console.error(
        'Note: `rembg` CLI not found. Install with `pip install "rembg[cli]"` for local BiRefNet cutouts.'
      );
    }
  }

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Image: ${path.basename(inputPath)} (${info.width}x${info.height}) — ${resolvedMode.toUpperCase()} mode`);
    console.log(`Contrast: ink/bg ${result.contrast.inkOnBg}:1 | accent/bg ${result.contrast.accentOnBg}:1`);
    if (result.zones) {
      const groundLabel = result.zones.recommendedInk === 'light' ? 'dark' : 'light';
      console.log(
        `Best Type Zone: ${result.zones.bestTypeZone} (quiet ${result.zones.bestQuietScore}/100, ${groundLabel} ground -> use ${result.zones.recommendedInk} ink)`
      );
      console.log(`Focal Object-Position: ${result.zones.focalObjectPosition}`);
    }
    console.log('\n:root {');
    console.log(`  --bg: ${result.palette.bg};`);
    console.log(`  --ink: ${result.palette.ink};`);
    console.log(`  --accent: ${result.palette.accent};`);
    console.log('}');
    if (result.cutoutPath) console.log(`\nCutout saved -> ${result.cutoutPath}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
