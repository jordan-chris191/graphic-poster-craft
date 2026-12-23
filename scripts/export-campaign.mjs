#!/usr/bin/env node
/**
 * Zero-dependency Multi-Format Campaign Exporter (Node 22+)
 *
 * Exports a complete multi-aspect billboarding campaign suite from a single poster HTML
 * or a multi-poster series manifest (`--manifest campaign.json`):
 *   - 3:4  -> 1080x1440 (Print / Social Feed)
 *   - 4:5  -> 1080x1350 (IG / FB Portrait Feed)
 *   - 9:16 -> 1080x1920 (Story / Reel / Vertical Display)
 *   - 1:1  -> 1080x1080 (Square Album / Social Tile)
 *   - 16:9 -> 1920x1080 (Widescreen Banner / Hero Billboard)
 *
 * Sets `document.documentElement.dataset.format` to each format key so posters with
 * `[data-format="..."]` CSS rules reflow natively; for fixed-size posters, cleanly frames
 * the artboard onto a color-matched ambient backdrop canvas without stretching or distortion.
 *
 * Generates a client-ready 2400x1400 dark studio contact sheet PNG (`--sheet`, default on)
 * and `campaign-manifest.json` inside `--out-dir`.
 *
 * Usage:
 *   node scripts/export-campaign.mjs <input.html> [--out-dir campaign/] [--formats 3:4,4:5,9:16,1:1,16:9] [--scale 2] [--sheet|--no-sheet] [--audit]
 *   node scripts/export-campaign.mjs --manifest campaign.json [--out-dir campaign/] [--scale 2] [--sheet|--no-sheet] [--audit]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  FORMAT_MAP,
  findBrowser,
  CDPClient,
  launchBrowser,
  escapeHtml,
} from './_cdp.mjs';

function parseArgs(argv) {
  const args = {
    input: null,
    manifest: null,
    outDir: null,
    formats: null,
    scale: null,
    sheet: true,
    audit: false,
    browser: process.env.CHROME_PATH || null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out-dir' || a === '-o') args.outDir = argv[++i];
    else if (a === '--formats') args.formats = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--manifest') args.manifest = argv[++i];
    else if (a === '--sheet') args.sheet = true;
    else if (a === '--no-sheet') args.sheet = false;
    else if (a === '--audit') args.audit = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (!a.startsWith('-') && !args.input) args.input = a;
  }
  return args;
}

function buildContactSheetHtml({ title, subtitle, timestamp, exportsList }) {
  const count = exportsList.length;
  const cols = count <= 2 ? count : count <= 4 ? count : count <= 6 ? 3 : 4;
  const rows = Math.ceil(count / cols);
  const cardsHtml = exportsList
    .map((item) => {
      const badgeClass = item.reflowMode === 'NATIVE REFLOW' ? 'badge-native' : 'badge-framed';
      const badgeLabel = item.reflowMode === 'NATIVE REFLOW' ? 'NATIVE' : 'FRAMED';
      const srcUrl = pathToFileURL(item.file).href;
      const itemLabel = item.name ? `${item.name} · ${item.format}` : item.format;
      const warnSuffix = item.warnings.length ? ` · ${item.warnings.length} WARN` : '';
      return `
        <article class="card">
          <div class="frame-stage">
            <div class="frame-wrap">
              <img src="${escapeHtml(srcUrl)}" alt="${escapeHtml(itemLabel)}" />
            </div>
          </div>
          <div class="card-meta">
            <div class="meta-left">
              <span class="fmt-key">${escapeHtml(itemLabel)}</span>
              <span class="fmt-dims">${item.pixelWidth}×${item.pixelHeight}px${escapeHtml(warnSuffix)}</span>
            </div>
            <span class="badge ${badgeClass}">${badgeLabel}</span>
          </div>
        </article>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)} — Contact Sheet</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 2400px;
      height: 1400px;
      overflow: hidden;
      background: radial-gradient(circle at 50% 0%, #151923 0%, #0B0D12 62%, #07080B 100%);
      color: #F2F4F8;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .sheet {
      width: 2400px;
      height: 1400px;
      padding: 56px 72px 52px;
      display: grid;
      grid-template-rows: auto 1fr auto;
      gap: 36px;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      padding-bottom: 24px;
    }
    .eyebrow {
      font-family: ui-monospace, 'Cascadia Mono', 'JetBrains Mono', monospace;
      font-size: 14px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #8C96A9;
      margin-bottom: 8px;
    }
    h1 {
      font-size: 40px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: #F7F8FB;
    }
    .header-right {
      text-align: right;
      font-family: ui-monospace, 'Cascadia Mono', 'JetBrains Mono', monospace;
      font-size: 14px;
      line-height: 1.6;
      color: #9AA4B7;
      font-variant-numeric: tabular-nums;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(${cols}, minmax(0, 1fr));
      grid-template-rows: repeat(${rows}, minmax(0, 1fr));
      gap: 32px;
      min-height: 0;
      min-width: 0;
    }
    .card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 24px;
      display: grid;
      grid-template-rows: 1fr auto;
      gap: 18px;
      min-height: 0;
      min-width: 0;
    }
    .frame-stage {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 0;
      min-width: 0;
      overflow: hidden;
      background: repeating-linear-gradient(
        -45deg,
        rgba(255, 255, 255, 0.014) 0px,
        rgba(255, 255, 255, 0.014) 1px,
        transparent 1px,
        transparent 18px
      );
      border-radius: 6px;
      padding: 12px;
    }
    .frame-wrap {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 0;
      min-width: 0;
    }
    .frame-wrap img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(255, 255, 255, 0.12);
    }
    .card-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.09);
      padding-top: 14px;
    }
    .meta-left {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }
    .fmt-key {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: #F4F6FA;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .fmt-dims {
      font-family: ui-monospace, 'Cascadia Mono', 'JetBrains Mono', monospace;
      font-size: 13px;
      color: #9AA4B7;
      font-variant-numeric: tabular-nums;
    }
    .badge {
      font-family: ui-monospace, 'Cascadia Mono', 'JetBrains Mono', monospace;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.12em;
      padding: 6px 11px;
      border-radius: 999px;
      flex-shrink: 0;
    }
    .badge-native {
      color: #9EF0C0;
      background: rgba(39, 196, 114, 0.16);
      border: 1px solid rgba(74, 222, 144, 0.35);
    }
    .badge-framed {
      color: #FFD28A;
      background: rgba(245, 166, 35, 0.15);
      border: 1px solid rgba(245, 166, 35, 0.35);
    }
    footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: ui-monospace, 'Cascadia Mono', 'JetBrains Mono', monospace;
      font-size: 13px;
      letter-spacing: 0.08em;
      color: #6E788C;
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header>
      <div>
        <div class="eyebrow">GRAPHIC POSTER CRAFT · CAMPAIGN CONTACT SHEET</div>
        <h1>${escapeHtml(title)}</h1>
      </div>
      <div class="header-right">
        <div>${escapeHtml(subtitle)}</div>
        <div>${escapeHtml(timestamp)}</div>
      </div>
    </header>
    <section class="grid">
      ${cardsHtml}
    </section>
    <footer>
      <span>PROPORTIONAL DELIVERABLE PREVIEWS · NO LETTERBOX STRETCH</span>
      <span>${exportsList.length} EXPORT${exportsList.length === 1 ? '' : 'S'}</span>
    </footer>
  </main>
</body>
</html>`;
}

async function exportCampaign() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input && !args.manifest) {
    console.error('Usage: node scripts/export-campaign.mjs <input.html> [--out-dir campaign/] [--formats 3:4,4:5,9:16,1:1,16:9] [--scale 2] [--sheet|--no-sheet] [--audit]');
    console.error('   or: node scripts/export-campaign.mjs --manifest campaign.json [--out-dir campaign/] [--scale 2] [--sheet|--no-sheet] [--audit]');
    process.exit(1);
  }

  let sourceLabel = '';
  let baseName = '';
  let outDir = '';
  let formats = ['3:4', '9:16', '1:1', '16:9'];
  let scale = 2;
  let items = [];

  if (args.manifest) {
    const manifestPath = path.resolve(args.manifest);
    if (!fs.existsSync(manifestPath)) {
      console.error(`Manifest file not found: ${manifestPath}`);
      process.exit(1);
    }
    const manifestDir = path.dirname(manifestPath);
    const manifestData = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (!Array.isArray(manifestData.items) || manifestData.items.length === 0) {
      console.error(`Manifest "${manifestPath}" must define a non-empty "items" array.`);
      process.exit(1);
    }
    sourceLabel = manifestPath;
    baseName = path.basename(manifestPath, path.extname(manifestPath));
    outDir = args.outDir ? path.resolve(args.outDir) : path.join(manifestDir, `${baseName}-campaign`);
    if (Array.isArray(manifestData.formats) && manifestData.formats.length) formats = manifestData.formats;
    if (typeof manifestData.scale === 'number') scale = manifestData.scale;
    items = manifestData.items.map((entry) => {
      const resolvedFile = path.resolve(manifestDir, entry.file);
      const itemName = entry.name || path.basename(resolvedFile, path.extname(resolvedFile));
      return { file: resolvedFile, name: itemName };
    });
  } else {
    const inputPath = path.resolve(args.input);
    if (!fs.existsSync(inputPath)) {
      console.error(`Input file not found: ${inputPath}`);
      process.exit(1);
    }
    sourceLabel = inputPath;
    baseName = path.basename(inputPath, path.extname(inputPath));
    outDir = args.outDir ? path.resolve(args.outDir) : path.join(path.dirname(inputPath), `${baseName}-campaign`);
    items = [{ file: inputPath, name: baseName }];
  }

  if (args.formats && args.formats.length) formats = args.formats;
  if (typeof args.scale === 'number' && !Number.isNaN(args.scale) && args.scale > 0) scale = args.scale;

  for (const item of items) {
    if (!fs.existsSync(item.file)) {
      console.error(`Item HTML not found: ${item.file}`);
      process.exit(1);
    }
  }

  fs.mkdirSync(outDir, { recursive: true });

  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    console.error('Chrome or Edge not found. Pass --browser <path> or set CHROME_PATH.');
    process.exit(1);
  }

  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);
  const exportsList = [];
  let contactSheetPath = null;
  let tempSheetHtml = null;

  try {
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    for (const item of items) {
      for (const fmtKey of formats) {
        const spec = FORMAT_MAP[fmtKey];
        if (!spec) {
          console.warn(`Skipping unknown format "${fmtKey}" (supported: ${Object.keys(FORMAT_MAP).join(', ')})`);
          continue;
        }

        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: spec.width,
          height: spec.height,
          deviceScaleFactor: scale,
          mobile: false,
        });

        const loadDone = cdp.once('Page.loadEventFired');
        await cdp.send('Page.navigate', { url: pathToFileURL(item.file).href });
        await loadDone;

        const evalRes = await cdp.send('Runtime.evaluate', {
          awaitPromise: true,
          returnByValue: true,
          expression: `(async () => {
            document.documentElement.dataset.format = '${fmtKey}';
            if (document.fonts && document.fonts.ready) await document.fonts.ready;
            await Promise.all(Array.from(document.images || []).map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
            if (window.__POSTER_READY__) {
              await Promise.race([Promise.resolve(window.__POSTER_READY__), new Promise((r) => setTimeout(r, 12000))]);
            }
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

            const poster = document.querySelector('#poster');
            if (!poster) {
              return { reflowMode: 'AMBIENT FALLBACK', warnings: ['Missing #poster element'], artW: 0, artH: 0 };
            }

            const r = poster.getBoundingClientRect();
            const targetW = ${spec.width}, targetH = ${spec.height};
            const isNative = Math.abs(r.width - targetW) <= 8 && Math.abs(r.height - targetH) <= 8;
            const reflowMode = isNative ? 'NATIVE REFLOW' : 'AMBIENT FALLBACK';
            const warnings = [];

            if (${args.audit ? 'true' : 'false'}) {
              // 1. Decoded image integrity
              for (const img of Array.from(poster.querySelectorAll('img'))) {
                if (!img.complete || img.naturalWidth === 0) {
                  warnings.push('Broken or undecoded image: ' + (img.getAttribute('src') || '(inline)'));
                }
              }

              // 2. Artboard overflow check
              if (poster.scrollWidth > r.width + 2) {
                warnings.push('Horizontal overflow on #poster (' + poster.scrollWidth + 'px > ' + Math.round(r.width) + 'px)');
              }
              if (poster.scrollHeight > r.height + 2) {
                warnings.push('Vertical overflow on #poster (' + poster.scrollHeight + 'px > ' + Math.round(r.height) + 'px)');
              }

              // 3. Visible text edge-clipping check (skipping aria-hidden decorative layers and SVG)
              const isExcluded = (el) => {
                let cur = el;
                while (cur && cur !== poster) {
                  if (cur.getAttribute && cur.getAttribute('aria-hidden') === 'true') return true;
                  if (cur.namespaceURI === 'http://www.w3.org/2000/svg') return true;
                  cur = cur.parentElement;
                }
                return false;
              };
              const walker = document.createTreeWalker(poster, NodeFilter.SHOW_TEXT);
              let node;
              while ((node = walker.nextNode())) {
                const txt = node.textContent.replace(/\\s+/g, ' ').trim();
                if (!txt) continue;
                const el = node.parentElement;
                if (!el || ['SCRIPT', 'STYLE', 'TITLE', 'DEFS'].includes(el.tagName) || isExcluded(el)) continue;
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) continue;
                const range = document.createRange();
                range.selectNodeContents(node);
                const rects = Array.from(range.getClientRects()).filter((rr) => rr.width > 1 && rr.height > 1);
                if (!rects.length) continue;
                const bbox = range.getBoundingClientRect();
                const lx = bbox.left - r.left;
                const ty = bbox.top - r.top;
                const rx = bbox.right - r.left;
                const by = bbox.bottom - r.top;
                if (lx < -4 || ty < -4 || rx > r.width + 4 || by > r.height + 4) {
                  warnings.push('Text clipped: "' + txt.slice(0, 32) + '" (' + Math.round(lx) + ',' + Math.round(ty) + ' -> ' + Math.round(rx) + ',' + Math.round(by) + ')');
                }
              }
            }

            // If the poster did not natively reflow to targetW x targetH via [data-format], frame it cleanly on a color-matched ambient stage
            if (!isNative) {
              const bgCol = getComputedStyle(poster).backgroundColor || '#0D0E12';
              document.body.style.margin = '0';
              document.body.style.padding = '0';
              document.body.style.width = targetW + 'px';
              document.body.style.height = targetH + 'px';
              document.body.style.overflow = 'hidden';
              document.body.style.display = 'grid';
              document.body.style.placeItems = 'center';
              document.body.style.background = 'radial-gradient(ellipse 80% 80% at 50% 50%, ' + bgCol + ' 0%, #050507 100%)';

              const pad = Math.min(targetW, targetH) * 0.045;
              const fitScale = Math.min((targetW - pad * 2) / r.width, (targetH - pad * 2) / r.height);
              poster.style.transformOrigin = 'center center';
              poster.style.transform = 'scale(' + fitScale.toFixed(4) + ')';
              poster.style.boxShadow = '0 30px 90px rgba(0, 0, 0, 0.55)';
            }

            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            return { reflowMode, warnings, artW: Math.round(r.width), artH: Math.round(r.height) };
          })()`,
        });

        const { reflowMode, warnings } = evalRes.result.value || { reflowMode: 'AMBIENT FALLBACK', warnings: [] };
        const outFile = path.join(outDir, `${item.name}-${spec.slug}.png`);
        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          clip: { x: 0, y: 0, width: spec.width, height: spec.height, scale: 1 },
        });
        fs.writeFileSync(outFile, Buffer.from(shot.data, 'base64'));

        const record = {
          ...(args.manifest ? { name: item.name } : {}),
          format: fmtKey,
          slug: spec.slug,
          width: spec.width,
          height: spec.height,
          pixelWidth: spec.width * scale,
          pixelHeight: spec.height * scale,
          reflowMode,
          warnings,
          file: outFile,
        };
        exportsList.push(record);

        const labelPrefix = args.manifest ? `${item.name} ` : '';
        console.log(`Exported ${labelPrefix}[${fmtKey}] ${record.pixelWidth}x${record.pixelHeight} PNG (${reflowMode}) -> ${outFile}`);
        if (args.audit) {
          if (warnings.length) {
            for (const w of warnings) console.warn(`  [WARN] [${fmtKey}] ${w}`);
          } else {
            console.log(`  [AUDIT OK] [${fmtKey}] 0 overflow / clipping / image warnings`);
          }
        }
      }
    }

    const generatedAt = new Date().toISOString();

    if (args.sheet && exportsList.length > 0) {
      tempSheetHtml = path.join(outDir, `.tmp-${baseName}-contact-sheet.html`);
      contactSheetPath = path.join(outDir, `${baseName}-contact-sheet.png`);
      const nativeCount = exportsList.filter((e) => e.reflowMode === 'NATIVE REFLOW').length;
      const html = buildContactSheetHtml({
        title: baseName,
        subtitle: `SCALE ${scale}x · ${nativeCount}/${exportsList.length} NATIVE REFLOW`,
        timestamp: generatedAt.replace('T', ' ').slice(0, 19) + ' UTC',
        exportsList,
      });
      fs.writeFileSync(tempSheetHtml, html, 'utf8');

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 2400,
        height: 1400,
        deviceScaleFactor: 1,
        mobile: false,
      });

      const sheetLoadDone = cdp.once('Page.loadEventFired');
      await cdp.send('Page.navigate', { url: pathToFileURL(tempSheetHtml).href });
      await sheetLoadDone;

      await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          await Promise.all(Array.from(document.images || []).map((img) => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        })()`,
      });

      const sheetShot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        clip: { x: 0, y: 0, width: 2400, height: 1400, scale: 1 },
      });
      fs.writeFileSync(contactSheetPath, Buffer.from(sheetShot.data, 'base64'));
      console.log(`Contact Sheet [2400x1400] PNG -> ${contactSheetPath}`);
    }

    const manifestOutPath = path.join(outDir, 'campaign-manifest.json');
    const manifestOutput = {
      source: sourceLabel,
      generatedAt,
      scale,
      contactSheet: contactSheetPath,
      exports: exportsList,
    };
    fs.writeFileSync(manifestOutPath, JSON.stringify(manifestOutput, null, 2), 'utf8');
    console.log(`Campaign Manifest -> ${manifestOutPath}`);
  } finally {
    if (tempSheetHtml && fs.existsSync(tempSheetHtml)) {
      fs.unlinkSync(tempSheetHtml);
    }
    cdp.close();
    proc.kill();
  }
}

exportCampaign().catch((err) => {
  console.error(err);
  process.exit(1);
});
