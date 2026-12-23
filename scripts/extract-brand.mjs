#!/usr/bin/env node
/**
 * Zero-Dependency Brand Kit Extractor (Node 22+)
 *
 * Extracts a high-contrast brand palette and WCAG contrast ratios from a cover
 * or logo image, performs anti-aliased transparent background removal with edge
 * un-premultiplication on logos, and writes:
 *   - <outDir>/brand.json
 *   - <outDir>/brand-tokens.css
 *   - <outDir>/logo.png (when --logo is provided)
 *
 * Usage:
 *   node scripts/extract-brand.mjs [--cover <imgPath>] [--logo <imgPath>] [--name "Brand Name"] [--tagline "..."] [--phone "..."] [--location "..."] [--socials "..."] [--mode auto|dark|light] [--out-dir brand-kit/] [--browser <path>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { CDPClient, findBrowser, launchBrowser } from './_cdp.mjs';

function printHelp() {
  console.log(`Usage:
  node scripts/extract-brand.mjs [--cover <imgPath>] [--logo <imgPath>]
    [--name "Brand Name"] [--tagline "..."] [--phone "..."]
    [--location "..."] [--socials "..."] [--mode auto|dark|light]
    [--out-dir brand-kit/] [--browser <path>]

Requires at least one of --cover or --logo.`);
}

function parseArgs(argv) {
  const args = {
    cover: null,
    logo: null,
    name: '',
    tagline: '',
    phone: '',
    location: '',
    socials: '',
    mode: 'auto',
    outDir: 'brand-kit',
    browser: process.env.CHROME_PATH || null,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--cover') args.cover = argv[++i];
    else if (a === '--logo') args.logo = argv[++i];
    else if (a === '--name') args.name = argv[++i] ?? '';
    else if (a === '--tagline') args.tagline = argv[++i] ?? '';
    else if (a === '--phone') args.phone = argv[++i] ?? '';
    else if (a === '--location') args.location = argv[++i] ?? '';
    else if (a === '--socials') args.socials = argv[++i] ?? '';
    else if (a === '--mode') args.mode = (argv[++i] || 'auto').toLowerCase();
    else if (a === '--out-dir' || a === '-o') args.outDir = argv[++i];
    else if (a === '--browser') args.browser = argv[++i];
    else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

function hsvToRgb(h, s, v) {
  const hh = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = v - c;
  let rp = 0, gp = 0, bp = 0;
  if (hh < 60) [rp, gp, bp] = [c, x, 0];
  else if (hh < 120) [rp, gp, bp] = [x, c, 0];
  else if (hh < 180) [rp, gp, bp] = [0, c, x];
  else if (hh < 240) [rp, gp, bp] = [0, x, c];
  else if (hh < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return [
    Math.round((rp + m) * 255),
    Math.round((gp + m) * 255),
    Math.round((bp + m) * 255),
  ];
}

function mixRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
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

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  return 'image/jpeg';
}

function toDataUrl(filePath) {
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mimeFor(filePath)};base64,${b64}`;
}

function portableAssetPath(outDir, targetPath) {
  if (!targetPath) return null;
  const absOut = path.resolve(outDir);
  const absTarget = path.resolve(targetPath);
  const rel = path.relative(absOut, absTarget);
  if (path.isAbsolute(rel)) return absTarget.replace(/\\/g, '/');
  const norm = rel.replace(/\\/g, '/');
  return norm.startsWith('.') ? norm : `./${norm}`;
}

function pickPalette(analysis, requestedMode) {
  const mode =
    requestedMode === 'dark' || requestedMode === 'light'
      ? requestedMode
      : analysis.avgLum < 0.5
      ? 'dark'
      : 'light';

  // Pick dominant background tone suited to mode
  let bgRgb;
  const sortedBuckets = analysis.buckets || [];
  if (mode === 'dark') {
    const darkCandidates = sortedBuckets.filter((b) => relativeLuminance(b.r, b.g, b.b) < 0.18);
    if (darkCandidates.length) {
      bgRgb = [darkCandidates[0].r, darkCandidates[0].g, darkCandidates[0].b];
      // Ensure background is genuinely deep enough for poster contrast
      if (relativeLuminance(bgRgb[0], bgRgb[1], bgRgb[2]) > 0.08) {
        bgRgb = mixRgb(bgRgb, [10, 12, 18], 0.55);
      }
    } else if (sortedBuckets.length) {
      const darkest = [...sortedBuckets].sort(
        (a, b) => relativeLuminance(a.r, a.g, a.b) - relativeLuminance(b.r, b.g, b.b)
      )[0];
      bgRgb = mixRgb([darkest.r, darkest.g, darkest.b], [11, 13, 18], 0.65);
    } else {
      bgRgb = [11, 13, 18];
    }
  } else {
    const lightCandidates = sortedBuckets.filter((b) => relativeLuminance(b.r, b.g, b.b) > 0.72);
    if (lightCandidates.length) {
      bgRgb = [lightCandidates[0].r, lightCandidates[0].g, lightCandidates[0].b];
    } else if (sortedBuckets.length) {
      const lightest = [...sortedBuckets].sort(
        (a, b) => relativeLuminance(b.r, b.g, b.b) - relativeLuminance(a.r, a.g, a.b)
      )[0];
      bgRgb = mixRgb([lightest.r, lightest.g, lightest.b], [248, 249, 251], 0.75);
    } else {
      bgRgb = [248, 249, 251];
    }
  }

  // Pick vivid accent strictly from high-saturation centroid (fallback if monochrome)
  let accentRgb = analysis.accentCentroid || null;
  let accentSource = analysis.accentSource || 'default';
  if (!accentRgb) {
    accentRgb = mode === 'dark' ? [59, 130, 246] : [29, 78, 216];
    accentSource = 'default';
  }

  // Ensure accent maintains strong visual pop against background
  const accentHsv = rgbToHsv(accentRgb[0], accentRgb[1], accentRgb[2]);
  if (mode === 'dark' && contrastRatio(accentRgb, bgRgb) < 3.0) {
    accentRgb = hsvToRgb(accentHsv.h, Math.max(accentHsv.s, 0.58), Math.max(accentHsv.v, 0.88));
  } else if (mode === 'light' && contrastRatio(accentRgb, bgRgb) < 3.0) {
    accentRgb = hsvToRgb(accentHsv.h, Math.max(accentHsv.s, 0.65), Math.min(accentHsv.v, 0.62));
  }

  // Compute specular highlight variant (accentBright)
  const finalAccentHsv = rgbToHsv(accentRgb[0], accentRgb[1], accentRgb[2]);
  const accentBrightRgb =
    mode === 'dark'
      ? mixRgb(
          hsvToRgb(finalAccentHsv.h, clamp(finalAccentHsv.s * 0.88, 0.35, 1), 1.0),
          [255, 255, 255],
          0.26
        )
      : hsvToRgb(finalAccentHsv.h, clamp(finalAccentHsv.s * 0.95, 0.45, 1), clamp(finalAccentHsv.v + 0.16, 0.45, 0.92));

  // Compute surface, ink, and muted tones harmonized with bg
  const inkRgb =
    mode === 'dark'
      ? mixRgb([245, 247, 250], accentRgb, 0.03)
      : mixRgb([16, 18, 24], accentRgb, 0.04);

  const surfaceRgb =
    mode === 'dark'
      ? mixRgb(mixRgb(bgRgb, [255, 255, 255], 0.075), accentRgb, 0.05)
      : mixRgb(mixRgb(bgRgb, [15, 20, 30], 0.035), accentRgb, 0.03);

  const mutedRgb =
    mode === 'dark'
      ? mixRgb(bgRgb, inkRgb, 0.62)
      : mixRgb(bgRgb, inkRgb, 0.58);

  return {
    mode,
    accentSource,
    palette: {
      bg: rgbToHex(bgRgb[0], bgRgb[1], bgRgb[2]),
      surface: rgbToHex(surfaceRgb[0], surfaceRgb[1], surfaceRgb[2]),
      ink: rgbToHex(inkRgb[0], inkRgb[1], inkRgb[2]),
      muted: rgbToHex(mutedRgb[0], mutedRgb[1], mutedRgb[2]),
      accent: rgbToHex(accentRgb[0], accentRgb[1], accentRgb[2]),
      accentBright: rgbToHex(accentBrightRgb[0], accentBrightRgb[1], accentBrightRgb[2]),
    },
    contrast: {
      inkOnBg: contrastRatio(inkRgb, bgRgb),
      accentOnBg: contrastRatio(accentRgb, bgRgb),
      accentBrightOnBg: contrastRatio(accentBrightRgb, bgRgb),
    },
  };
}

async function analyzeAndExtract(browserPath, paletteSourcePath, logoPath) {
  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);

  try {
    await cdp.ready;

    // 1. Sample palette from cover (or fallback to logo)
    const paletteDataUrl = toDataUrl(paletteSourcePath);
    const paletteEval = await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const img = new Image();
        img.src = ${JSON.stringify(paletteDataUrl)};
        await img.decode();

        const maxW = 360;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;

        const buckets = new Map();
        const vividBins = new Map();
        const fallbackBins = new Map();
        let lumSum = 0;
        let opaqueCount = 0;

        const toLin = (c) => {
          const s = c / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        };

        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          opaqueCount++;
          lumSum += 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);

          // Quantized dominant tone bucket
          const key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
          const cur = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
          cur.r += r; cur.g += g; cur.b += b; cur.n += 1;
          buckets.set(key, cur);

          // HSV conversion for strict vivid accent filtering
          const rn = r / 255, gn = g / 255, bn = b / 255;
          const max = Math.max(rn, gn, bn);
          const min = Math.min(rn, gn, bn);
          const d = max - min;
          const sat = max === 0 ? 0 : d / max;
          const val = max;

          if (d > 0) {
            let hue = 0;
            if (max === rn) hue = ((gn - bn) / d) % 6;
            else if (max === gn) hue = (bn - rn) / d + 2;
            else hue = (rn - gn) / d + 4;
            hue *= 60;
            if (hue < 0) hue += 360;

            const hBin = Math.floor(hue / 15) % 24;
            const weight = sat * sat * (0.45 + 0.55 * val);

            if (sat > 0.45 && val > 0.35) {
              const vb = vividBins.get(hBin) || { r: 0, g: 0, b: 0, w: 0, n: 0 };
              vb.r += r * weight; vb.g += g * weight; vb.b += b * weight; vb.w += weight; vb.n += 1;
              vividBins.set(hBin, vb);
            } else if (sat > 0.25 && val > 0.25) {
              const fb = fallbackBins.get(hBin) || { r: 0, g: 0, b: 0, w: 0, n: 0 };
              fb.r += r * weight; fb.g += g * weight; fb.b += b * weight; fb.w += weight; fb.n += 1;
              fallbackBins.set(hBin, fb);
            }
          }
        }

        const topBuckets = Array.from(buckets.values())
          .sort((a, b) => b.n - a.n)
          .slice(0, 24)
          .map((c) => ({
            r: Math.round(c.r / c.n),
            g: Math.round(c.g / c.n),
            b: Math.round(c.b / c.n),
            n: c.n,
          }));

        let accentCentroid = null;
        let accentSource = 'none';
        let accentSamples = 0;

        if (vividBins.size > 0) {
          const topBin = Array.from(vividBins.values()).sort((a, b) => b.w - a.w)[0];
          accentCentroid = [
            Math.round(topBin.r / topBin.w),
            Math.round(topBin.g / topBin.w),
            Math.round(topBin.b / topBin.w),
          ];
          accentSource = 'vivid (s>0.45, v>0.35)';
          accentSamples = topBin.n;
        } else if (fallbackBins.size > 0) {
          const topBin = Array.from(fallbackBins.values()).sort((a, b) => b.w - a.w)[0];
          accentCentroid = [
            Math.round(topBin.r / topBin.w),
            Math.round(topBin.g / topBin.w),
            Math.round(topBin.b / topBin.w),
          ];
          accentSource = 'relaxed (s>0.25, v>0.25)';
          accentSamples = topBin.n;
        }

        return {
          width: img.naturalWidth,
          height: img.naturalHeight,
          avgLum: opaqueCount ? lumSum / opaqueCount : 0.1,
          buckets: topBuckets,
          accentCentroid,
          accentSource,
          accentSamples,
        };
      })()`,
    });

    if (paletteEval.exceptionDetails) {
      throw new Error(`Palette analysis failed: ${paletteEval.exceptionDetails.text}`);
    }
    const paletteAnalysis = paletteEval.result.value;

    // 2. Transparent logo extraction (when --logo is provided)
    let logoResult = null;
    if (logoPath) {
      const logoDataUrl = toDataUrl(logoPath);
      const logoEval = await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          const img = new Image();
          img.src = ${JSON.stringify(logoDataUrl)};
          await img.decode();

          const maxDim = 1600;
          const longest = Math.max(img.naturalWidth || 1, img.naturalHeight || 1);
          const scale = longest > maxDim ? maxDim / longest : 1;
          const w = Math.max(1, Math.round(img.naturalWidth * scale));
          const h = Math.max(1, Math.round(img.naturalHeight * scale));

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, w, h);
          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;

          const clamp01 = (v) => v < 0 ? 0 : (v > 1 ? 1 : v);

          // Sample border ring pixels to detect dark / light / already-transparent background
          const band = Math.max(1, Math.min(8, Math.floor(Math.min(w, h) * 0.04)));
          let borderTotal = 0;
          let borderTransparent = 0;
          let lumSum = 0;
          let maxcSum = 0;
          let brSum = 0, bgSum = 0, bbSum = 0;
          let opaqueBorder = 0;

          for (let y = 0; y < h; y++) {
            const onYBorder = y < band || y >= h - band;
            for (let x = 0; x < w; x++) {
              const onXBorder = x < band || x >= w - band;
              if (!onYBorder && !onXBorder) continue;
              borderTotal++;
              const idx = (y * w + x) * 4;
              const a = d[idx + 3] / 255;
              if (a < 0.2) {
                borderTransparent++;
                continue;
              }
              opaqueBorder++;
              const r = d[idx] / 255;
              const g = d[idx + 1] / 255;
              const b = d[idx + 2] / 255;
              lumSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
              maxcSum += Math.max(r, g, b);
              brSum += r; bgSum += g; bbSum += b;
            }
          }

          let mode = 'preserve-alpha';
          let avgBorderLum = 0;

          if (borderTotal > 0 && borderTransparent / borderTotal > 0.5) {
            mode = 'preserve-alpha';
          } else if (opaqueBorder > 0) {
            avgBorderLum = lumSum / opaqueBorder;
            const avgBorderMaxc = maxcSum / opaqueBorder;
            const br = brSum / opaqueBorder;
            const bg = bgSum / opaqueBorder;
            const bb = bbSum / opaqueBorder;

            if (avgBorderLum < 0.35) {
              mode = 'dark-bg-unpremul';
              const floor = Math.max(0.02, Math.min(0.28, avgBorderMaxc + 0.03));
              for (let i = 0; i < d.length; i += 4) {
                const srcA = d[i + 3] / 255;
                if (srcA <= 0.004) continue;
                const r = d[i] / 255;
                const g = d[i + 1] / 255;
                const b = d[i + 2] / 255;
                const maxc = Math.max(r, g, b);
                const alpha = clamp01((maxc - floor) / 0.28) * srcA;
                if (alpha <= 0.004) {
                  d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 0;
                } else {
                  const denom = Math.max(alpha, 0.05);
                  d[i] = Math.round(clamp01(r / denom) * 255);
                  d[i + 1] = Math.round(clamp01(g / denom) * 255);
                  d[i + 2] = Math.round(clamp01(b / denom) * 255);
                  d[i + 3] = Math.round(alpha * 255);
                }
              }
              ctx.putImageData(imgData, 0, 0);
            } else if (avgBorderLum > 0.70) {
              mode = 'light-bg-unpremul';
              for (let i = 0; i < d.length; i += 4) {
                const srcA = d[i + 3] / 255;
                if (srcA <= 0.004) continue;
                const r = d[i] / 255;
                const g = d[i + 1] / 255;
                const b = d[i + 2] / 255;
                const dist = Math.max(1 - r, 1 - g, 1 - b);
                const alpha = clamp01((dist - 0.08) / 0.24) * srcA;
                if (alpha <= 0.004) {
                  d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 0;
                } else {
                  const denom = Math.max(alpha, 0.05);
                  d[i] = Math.round(clamp01((r - (1 - alpha)) / denom) * 255);
                  d[i + 1] = Math.round(clamp01((g - (1 - alpha)) / denom) * 255);
                  d[i + 2] = Math.round(clamp01((b - (1 - alpha)) / denom) * 255);
                  d[i + 3] = Math.round(alpha * 255);
                }
              }
              ctx.putImageData(imgData, 0, 0);
            } else {
              mode = 'midtone-bg-key';
              for (let i = 0; i < d.length; i += 4) {
                const srcA = d[i + 3] / 255;
                if (srcA <= 0.004) continue;
                const r = d[i] / 255;
                const g = d[i + 1] / 255;
                const b = d[i + 2] / 255;
                const dist = Math.sqrt(((r - br) ** 2 + (g - bg) ** 2 + (b - bb) ** 2) / 3);
                const alpha = clamp01((dist - 0.08) / 0.24) * srcA;
                if (alpha <= 0.004) {
                  d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 0;
                } else {
                  const denom = Math.max(alpha, 0.05);
                  d[i] = Math.round(clamp01((r - br * (1 - alpha)) / denom) * 255);
                  d[i + 1] = Math.round(clamp01((g - bg * (1 - alpha)) / denom) * 255);
                  d[i + 2] = Math.round(clamp01((b - bb * (1 - alpha)) / denom) * 255);
                  d[i + 3] = Math.round(alpha * 255);
                }
              }
              ctx.putImageData(imgData, 0, 0);
            }
          }

          // Tight-crop to non-transparent bounding box (alpha > 12) with 2px padding
          const croppedData = ctx.getImageData(0, 0, w, h).data;
          let minX = w, minY = h, maxX = -1, maxY = -1;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              if (croppedData[(y * w + x) * 4 + 3] > 12) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }

          let outW = w, outH = h;
          let dataUrl;
          let cropped = false;
          if (maxX >= minX && maxY >= minY) {
            const pad = 2;
            const sx = Math.max(0, minX - pad);
            const sy = Math.max(0, minY - pad);
            const ex = Math.min(w, maxX + 1 + pad);
            const ey = Math.min(h, maxY + 1 + pad);
            outW = ex - sx;
            outH = ey - sy;
            const cropCanvas = document.createElement('canvas');
            cropCanvas.width = outW;
            cropCanvas.height = outH;
            cropCanvas.getContext('2d').drawImage(canvas, sx, sy, outW, outH, 0, 0, outW, outH);
            dataUrl = cropCanvas.toDataURL('image/png');
            cropped = true;
          } else {
            dataUrl = canvas.toDataURL('image/png');
          }

          return {
            mode,
            avgBorderLum: Number(avgBorderLum.toFixed(3)),
            originalSize: [img.naturalWidth, img.naturalHeight],
            outputSize: [outW, outH],
            cropped,
            dataUrl,
          };
        })()`,
      });

      if (logoEval.exceptionDetails) {
        throw new Error(`Logo extraction failed: ${logoEval.exceptionDetails.text}`);
      }
      logoResult = logoEval.result.value;
    }

    return { paletteAnalysis, logoResult };
  } finally {
    cdp.close();
    proc.kill();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  if (!args.cover && !args.logo) {
    printHelp();
    throw new Error('Provide at least one of --cover <imgPath> or --logo <imgPath>.');
  }

  if (!['auto', 'dark', 'light'].includes(args.mode)) {
    throw new Error(`Invalid --mode "${args.mode}". Expected auto, dark, or light.`);
  }

  const coverPath = args.cover ? path.resolve(args.cover) : null;
  const logoPath = args.logo ? path.resolve(args.logo) : null;

  if (coverPath && !fs.existsSync(coverPath)) {
    throw new Error(`Cover image not found: ${coverPath}`);
  }
  if (logoPath && !fs.existsSync(logoPath)) {
    throw new Error(`Logo image not found: ${logoPath}`);
  }

  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    throw new Error('Could not locate Chrome/Edge. Install Chrome/Edge or pass --browser <path>.');
  }

  const outDir = path.resolve(args.outDir || 'brand-kit');
  fs.mkdirSync(outDir, { recursive: true });

  const paletteSource = coverPath || logoPath;
  const { paletteAnalysis, logoResult } = await analyzeAndExtract(browserPath, paletteSource, logoPath);
  const picked = pickPalette(paletteAnalysis, args.mode);

  // Save extracted transparent logo PNG
  let savedLogoPath = null;
  if (logoResult && logoResult.dataUrl) {
    savedLogoPath = path.join(outDir, 'logo.png');
    const b64 = logoResult.dataUrl.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync(savedLogoPath, Buffer.from(b64, 'base64'));
    if (!logoResult.cropped) {
      console.warn('[WARN] Logo alpha bounding box was empty; saved uncropped canvas.');
    }
  }

  const brandJson = {
    name: args.name || '',
    tagline: args.tagline || '',
    contact: {
      phone: args.phone || '',
      location: args.location || '',
      socials: args.socials || '',
    },
    mode: picked.mode,
    palette: picked.palette,
    contrast: picked.contrast,
    assets: {
      logo: savedLogoPath ? portableAssetPath(outDir, savedLogoPath) : null,
      cover: coverPath ? portableAssetPath(outDir, coverPath) : null,
    },
    generatedAt: new Date().toISOString(),
  };

  const brandJsonPath = path.join(outDir, 'brand.json');
  fs.writeFileSync(brandJsonPath, JSON.stringify(brandJson, null, 2) + '\n', 'utf8');

  const cssContent = `/* Generated by extract-brand.mjs (${brandJson.generatedAt}) */
