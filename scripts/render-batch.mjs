#!/usr/bin/env node
/**
 * Zero-Dependency Batch Poster Renderer (Node 22+)
 *
 * Renders a parameterized HTML poster template across every row of a JSON or
 * RFC-4180 CSV dataset using a single persistent headless Chrome/Edge instance.
 *
 * Placeholder syntax inside <template.html>:
 *   {{{key}}}  -> raw unescaped value
 *   {{key}}    -> HTML-escaped value
 *
 * Optionally runs artboard overflow / text clipping / broken-image audits
 * (--audit), generates a 2400x1400 dark-studio contact sheet (--sheet, default on),
 * and writes <outDir>/batch-manifest.json.
 *
 * Usage:
 *   node scripts/render-batch.mjs <template.html> --data <items.json|items.csv> [--out-dir batch/] [--scale 2] [--sheet|--no-sheet] [--audit] [--browser <path>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CDPClient, escapeHtml, findBrowser, launchBrowser, waitForPosterReady } from './_cdp.mjs';

function printHelp() {
  console.log(`Usage:
  node scripts/render-batch.mjs <template.html> --data <items.json|items.csv>
    [--out-dir batch/] [--scale 2] [--sheet|--no-sheet] [--audit] [--browser <path>]`);
}

function parseArgs(argv) {
  const args = {
    template: null,
    data: null,
    outDir: 'batch',
    scale: 2,
    sheet: true,
    audit: false,
    browser: process.env.CHROME_PATH || null,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') args.help = true;
    else if (a === '--data' || a === '-d') args.data = argv[++i];
    else if (a === '--out-dir' || a === '-o') args.outDir = argv[++i];
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--sheet') args.sheet = true;
    else if (a === '--no-sheet') args.sheet = false;
    else if (a === '--audit') args.audit = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (!a.startsWith('-') && !args.template) args.template = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

/**
 * RFC-4180 compliant CSV parser (zero dependencies).
 * Handles quoted fields, embedded commas/newlines, escaped double quotes (""),
 * UTF-8 BOM, and CRLF/LF/CR line endings.
 */
function parseCsv(text) {
  const src = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        row.push(field);
        field = '';
        rows.push(row);
        row = [];
        if (src[i + 1] === '\n') i++;
      } else if (ch === '\n') {
        row.push(field);
        field = '';
        rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
  }

  if (inQuotes) {
    throw new Error('Malformed CSV: unterminated quoted field.');
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmpty = rows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
  if (nonEmpty.length === 0) return [];

  const headers = nonEmpty[0].map((h) => h.trim());
  const items = [];
  for (let r = 1; r < nonEmpty.length; r++) {
    const cells = nonEmpty[r];
    if (cells.every((c) => c === '')) continue;
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      if (!key) continue;
      obj[key] = cells[c] ?? '';
    }
    items.push(obj);
  }
  return items;
}

function loadDataset(dataPath) {
  const ext = path.extname(dataPath).toLowerCase();
  const raw = fs.readFileSync(dataPath, 'utf8');
  let items;
  if (ext === '.json') {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) items = parsed;
    else if (parsed && Array.isArray(parsed.items)) items = parsed.items;
    else throw new Error('JSON data must be an array of objects or an object with an "items" array.');
  } else if (ext === '.csv') {
    items = parseCsv(raw);
  } else {
    throw new Error(`Unsupported data format "${ext}". Use .json or .csv.`);
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error(`Dataset is empty: ${dataPath}`);
  }
  for (let i = 0; i < items.length; i++) {
    if (!items[i] || typeof items[i] !== 'object' || Array.isArray(items[i])) {
      throw new Error(`Dataset row ${i} must be an object.`);
    }
  }
  return items;
}

function slugify(value, fallback) {
  const cleaned = String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return cleaned || fallback;
}

function lookupValue(item, key) {
  if (Object.prototype.hasOwnProperty.call(item, key)) {
    return item[key] ?? '';
  }
  if (key.includes('.')) {
    const parts = key.split('.');
    let cur = item;
    for (const p of parts) {
      if (cur == null || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, p)) {
        return '';
      }
      cur = cur[p];
    }
    return cur ?? '';
  }
  return '';
}

