#!/usr/bin/env node
/**
 * Zero-dependency High-DPI Poster Exporter (Node 22+)
 *
 * Renders an HTML poster artboard (#poster) via headless Chrome/Edge over CDP,
 * waits for document.fonts.ready and image decoding, and exports:
 *   1. A crisp 2x retina/print PNG (e.g., 2160x2880 for a 1080x1440 poster)
 *   2. A 20% thumbnail PNG (<name>.thumb.png) for the Glanceability Test
 *
 * Usage:
 *   node scripts/export-poster.mjs <input.html> [--out output.png] [--scale 2] [--no-thumb] [--browser /path/to/chrome]
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function parseArgs(argv) {
  const args = { input: null, out: null, scale: 2, thumb: true, browser: process.env.CHROME_PATH || null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' || a === '-o') args.out = argv[++i];
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--no-thumb') args.thumb = false;
    else if (a === '--browser') args.browser = argv[++i];
    else if (!a.startsWith('-') && !args.input) args.input = a;
  }
  return args;
}

function findBrowser(explicitPath) {
  if (explicitPath && fs.existsSync(explicitPath)) return explicitPath;
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      ]
    : process.platform === 'darwin'
    ? [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
      ]
    : [
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
        '/usr/bin/microsoft-edge',
      ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method && this.events.has(msg.method)) {
        const listeners = this.events.get(msg.method);
        for (const fn of listeners) fn(msg.params);
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method) {
    return new Promise((resolve) => {
      if (!this.events.has(method)) this.events.set(method, []);
      const arr = this.events.get(method);
      const handler = (params) => {
        const idx = arr.indexOf(handler);
        if (idx >= 0) arr.splice(idx, 1);
        resolve(params);
      };
      arr.push(handler);
    });
  }

  close() {
    this.ws.close();
  }
}

async function launchBrowser(browserPath) {
  const proc = spawn(
    browserPath,
    [
      '--headless=new',
      '--use-gl=angle',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--allow-file-access-from-files',
      '--no-sandbox',
      '--hide-scrollbars',
      '--remote-debugging-port=0',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );

  const wsEndpoint = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for DevTools URL. Stderr:\n${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Browser exited early (code ${code}). Stderr:\n${stderr}`));
    });
  });

  const urlObj = new URL(wsEndpoint);
  const targetsRes = await fetch(`http://${urlObj.host}/json/list`);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget) throw new Error('No page target found in headless browser.');

  return { proc, pageWsUrl: pageTarget.webSocketDebuggerUrl };
}

async function exportPoster() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error('Usage: node export-poster.mjs <input.html> [--out output.png] [--scale 2] [--no-thumb]');
    process.exit(1);
  }

  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const outPath = args.out
    ? path.resolve(args.out)
    : path.join(path.dirname(inputPath), `${path.basename(inputPath, path.extname(inputPath))}.png`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    console.error('Could not find Chrome or Edge. Pass --browser <path> or set CHROME_PATH.');
    process.exit(1);
  }

  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);

  try {
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    // Initial viewport large enough to avoid clipping while measuring
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1400,
      height: 2200,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const loadDone = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: pathToFileURL(inputPath).href });
    await loadDone;

    // Await fonts, image decode, optional window.__POSTER_READY__ (for Three.js/WebGL), and animation frames
    const measure = await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const imgs = Array.from(document.images || []);
        await Promise.all(imgs.map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
        if (window.__POSTER_READY__) {
          await Promise.race([
            Promise.resolve(window.__POSTER_READY__),
            new Promise((r) => setTimeout(r, 12000)),
          ]);
        }
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const el = document.querySelector('#poster') || document.body;
        const rect = el.getBoundingClientRect();
        return { x: rect.x, y: rect.y, width: Math.round(rect.width), height: Math.round(rect.height) };
      })()`,
    });

    const box = measure.result.value;
    if (!box || !box.width || !box.height) {
      throw new Error('Could not measure #poster dimensions.');
    }

    // Re-fit viewport cleanly to the exact poster dimensions at target DPI scale
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: box.width,
      height: box.height,
      deviceScaleFactor: args.scale,
      mobile: false,
    });

    // Re-measure after viewport resize so clip coordinates are exact (0, 0)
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

    const fullShot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      clip: { x: finalBox.x, y: finalBox.y, width: finalBox.width, height: finalBox.height, scale: 1 },
    });
    fs.writeFileSync(outPath, Buffer.from(fullShot.data, 'base64'));
    console.log(`Exported ${finalBox.width * args.scale}x${finalBox.height * args.scale} PNG -> ${outPath}`);

    if (args.thumb) {
      const thumbPath = path.join(
        path.dirname(outPath),
        `${path.basename(outPath, path.extname(outPath))}.thumb.png`
      );
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: finalBox.width,
        height: finalBox.height,
        deviceScaleFactor: 0.2,
        mobile: false,
      });
      const thumbShot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        clip: { x: finalBox.x, y: finalBox.y, width: finalBox.width, height: finalBox.height, scale: 1 },
      });
      fs.writeFileSync(thumbPath, Buffer.from(thumbShot.data, 'base64'));
      console.log(`Exported 20% thumbnail -> ${thumbPath}`);
    }
  } finally {
    cdp.close();
    proc.kill();
  }
}

exportPoster().catch((err) => {
  console.error(err);
  process.exit(1);
});
