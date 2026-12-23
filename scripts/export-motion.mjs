#!/usr/bin/env node
/**
 * Zero-dependency Deterministic Motion Poster Exporter (Node 22+)
 *
 * Captures frame-accurate animation loops from an HTML poster via headless Chrome/Edge
 * over CDP and encodes them with ffmpeg to MP4 (H.264) or WebM (VP9).
 *
 * Seeking contract per frame:
 *   - Sets window.__POSTER_TIME__ (seconds) and window.__POSTER_PROGRESS__ (0..1)
 *   - Pauses & seeks all CSS / Web Animations API animations via document.getAnimations()
 *   - Awaits window.__POSTER_SEEK__(t, progress) when defined (Canvas / Three.js loops)
 *
 * Usage:
 *   node scripts/export-motion.mjs <input.html> [--out output.mp4] [--duration 3] [--fps 30] [--format 3:4|9:16|1:1|16:9|4:5] [--scale 1] [--webm] [--browser <path>]
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  CDPClient,
  FORMAT_MAP,
  findBrowser,
  launchBrowser,
  waitForPosterReady,
} from './_cdp.mjs';

function parseArgs(argv) {
  const args = {
    input: null,
    out: null,
    duration: 3,
    fps: 30,
    format: null,
    scale: 1,
    webm: false,
    browser: process.env.CHROME_PATH || null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' || a === '-o') args.out = argv[++i];
    else if (a === '--duration') args.duration = Number(argv[++i]);
    else if (a === '--fps') args.fps = Number(argv[++i]);
    else if (a === '--format') args.format = String(argv[++i] || '').trim();
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--webm') args.webm = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (!a.startsWith('-') && !args.input) args.input = a;
  }
  return args;
}

function checkFfmpeg() {
  const probe = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  if (probe.error || probe.status !== 0) {
    console.error(
      'ffmpeg not found on PATH. Install via: winget install Gyan.FFmpeg (Windows) or brew install ffmpeg (macOS)'
    );
    process.exit(1);
  }
}

function toEven(n) {
  const rounded = Math.max(2, Math.round(n));
  return rounded % 2 === 0 ? rounded : rounded + 1;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function exportMotion() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error(
      'Usage: node scripts/export-motion.mjs <input.html> [--out output.mp4] [--duration 3] [--fps 30] [--format 3:4|9:16|1:1|16:9|4:5] [--scale 1] [--webm] [--browser <path>]'
    );
    process.exit(1);
  }

  checkFfmpeg();

  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  if (args.format && !FORMAT_MAP[args.format]) {
    console.error(
      `Invalid --format "${args.format}". Use one of: ${Object.keys(FORMAT_MAP).join(', ')}.`
    );
    process.exit(1);
  }

  if (!Number.isFinite(args.duration) || args.duration <= 0) {
    console.error(`Invalid --duration "${args.duration}". Must be a positive number.`);
    process.exit(1);
  }

  if (!Number.isFinite(args.fps) || args.fps <= 0) {
    console.error(`Invalid --fps "${args.fps}". Must be a positive number.`);
    process.exit(1);
  }

  if (!Number.isFinite(args.scale) || args.scale <= 0) {
    console.error(`Invalid --scale "${args.scale}". Must be a positive number.`);
    process.exit(1);
  }

  const baseName = path.basename(inputPath, path.extname(inputPath));
  const ext = args.webm ? '.webm' : '.mp4';
  const outPath = args.out
    ? path.resolve(args.out)
    : path.join(path.dirname(inputPath), `${baseName}${ext}`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    console.error('Could not find Chrome or Edge. Pass --browser <path> or set CHROME_PATH.');
    process.exit(1);
  }

  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gpc-motion-'));

  try {
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    const formatSpec = args.format ? FORMAT_MAP[args.format] : null;
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: formatSpec ? formatSpec.width : 1600,
      height: formatSpec ? formatSpec.height : 2400,
      deviceScaleFactor: formatSpec ? args.scale : 1,
      mobile: false,
    });

    const loadDone = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: pathToFileURL(inputPath).href });
    await loadDone;

    if (args.format) {
      await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(() => { document.documentElement.dataset.format = '${args.format}'; })()`,
      });
    }

    await waitForPosterReady(cdp, 12000);

    let captureClip;
    let outWidth;
    let outHeight;

    if (formatSpec) {
      const boxRes = await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const el = document.querySelector('#poster');
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: Math.round(rect.width), height: Math.round(rect.height) };
        })()`,
      });
      const b = boxRes.result.value;
      const isNative =
        b && Math.abs(b.width - formatSpec.width) <= 8 && Math.abs(b.height - formatSpec.height) <= 8;
      if (isNative) {
        captureClip = { x: b.x, y: b.y, width: formatSpec.width, height: formatSpec.height, scale: 1 };
      } else {
        captureClip = { x: 0, y: 0, width: formatSpec.width, height: formatSpec.height, scale: 1 };
      }
      outWidth = toEven(formatSpec.width * args.scale);
      outHeight = toEven(formatSpec.height * args.scale);
    } else {
      const measure = await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(() => {
          const el = document.querySelector('#poster') || document.body;
          const rect = el.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        })()`,
      });
      const box = measure.result.value;
      if (!box || !box.width || !box.height) {
        throw new Error('Could not measure #poster dimensions.');
      }
      const evenW = toEven(box.width);
      const evenH = toEven(box.height);

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: evenW,
        height: evenH,
        deviceScaleFactor: args.scale,
        mobile: false,
      });

      const remeasure = await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const el = document.querySelector('#poster') || document.body;
          const rect = el.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        })()`,
      });
      const finalBox = remeasure.result.value;
      captureClip = {
        x: Math.max(0, finalBox.x),
        y: Math.max(0, finalBox.y),
        width: evenW,
        height: evenH,
        scale: 1,
      };
      outWidth = toEven(evenW * args.scale);
      outHeight = toEven(evenH * args.scale);
    }

    const totalFrames = Math.max(2, Math.round(args.duration * args.fps));
    const reportEvery = Math.max(1, Math.round(totalFrames / 6));
    console.log(
      `Capturing ${totalFrames} frames (${args.duration}s @ ${args.fps} fps, ${outWidth}x${outHeight})...`
    );

    for (let i = 0; i < totalFrames; i++) {
      const t = i / args.fps;
      const progress = i / totalFrames;

      await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          window.__POSTER_TIME__ = ${t};
          window.__POSTER_PROGRESS__ = ${progress};
          if (document.getAnimations) {
            for (const anim of document.getAnimations()) {
              anim.pause();
              anim.currentTime = ${t * 1000};
            }
          }
          if (typeof window.__POSTER_SEEK__ === 'function') {
            await window.__POSTER_SEEK__(${t}, ${progress});
          }
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        })()`,
      });

      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        clip: captureClip,
      });

      const frameName = `frame_${String(i + 1).padStart(5, '0')}.png`;
      fs.writeFileSync(path.join(tmpDir, frameName), Buffer.from(shot.data, 'base64'));

      if ((i + 1) % reportEvery === 0 || i + 1 === totalFrames) {
        console.log(`  frame ${i + 1}/${totalFrames} (t=${t.toFixed(2)}s)`);
      }
    }

    const ffmpegArgs = args.webm
      ? [
          '-y',
          '-framerate',
          String(args.fps),
          '-i',
          path.join(tmpDir, 'frame_%05d.png'),
          '-c:v',
          'libvpx-vp9',
          '-pix_fmt',
          'yuv420p',
          '-b:v',
          '0',
          '-crf',
          '28',
          outPath,
        ]
      : [
          '-y',
          '-framerate',
          String(args.fps),
          '-i',
          path.join(tmpDir, 'frame_%05d.png'),
          '-vf',
          'pad=ceil(iw/2)*2:ceil(ih/2)*2',
          '-c:v',
          'libx264',
          '-pix_fmt',
          'yuv420p',
          '-crf',
          '18',
          '-movflags',
          '+faststart',
          outPath,
        ];

    const enc = spawnSync('ffmpeg', ffmpegArgs, {
      encoding: 'utf8',
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    if (enc.error || enc.status !== 0) {
      throw new Error(
        `ffmpeg encoding failed (exit ${enc.status}):\n${enc.stderr || enc.error?.message || ''}`
      );
    }

    const stat = fs.statSync(outPath);
    const codecLabel = args.webm ? 'VP9/WebM' : 'H.264/MP4';
    console.log(
      `Exported ${codecLabel} ${outWidth}x${outHeight} | ${args.fps} fps | ${args.duration}s (${totalFrames} frames) | ${formatBytes(stat.size)} -> ${outPath}`
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    cdp.close();
    proc.kill();
  }
}

exportMotion().catch((err) => {
  console.error(err);
  process.exit(1);
});