function renderTemplate(templateHtml, item) {
  // Replace triple-brace raw placeholders first, then double-brace escaped ones.
  return templateHtml
    .replace(/\{\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}\}/g, (_, key) => String(lookupValue(item, key)))
    .replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_, key) => escapeHtml(lookupValue(item, key)));
}

function buildContactSheetHtml({ title, subtitle, items, auditEnabled }) {
  const count = items.length;
  const cols = count <= 1 ? 1 : count <= 2 ? 2 : count <= 4 ? Math.min(count, 4) : count <= 6 ? 3 : count <= 8 ? 4 : count <= 12 ? 4 : count <= 15 ? 5 : 6;
  const rows = Math.ceil(count / cols);

  const cards = items
    .map((item) => {
      const warnCount = (item.warnings || []).length;
      const badgeClass = warnCount > 0 ? 'badge warn' : 'badge ok';
      const badgeLabel = warnCount > 0 ? `WARN (${warnCount})` : auditEnabled ? 'AUDIT PASS' : 'PASS';
      const imgUrl = pathToFileURL(item.file).href;
      return `
      <div class="card">
        <div class="thumb-wrap">
          <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.slug)}" />
        </div>
        <div class="meta">
          <div class="meta-left">
            <div class="label">${escapeHtml(item.slug)}</div>
            <div class="dims">${item.width}×${item.height} · ${item.pixelWidth}×${item.pixelHeight}px</div>
          </div>
          <span class="${badgeClass}">${escapeHtml(badgeLabel)}</span>
        </div>
      </div>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 2400px;
    height: 1400px;
    overflow: hidden;
    background: #0B0D12;
    color: #F4F6FA;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Helvetica, Arial, sans-serif;
  }
  .sheet {
    width: 2400px;
    height: 1400px;
    padding: 48px 56px;
    display: flex;
    flex-direction: column;
    gap: 28px;
    background:
      radial-gradient(ellipse 70% 50% at 85% 0%, rgba(56, 189, 248, 0.08), transparent 60%),
      radial-gradient(ellipse 60% 50% at 15% 100%, rgba(99, 102, 241, 0.06), transparent 60%),
      #0B0D12;
  }
  .header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 18px;
    flex: 0 0 auto;
  }
  .header-title {
    display: flex;
    align-items: baseline;
    gap: 18px;
  }
  .kicker {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #38BDF8;
  }
  h1 {
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #F8FAFC;
  }
  .subtitle {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #94A3B8;
  }
  .grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(${cols}, minmax(0, 1fr));
    grid-template-rows: repeat(${rows}, minmax(0, 1fr));
    gap: 20px;
  }
  .card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    min-height: 0;
  }
  .thumb-wrap {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #06070A;
    border-radius: 8px;
    overflow: hidden;
    padding: 8px;
  }
  .thumb-wrap img {
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
    object-fit: contain;
    display: block;
    border-radius: 4px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
  }
  .meta {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-width: 0;
  }
  .meta-left {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .label {
    font-size: 14px;
    font-weight: 600;
    color: #F1F5F9;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dims {
    font-size: 11px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #94A3B8;
  }
  .badge {
    flex: 0 0 auto;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 4px 8px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .badge.ok {
    background: rgba(16, 185, 129, 0.16);
    color: #34D399;
    border: 1px solid rgba(52, 211, 153, 0.35);
  }
  .badge.warn {
    background: rgba(245, 158, 11, 0.16);
    color: #FBBF24;
    border: 1px solid rgba(251, 191, 36, 0.35);
  }
</style>
</head>
<body>
  <div class="sheet">
    <header class="header">
      <div class="header-title">
        <span class="kicker">Batch Series</span>
        <h1>${escapeHtml(title)}</h1>
      </div>
      <div class="subtitle">${escapeHtml(subtitle)}</div>
    </header>
    <main class="grid">
      ${cards}
    </main>
  </div>
</body>
</html>`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  if (!args.template || !args.data) {
    printHelp();
    throw new Error('Both <template.html> and --data <items.json|items.csv> are required.');
  }
  if (!Number.isFinite(args.scale) || args.scale <= 0) {
    throw new Error(`Invalid --scale value: ${args.scale}`);
  }

  const templatePath = path.resolve(args.template);
  const dataPath = path.resolve(args.data);
  if (!fs.existsSync(templatePath)) throw new Error(`Template not found: ${templatePath}`);
  if (!fs.existsSync(dataPath)) throw new Error(`Data file not found: ${dataPath}`);

  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    throw new Error('Could not locate Chrome/Edge. Install Chrome/Edge or pass --browser <path>.');
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  const templateDir = path.dirname(templatePath);
  const items = loadDataset(dataPath);
  const outDir = path.resolve(args.outDir || 'batch');
  fs.mkdirSync(outDir, { recursive: true });

  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);
  const results = [];
  const usedSlugs = new Map();
  let contactSheetPath = null;

  try {
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    const timestamp = Date.now();

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const fallbackSlug = `item-${String(i + 1).padStart(2, '0')}`;
      const rawName = item.slug || item.id || item.name || item.title || item.headline || fallbackSlug;
      let slug = slugify(rawName, fallbackSlug);
      const seenCount = usedSlugs.get(slug) || 0;
      usedSlugs.set(slug, seenCount + 1);
      if (seenCount > 0) slug = `${slug}-${seenCount + 1}`;

      const renderedHtml = renderTemplate(templateHtml, item);
      const tmpHtmlPath = path.join(templateDir, `._batch_tmp_${timestamp}_${i}.html`);

      try {
        fs.writeFileSync(tmpHtmlPath, renderedHtml, 'utf8');

        // Start with a roomy viewport so #poster lays out naturally before measuring
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: 1920,
          height: 1920,
          deviceScaleFactor: args.scale,
          mobile: false,
        });

        const loadDone = cdp.once('Page.loadEventFired');
        await cdp.send('Page.navigate', { url: pathToFileURL(tmpHtmlPath).href });
        await loadDone;

        await waitForPosterReady(cdp);

        const measureEval = await cdp.send('Runtime.evaluate', {
          awaitPromise: true,
          returnByValue: true,
          expression: `(() => {
            const poster = document.querySelector('#poster');
            const target = poster || document.documentElement;
            const r = target.getBoundingClientRect();
            const width = Math.max(1, Math.round(r.width || document.documentElement.scrollWidth || 1080));
            const height = Math.max(1, Math.round(r.height || document.documentElement.scrollHeight || 1350));
            const warnings = [];

            if (!poster) {
              warnings.push('Missing #poster element (used documentElement bounds)');
            }

            if (${args.audit ? 'true' : 'false'} && poster) {
              // 1. Broken or undecoded images
              for (const img of Array.from(poster.querySelectorAll('img'))) {
                if (!img.complete || img.naturalWidth === 0) {
                  warnings.push('Broken or undecoded image: ' + (img.getAttribute('src') || '(inline)'));
                }
              }

              // 2. Artboard overflow
              if (poster.scrollWidth > r.width + 2) {
                warnings.push('Horizontal overflow on #poster (' + poster.scrollWidth + 'px > ' + Math.round(r.width) + 'px)');
              }
              if (poster.scrollHeight > r.height + 2) {
                warnings.push('Vertical overflow on #poster (' + poster.scrollHeight + 'px > ' + Math.round(r.height) + 'px)');
              }

              // 3. Visible text edge-clipping (skipping aria-hidden decorative layers and SVG)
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

            return {
              x: r.left + window.scrollX,
              y: r.top + window.scrollY,
              width,
              height,
              warnings,
            };
          })()`,
        });

        const metrics = measureEval.result.value;
        const vpW = Math.max(metrics.width, Math.ceil(metrics.x + metrics.width));
        const vpH = Math.max(metrics.height, Math.ceil(metrics.y + metrics.height));

        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: vpW,
          height: vpH,
          deviceScaleFactor: args.scale,
          mobile: false,
        });

        // Re-measure final coordinates after viewport update in case body centers #poster
        const clipEval = await cdp.send('Runtime.evaluate', {
          awaitPromise: true,
          returnByValue: true,
          expression: `(async () => {
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const el = document.querySelector('#poster') || document.documentElement;
            const r = el.getBoundingClientRect();
            return {
              x: Math.max(0, r.left + window.scrollX),
              y: Math.max(0, r.top + window.scrollY),
              width: Math.max(1, Math.round(r.width || ${metrics.width})),
              height: Math.max(1, Math.round(r.height || ${metrics.height})),
            };
          })()`,
        });
        const clip = clipEval.result.value;

        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          clip: {
            x: clip.x,
            y: clip.y,
            width: clip.width,
            height: clip.height,
            scale: 1,
          },
        });

        const outFile = path.join(outDir, `${slug}.png`);
        fs.writeFileSync(outFile, Buffer.from(shot.data, 'base64'));

        const record = {
          index: i,
          slug,
          width: clip.width,
          height: clip.height,
          pixelWidth: Math.round(clip.width * args.scale),
          pixelHeight: Math.round(clip.height * args.scale),
          warnings: metrics.warnings || [],
          file: outFile,
        };
        results.push(record);

        console.log(`[${i + 1}/${items.length}] ${slug} (${record.pixelWidth}x${record.pixelHeight}px) -> ${outFile}`);
        if (args.audit) {
          if (record.warnings.length) {
            for (const w of record.warnings) console.warn(`  [WARN] ${slug}: ${w}`);
          } else {
            console.log(`  [AUDIT OK] ${slug}: 0 overflow / clipping / image warnings`);
          }
        }
      } finally {
        try {
          if (fs.existsSync(tmpHtmlPath)) fs.unlinkSync(tmpHtmlPath);
        } catch {
          // Ignore cleanup errors on temp file
        }
      }
    }

    // Contact sheet (2400x1400 dark studio)
    if (args.sheet && results.length > 0) {
      contactSheetPath = path.join(outDir, 'batch-contact-sheet.png');
      const tmpSheetHtml = path.join(outDir, `._batch_sheet_tmp_${Date.now()}.html`);
      const passedCount = results.filter((r) => r.warnings.length === 0).length;
      const sheetHtml = buildContactSheetHtml({
        title: path.basename(templatePath, path.extname(templatePath)),
        subtitle: `${results.length} ITEMS · SCALE ${args.scale}x · ${passedCount}/${results.length} CLEAN`,
        items: results,
        auditEnabled: args.audit,
      });

      try {
        fs.writeFileSync(tmpSheetHtml, sheetHtml, 'utf8');
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: 2400,
          height: 1400,
          deviceScaleFactor: 1,
          mobile: false,
        });
        const sheetLoad = cdp.once('Page.loadEventFired');
        await cdp.send('Page.navigate', { url: pathToFileURL(tmpSheetHtml).href });
        await sheetLoad;
        await waitForPosterReady(cdp);

        const sheetShot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          clip: { x: 0, y: 0, width: 2400, height: 1400, scale: 1 },
        });
        fs.writeFileSync(contactSheetPath, Buffer.from(sheetShot.data, 'base64'));
        console.log(`Contact sheet saved -> ${contactSheetPath}`);
      } finally {
        try {
          if (fs.existsSync(tmpSheetHtml)) fs.unlinkSync(tmpSheetHtml);
        } catch {
          // Ignore cleanup errors on temp file
        }
      }
    }

    const manifest = {
      template: templatePath,
      data: dataPath,
      generatedAt: new Date().toISOString(),
      scale: args.scale,
      contactSheet: contactSheetPath,
      items: results,
    };
    const manifestPath = path.join(outDir, 'batch-manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    console.log(`Batch manifest saved -> ${manifestPath}`);
  } finally {
    cdp.close();
    proc.kill();
  }
}

main().catch((err) => {
  console.error(`[ERROR] ${err.message}`);
  process.exit(1);
});