:root {
  --brand-bg: ${picked.palette.bg};
  --brand-surface: ${picked.palette.surface};
  --brand-ink: ${picked.palette.ink};
  --brand-muted: ${picked.palette.muted};
  --brand-accent: ${picked.palette.accent};
  --brand-accent-bright: ${picked.palette.accentBright};
}
`;
  const tokensCssPath = path.join(outDir, 'brand-tokens.css');
  fs.writeFileSync(tokensCssPath, cssContent, 'utf8');

  // Clean summary
  console.log(`Brand kit generated in ${outDir}`);
  if (args.name) console.log(`  Brand:          ${args.name}${args.tagline ? ' — ' + args.tagline : ''}`);
  console.log(`  Mode:           ${picked.mode} (accent source: ${picked.accentSource})`);
  console.log(`  Palette source: ${paletteSource}`);
  console.log('  Tokens:');
  console.log(`    --brand-bg:            ${picked.palette.bg}`);
  console.log(`    --brand-surface:       ${picked.palette.surface}`);
  console.log(`    --brand-ink:           ${picked.palette.ink}   (contrast ${picked.contrast.inkOnBg}:1 on bg)`);
  console.log(`    --brand-muted:         ${picked.palette.muted}`);
  console.log(`    --brand-accent:        ${picked.palette.accent}   (contrast ${picked.contrast.accentOnBg}:1 on bg)`);
  console.log(`    --brand-accent-bright: ${picked.palette.accentBright}   (contrast ${picked.contrast.accentBrightOnBg}:1 on bg)`);
  if (savedLogoPath) {
    console.log(
      `  Logo:           ${savedLogoPath} (${logoResult.mode}, borderLum=${logoResult.avgBorderLum}, ${logoResult.outputSize[0]}x${logoResult.outputSize[1]} px)`
    );
  }
  console.log(`  Manifest:       ${brandJsonPath}`);
  console.log(`  CSS tokens:     ${tokensCssPath}`);
}

main().catch((err) => {
  console.error(`[ERROR] ${err.message}`);
  process.exit(1);
});
