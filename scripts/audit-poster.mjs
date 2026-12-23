#!/usr/bin/env node
/**
 * Zero-dependency Senior Poster QA & Layout Linter (Node 22+)
 *
 * Launches headless Chrome/Edge via CDP, waits for fonts, images, and window.__POSTER_READY__,
 * detects the TRUE artboard dimensions (never silently substituting the viewport size),
 * counts BOTH HTML and visible SVG text, and FAILS whenever a check cannot run.
 *
 * Usage:
 *   node scripts/audit-poster.mjs <input.html> [--format 3:4|4:5|9:16|1:1|16:9] [--allow-empty-text] [--json] [--strict] [--browser /path/to/chrome]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CDPClient, findBrowser, FORMAT_MAP, launchBrowser, waitForPosterReady } from './_cdp.mjs';

function parseArgs(argv) {
  const args = {
    input: null,
    format: null,
    allowEmptyText: false,
    json: false,
    strict: false,
    browser: process.env.CHROME_PATH || null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--format') args.format = argv[++i];
    else if (a === '--allow-empty-text') args.allowEmptyText = true;
    else if (a === '--json') args.json = true;
    else if (a === '--strict') args.strict = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (!a.startsWith('-') && !args.input) args.input = a;
  }
  return args;
}

async function runAudit() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error('Usage: node scripts/audit-poster.mjs <input.html> [--format 3:4|4:5|9:16|1:1|16:9] [--allow-empty-text] [--json] [--strict]');
    process.exit(1);
  }
  if (args.format && !FORMAT_MAP[args.format]) {
    console.error(`Invalid --format "${args.format}". Supported: ${Object.keys(FORMAT_MAP).join(', ')}`);
    process.exit(1);
  }
  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }
  const browserPath = findBrowser(args.browser);
  if (!browserPath) {
    console.error('Chrome or Edge not found. Pass --browser <path> or set CHROME_PATH.');
    process.exit(1);
  }

  const fmt = args.format ? FORMAT_MAP[args.format] : null;
  const probeW = fmt ? fmt.width : 2400;
  const probeH = fmt ? fmt.height : 2400;
  const { proc, pageWsUrl } = await launchBrowser(browserPath);
  const cdp = new CDPClient(pageWsUrl);

  try {
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: probeW,
      height: probeH,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const loadDone = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: pathToFileURL(inputPath).href });
    await loadDone;

    if (args.format) {
      await cdp.send('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => { document.documentElement.dataset.format = ${JSON.stringify(args.format)}; })()`,
      });
    }

    await waitForPosterReady(cdp, 12000);

    // Measure the REAL artboard size (never silently fall back to the probe viewport!)
    const sizeRes = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const probeW = ${probeW};
        const probeH = ${probeH};
        const parseDim = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          if (r.width > 10 && r.height > 10) return { x: r.x, y: r.y, width: Math.round(r.width), height: Math.round(r.height) };
          return null;
        };
        const parseSvgExplicit = (svg) => {
          const wAttr = svg.getAttribute('width');
          const hAttr = svg.getAttribute('height');
          if (wAttr && hAttr && /^\\d+(\\.\\d+)?(px)?$/.test(wAttr.trim()) && /^\\d+(\\.\\d+)?(px)?$/.test(hAttr.trim())) {
            const w = Math.round(parseFloat(wAttr));
            const h = Math.round(parseFloat(hAttr));
            if (w > 10 && h > 10) {
              const r = svg.getBoundingClientRect();
              return { x: r.x, y: r.y, width: w, height: h };
            }
          }
          const vb = svg.getAttribute('viewBox');
          if (vb) {
            const parts = vb.trim().split(/[\\s,]+/).map(Number);
            if (parts.length === 4 && parts[2] > 10 && parts[3] > 10) {
              const r = svg.getBoundingClientRect();
              return { x: r.x, y: r.y, width: Math.round(parts[2]), height: Math.round(parts[3]) };
            }
          }
          return null;
        };

        let el = document.querySelector('#poster');
        let source = '#poster';
        if (!el) { el = document.querySelector('[data-artboard]'); source = '[data-artboard]'; }
        if (!el) { el = document.querySelector('main'); source = 'main'; }
        if (!el) {
          const svgs = Array.from(document.querySelectorAll('body > svg, body > div > svg')).filter((s) => {
            const r = s.getBoundingClientRect();
            return Math.max(r.width, parseFloat(s.getAttribute('width') || 0)) >= 200;
          });
          if (svgs.length === 1) { el = svgs[0]; source = 'svg'; }
        }
        if (!el) {
          const children = Array.from(document.body.children).filter((c) => !['SCRIPT', 'STYLE'].includes(c.tagName));
          if (children.length === 1) { el = children[0]; source = children[0].tagName.toLowerCase(); }
        }
        if (!el) { el = document.body; source = 'body'; }

        let box = (el.tagName && el.tagName.toLowerCase() === 'svg') ? (parseSvgExplicit(el) || parseDim(el)) : parseDim(el);
        const matchesProbeViewport = box && Math.abs(box.width - probeW) <= 2 && Math.abs(box.height - probeH) <= 2;

        // If the element stretched to fill the probe viewport, try inline/computed CSS dimensions or SVG viewBox
        if (matchesProbeViewport && source !== '#poster' && source !== '[data-artboard]') {
          const innerSvg = el.querySelector('svg');
          const svgBox = innerSvg ? parseSvgExplicit(innerSvg) : null;
          if (svgBox && !(Math.abs(svgBox.width - probeW) <= 2 && Math.abs(svgBox.height - probeH) <= 2)) {
            box = svgBox;
            source = 'inner-svg';
          }
        }

        return {
          source,
          box,
          matchesProbeViewport: Boolean(matchesProbeViewport),
        };
      })()`,
    });

    if (!sizeRes.result || !sizeRes.result.value || !sizeRes.result.value.box) {
      throw new Error('Could not determine poster artboard dimensions.');
    }
    const { source: artboardSource, box, matchesProbeViewport } = sizeRes.result.value;
    if (box.width < 100 || box.height < 100) {
      throw new Error(`Invalid measured artboard dimensions: ${box.width}x${box.height}px (source: ${artboardSource}).`);
    }

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: fmt ? fmt.width : box.width,
      height: fmt ? fmt.height : box.height,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Re-measure after resizing viewport to exact artboard size
    const shotRes = await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const sel = ${JSON.stringify(artboardSource)};
        let el = sel === '#poster' ? document.querySelector('#poster')
               : sel === '[data-artboard]' ? document.querySelector('[data-artboard]')
               : sel === 'main' ? document.querySelector('main')
               : sel === 'inner-svg' ? document.querySelector('svg')
               : sel === 'svg' ? document.querySelector('svg')
               : sel === 'body' ? document.body
               : document.body.firstElementChild;
        if (!el) el = document.body;
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, width: Math.round(r.width), height: Math.round(r.height) };
      })()`,
    });
    const fb = shotRes.result.value;
    if (!fb || fb.width < 100 || fb.height < 100) {
      throw new Error(`Artboard collapsed after viewport resize (${fb ? `${fb.width}x${fb.height}` : 'null'}).`);
    }
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      clip: { x: Math.max(0, fb.x), y: Math.max(0, fb.y), width: fb.width, height: fb.height, scale: 1 },
    });
    if (!shot || !shot.data) {
      throw new Error('Failed to capture rendered screenshot for pixel audit.');
    }

    // Run comprehensive DOM + SVG + Pixel Contrast + Gamut + Anti-AI-Slop audit inside Chromium
    const evalRes = await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const targetFormat = ${JSON.stringify(args.format || null)};
        const allowEmptyText = ${args.allowEmptyText ? 'true' : 'false'};
        const artboardSource = ${JSON.stringify(artboardSource)};
        const matchesProbeViewport = ${matchesProbeViewport ? 'true' : 'false'};
        const sel = artboardSource;
        let poster = sel === '#poster' ? document.querySelector('#poster')
                   : sel === '[data-artboard]' ? document.querySelector('[data-artboard]')
                   : sel === 'main' ? document.querySelector('main')
                   : (sel === 'svg' || sel === 'inner-svg') ? document.querySelector('svg')
                   : sel === 'body' ? document.body
                   : document.body.firstElementChild;
        if (!poster) poster = document.body;
        const pr = poster.getBoundingClientRect();
        const errors = [];
        const warnings = [];
        const advisories = [];

        if (!targetFormat && matchesProbeViewport && artboardSource !== '#poster' && artboardSource !== '[data-artboard]') {
          errors.push(\`Artboard size could not be determined independently (element "\${artboardSource}" filled the \${Math.round(pr.width)}x\${Math.round(pr.height)} probe viewport). Add id="poster" with explicit pixel width and height.\`);
        }

        // Decode captured poster screenshot onto canvas for real pixel luminance & CMYK gamut sampling
        const imgObj = new Image();
        await new Promise((res, rej) => {
          imgObj.onload = res;
          imgObj.onerror = () => rej(new Error('Failed to decode captured poster screenshot.'));
          imgObj.src = 'data:image/png;base64,${shot.data}';
        });
        const sc = document.createElement('canvas');
        sc.width = imgObj.width;
        sc.height = imgObj.height;
        const sctx = sc.getContext('2d');
        if (!sctx) errors.push('Canvas 2D context unavailable for pixel contrast audit.');
        sctx.drawImage(imgObj, 0, 0);
        const pixels = sctx.getImageData(0, 0, sc.width, sc.height).data;
        if (!pixels || pixels.length === 0) errors.push('Pixel buffer empty — could not run contrast/gamut checks.');

        const relLum = (r, g, b) => {
          const lin = [r, g, b].map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
        };
        const contrastRatio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        const parseRGB = (str) => {
          if (!str) return null;
          const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
          if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
          const h = str.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
          if (h) {
            let hex = h[1];
            if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
            return { r: parseInt(hex.slice(0, 2), 16), g: parseInt(hex.slice(2, 4), 16), b: parseInt(hex.slice(4, 6), 16), a: 1 };
          }
          return null;
        };

        // 1. Image Asset Integrity
        const imgs = Array.from(poster.querySelectorAll('img'));
        const brokenImgs = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src'));
        if (brokenImgs.length) errors.push(\`Broken images: \${brokenImgs.join(', ')}\`);

        // 2. Webfonts Loaded Check + Anti-AI-Slop 2-font-family ceiling
        const loadedFonts = Array.from(document.fonts || []).filter((f) => f.status === 'loaded').map((f) => f.family.replace(/['"]/g, ''));
        const uniqueFonts = [...new Set(loadedFonts)];
        const failedFonts = Array.from(document.fonts || []).filter((f) => f.status === 'error').map((f) => f.family.replace(/['"]/g, ''));
        if (failedFonts.length) {
          errors.push(\`Webfont(s) failed to load: \${[...new Set(failedFonts)].join(', ')}\`);
        }
        const hasFontLink = Boolean(document.querySelector('link[href*="fonts.googleapis.com"], link[href*="fonts.bunny.net"]'));
        if (hasFontLink && uniqueFonts.length === 0) {
          errors.push('Declared external webfont stylesheet loaded 0 webfonts.');
        }
        if (uniqueFonts.length > 2) {
          const monoRe = /mono|code|courier|consolas/i;
          const nonMono = uniqueFonts.filter((f) => !monoRe.test(f));
          const superPrefix = uniqueFonts[0].split(/\s+/)[0];
          const sameSuperfamily = uniqueFonts.every((f) => f.startsWith(superPrefix));
          const allowedThird = uniqueFonts.length === 3 && (nonMono.length <= 2 || sameSuperfamily);
          if (!allowedThird) {
            warnings.push(\`Exceeds 2-font-family ceiling (\${uniqueFonts.length} loaded: \${uniqueFonts.join(', ')})\`);
          }
        }

        // 3. Gather Visible Text Leaf Blocks — HTML AND visible SVG <text>
        const isHiddenOrDecorative = (el) => {
          let cur = el;
          while (cur && cur !== poster) {
            if (cur.getAttribute && cur.getAttribute('aria-hidden') === 'true') return true;
            const tn = (cur.tagName || '').toLowerCase();
            if (['defs', 'clippath', 'mask', 'pattern', 'symbol', 'script', 'style', 'title', 'desc'].includes(tn)) return true;
            cur = cur.parentElement;
          }
          return false;
        };

        const isBackdropOnly = (el) => {
          let cur = el;
          while (cur && cur !== poster) {
            if (cur.classList && cur.classList.contains('layer-backdrop-type')) return true;
            cur = cur.parentElement;
          }
          return false;
        };

        const textNodes = [];
        // 3a. HTML text nodes (skip SVG namespace here; handled cleanly in 3b)
        const walker = document.createTreeWalker(poster, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const txt = node.textContent.replace(/\\s+/g, ' ').trim();
          if (!txt) continue;
          const el = node.parentElement;
          if (!el || el.namespaceURI === 'http://www.w3.org/2000/svg') continue;
          if (['SCRIPT', 'STYLE', 'TITLE', 'DEFS'].includes(el.tagName)) continue;
          if (isHiddenOrDecorative(el) || isBackdropOnly(el)) continue;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const rects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
          if (!rects.length) continue;
          const bbox = range.getBoundingClientRect();
          textNodes.push({
            kind: 'html',
            text: txt,
            tag: el.tagName,
            fontSize: parseFloat(cs.fontSize),
            fontFamily: cs.fontFamily,
            color: cs.color,
            bgColor: cs.backgroundColor,
            tabular: cs.fontVariantNumeric,
            rect: { x: bbox.left - pr.left, y: bbox.top - pr.top, w: bbox.width, h: bbox.height },
            lineCount: rects.length,
            el,
          });
        }

        // 3b. Visible SVG <text> elements (never double-count child <tspan>)
        const svgTextEls = Array.from(poster.querySelectorAll('svg text')).filter((t) => {
          if (!t.textContent || !t.textContent.replace(/\\s+/g, ' ').trim()) return false;
          if (isHiddenOrDecorative(t)) return false;
          const cs = getComputedStyle(t);
          return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) >= 0.1;
        });
        for (const t of svgTextEls) {
          const txt = t.textContent.replace(/\\s+/g, ' ').trim();
          const cs = getComputedStyle(t);
          const r = t.getBoundingClientRect();
          if (r.width <= 1 || r.height <= 1) continue;
          const rawFs = parseFloat(t.getAttribute('font-size') || cs.fontSize || 0);
          // Scale fontSize approximately to rendered CSS px if inside a scaled viewBox
          const svgRoot = t.ownerSVGElement;
          let effFs = rawFs;
          if (svgRoot) {
            const vb = svgRoot.viewBox && svgRoot.viewBox.baseVal;
            const sr = svgRoot.getBoundingClientRect();
            if (vb && vb.width > 0 && sr.width > 0) {
              effFs = rawFs * (sr.width / vb.width);
            }
          }
          const fillAttr = t.getAttribute('fill');
          const colorStr = (fillAttr && !fillAttr.startsWith('url(')) ? fillAttr : cs.fill;
          textNodes.push({
            kind: 'svg',
            text: txt,
            tag: 'SVG:TEXT',
            fontSize: effFs,
            fontFamily: cs.fontFamily,
            color: colorStr,
            bgColor: 'rgba(0, 0, 0, 0)',
            tabular: cs.fontVariantNumeric,
            rect: { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height },
            lineCount: 1,
            el: t,
          });
        }

        // Factor semantic non-aria-hidden display headings inside .layer-backdrop-type (2.5D interlock headlines)
        const backdropHeadings = Array.from(poster.querySelectorAll('.layer-backdrop-type h1, .layer-backdrop-type h2, .layer-backdrop-type .hero-title')).filter((el) => {
          if (!el.textContent || !el.textContent.trim()) return false;
          if (isHiddenOrDecorative(el)) return false;
          const cs = getComputedStyle(el);
          return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) >= 0.1;
        });
        const backdropHeadingSizes = backdropHeadings.map((el) => parseFloat(getComputedStyle(el).fontSize || 0));
        const backdropWords = backdropHeadings.map((el) => el.textContent.replace(/\\s+/g, ' ').trim());

        const title3d = poster.querySelector('#title-3d');
        const title3dPx = title3d ? Math.round(title3d.getBoundingClientRect().height * 0.68) : 0;

        // Word count includes HTML text + SVG <text> + semantic 2.5D headings
        const allTextCombined = [...textNodes.map((n) => n.text), ...backdropWords].join(' ');
        const allWords = allTextCombined.split(/\\s+/).filter((w) => /[A-Za-z0-9]/.test(w));
        const wordCount = allWords.length;
        const svgWordCount = textNodes.filter((n) => n.kind === 'svg').map((n) => n.text).join(' ').split(/\\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;

        if (wordCount === 0 && !allowEmptyText) {
          errors.push('Zero readable text detected (HTML + SVG). Audit cannot verify copy, hierarchy, or contrast.');
        } else if (wordCount > 85) {
          warnings.push(\`Word count (\${wordCount}) exceeds 85-word poster ceiling (ideal 50-75).\`);
        }

        // Em dash check
        const emDashes = textNodes.filter((n) => n.text.includes('\\u2014')).map((n) => n.text);
        if (emDashes.length) warnings.push(\`Em dash (—) found in copy: "\${emDashes[0].slice(0, 48)}"\`);

        // Scale ratio check (max display font vs lower-quartile body copy font)
        const sizes = [...textNodes.map((n) => n.fontSize), ...backdropHeadingSizes, title3dPx].filter((s) => s > 0).sort((a, b) => a - b);
        const maxFont = sizes.length ? sizes[sizes.length - 1] : 0;
        const bodyFont = sizes.length ? sizes[Math.floor(sizes.length * 0.25)] : 0;
        const scaleRatio = bodyFont > 0 ? +(maxFont / bodyFont).toFixed(2) : 0;
        if (sizes.length > 0 && scaleRatio < 3.0) {
          warnings.push(\`Display-to-body scale ratio is \${scaleRatio}x (target >= 3.0x).\`);
        }

        // Check tabular-nums on numeric prices / hours (skip SVG text where CSS tabular-nums often isn't applied)
        const numRegex = /(₱|\\$|¥|€|\\d{2}:\\d{2})/;
        const missingTabular = textNodes.filter((n) => n.kind === 'html' && numRegex.test(n.text) && !n.tabular.includes('tabular-nums'));
        if (missingTabular.length) warnings.push(\`Numeric price/time without tabular-nums: "\${missingTabular[0].text}"\`);

        // Distance Legibility Rule: warn if high-contrast hairline display serifs are used < 28px
        const hairlineSerifRe = /bodoni moda|gloock|playfair display|cormorant garamond/i;
        const smallHairlines = textNodes.filter((n) => n.fontSize > 0 && n.fontSize < 28 && hairlineSerifRe.test(n.fontFamily));
        if (smallHairlines.length) {
          warnings.push(\`High-contrast display serif used below 28px ("\${smallHairlines[0].text.slice(0, 24)}" at \${Math.round(smallHairlines[0].fontSize)}px) — use low/medium stroke contrast for secondary copy.\`);
        }

        // Clipping / overflow outside #poster
        const clipped = [];
        for (const n of textNodes) {
          if (n.rect.x < -6 || n.rect.y < -6 || (n.rect.x + n.rect.w) > pr.width + 6 || (n.rect.y + n.rect.h) > pr.height + 6) {
            clipped.push(\`"\${n.text.slice(0, 28)}" (\${Math.round(n.rect.x)},\${Math.round(n.rect.y)})\`);
          }
        }
        if (clipped.length) errors.push(\`Text clipped outside artboard bounds: \${clipped.join('; ')}\`);

        // 9:16 Story UI Safe Zone check (top 180px profile header / bottom 240px caption+CTA bar)
        if (targetFormat === '9:16') {
          const unsafe = [];
          for (const n of textNodes) {
            const top = n.rect.y;
            const bottom = n.rect.y + n.rect.h;
            if (top < 179.5 || bottom > 1680.5) {
              unsafe.push(\`"\${n.text.slice(0, 24)}" (top=\${Math.round(top)}, bottom=\${Math.round(bottom)})\`);
            }
          }
          if (unsafe.length) {
            warnings.push(\`9:16 Story UI safe-zone overlap (keep text within y=180..1680): \${unsafe.slice(0, 3).join('; ')}\`);
          }
        }

        // Anti-AI-Slop: glowing circular status dot inline near header/location text
        // Photoshop FX Stack Hygiene: conflicting color-grade filters + heavy grain overlays
        const colorGradeFilters = Array.from(document.querySelectorAll('filter[data-fx-role="color-grade"]'));
        if (colorGradeFilters.length > 1) {
          const ids = colorGradeFilters.map((f) => f.id || '(unnamed)').join(', ');
          warnings.push(\`Multiple color-grade FX filters stacked (\${colorGradeFilters.length}: \${ids}). Keep at most 1 Color Grade per poster.\`);
        }
        const grainOverlays = Array.from(poster.querySelectorAll('.layer-grain, .grain, [data-fx-role="grain"]'));
        for (const g of grainOverlays) {
          const gcs = getComputedStyle(g);
          const gOp = parseFloat(gcs.opacity || '1');
          if (gcs.display !== 'none' && gcs.visibility !== 'hidden' && gOp > 0.18) {
            warnings.push(\`Heavy global grain/surface overlay (opacity \${gOp.toFixed(2)} > 0.18) may muddy copy and detail.\`);
          }
        }

        const allEls = Array.from(poster.querySelectorAll('*'));
        for (const el of allEls) {
          if (el.children.length > 0 || (el.textContent && el.textContent.trim())) continue;
          if (isHiddenOrDecorative(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.width < 4 || r.width > 16 || r.height < 4 || r.height > 16) continue;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) continue;
          if (!cs.boxShadow || cs.boxShadow === 'none') continue;
          const br = cs.borderRadius || '';
          const isCircle = (br.includes('%') && parseFloat(br) >= 50) || parseFloat(br) >= r.width / 2;
          if (!isCircle) continue;
          const topRel = r.top - pr.top;
          if (topRel < 0 || topRel > pr.height * 0.25) continue;
          const leftRel = r.left - pr.left;
          const nearText = textNodes.some((n) => {
            const dx = Math.max(0, n.rect.x - (leftRel + r.width), leftRel - (n.rect.x + n.rect.w));
            const dy = Math.max(0, n.rect.y - (topRel + r.height), topRel - (n.rect.y + n.rect.h));
            return dx < 64 && dy < 32;
          });
          if (nearText) {
            warnings.push(\`Glowing circular status dot detected near header copy (\${Math.round(r.width)}x\${Math.round(r.height)}px with box-shadow).\`);
            break;
          }
        }

        // Pairwise text-block collision detector (with tight-leading tolerance)
        const collisions = [];
        for (let i = 0; i < textNodes.length; i++) {
          for (let j = i + 1; j < textNodes.length; j++) {
            const a = textNodes[i], b = textNodes[j];
            if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
            const tolY = Math.max(8, Math.min(a.fontSize, b.fontSize) * 0.35);
            const ox = Math.min(a.rect.x + a.rect.w, b.rect.x + b.rect.w) - Math.max(a.rect.x, b.rect.x);
            const oy = Math.min(a.rect.y + a.rect.h, b.rect.y + b.rect.h) - Math.max(a.rect.y, b.rect.y);
            if (ox > 8 && oy > tolY) {
              collisions.push(\`"\${a.text.slice(0, 20)}" overlaps "\${b.text.slice(0, 20)}"\`);
            }
          }
        }
        if (collisions.length) warnings.push(\`Text block collisions: \${collisions.slice(0, 3).join('; ')}\`);

        // Rendered pixel WCAG contrast audit (fail explicitly if pixel sample cannot be obtained)
        const lowContrast = [];
        let contrastUnchecked = 0;
        for (const n of textNodes) {
          const rgb = parseRGB(n.color);
          if (!rgb || rgb.a < 0.3) continue;
          const fgLum = relLum(rgb.r, rgb.g, rgb.b);
          const ownBg = parseRGB(n.bgColor);
          let bgLum = null;
          if (ownBg && ownBg.a >= 0.85) {
            bgLum = relLum(ownBg.r, ownBg.g, ownBg.b);
          } else {
            const samples = [];
            const pad = 3;
            const x0 = Math.max(0, Math.round(n.rect.x - pad));
            const x1 = Math.min(sc.width - 1, Math.round(n.rect.x + n.rect.w + pad));
            const y0 = Math.max(0, Math.round(n.rect.y - pad));
            const y1 = Math.min(sc.height - 1, Math.round(n.rect.y + n.rect.h + pad));
            if (x1 > x0 && y1 > y0) {
              const step = Math.max(4, Math.round((x1 - x0) / 10));
              for (let sx = x0; sx <= x1; sx += step) {
                for (const sy of [y0, y1]) {
                  const idx = (sy * sc.width + sx) * 4;
                  if (idx >= 0 && idx + 2 < pixels.length) {
                    samples.push(relLum(pixels[idx], pixels[idx + 1], pixels[idx + 2]));
                  }
                }
              }
            }
            if (samples.length) {
              samples.sort((a, b) => a - b);
              bgLum = samples[Math.floor(samples.length / 2)];
            } else {
              contrastUnchecked++;
              continue;
            }
          }
          const ratio = contrastRatio(fgLum, bgLum);
          const minRequired = n.fontSize >= 22 ? 3.0 : 3.8;
          if (ratio < minRequired) {
            lowContrast.push(\`"\${n.text.slice(0, 24)}" (contrast \${ratio.toFixed(1)}:1 < \${minRequired}:1)\`);
          }
        }
        if (lowContrast.length) warnings.push(\`Low rendered contrast: \${lowContrast.slice(0, 3).join('; ')}\`);
        if (contrastUnchecked > 0) errors.push(\`Could not sample background pixels for \${contrastUnchecked} text element(s).\`);

        // CMYK out-of-gamut neon sampler (scan 16px stride across rendered poster)
        let neonLime = 0, neonCobalt = 0, neonPink = 0, totalSamples = 0;
        for (let y = 0; y < sc.height; y += 16) {
          for (let x = 0; x < sc.width; x += 16) {
            const idx = (y * sc.width + x) * 4;
            const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2];
            totalSamples++;
            if (g > 215 && r > 175 && b < 70) neonLime++;
            if (b > 220 && r < 80 && g < 130) neonCobalt++;
            if (r > 225 && b > 155 && g < 110) neonPink++;
          }
        }
        if (totalSamples > 0) {
          if (neonLime / totalSamples > 0.008) advisories.push('Out-of-gamut acid chartreuse detected: use Pantone 809 C / Risograph Fluoro spot ink for offset print.');
          if (neonCobalt / totalSamples > 0.015) advisories.push('Out-of-gamut electric cobalt detected: use Pantone 2728 C / Reflex Blue spot plate for offset print.');
          if (neonPink / totalSamples > 0.01) advisories.push('Out-of-gamut neon magenta detected: use Pantone 806 C / Risograph Fluoro Pink spot ink for offset print.');
        }

        return {
          format: targetFormat,
          artboardSource,
          dimensions: { width: Math.round(pr.width), height: Math.round(pr.height) },
          imagesCount: imgs.length,
          loadedFonts: uniqueFonts,
          wordCount,
          svgWordCount,
          maxFontPx: Math.round(maxFont),
          bodyFontPx: Math.round(bodyFont),
          scaleRatio,
          errors,
          warnings,
          advisories,
          passed: errors.length === 0,
        };
      })()`,
    });

    if (evalRes.exceptionDetails) {
      throw new Error(`Audit script exception: ${evalRes.exceptionDetails.text}`);
    }
    const report = evalRes.result.value;
    if (!report) {
      throw new Error('Audit returned empty report.');
    }

    if (args.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`\n=== SENIOR POSTER QA AUDIT: ${path.basename(inputPath)} ===`);
      console.log(`Artboard    : ${report.dimensions.width}x${report.dimensions.height}px (source: ${report.artboardSource}${report.format ? `, format ${report.format}` : ''})`);
      console.log(`Webfonts    : ${report.loadedFonts.join(', ') || '(none)'}`);
      console.log(`Images      : ${report.imagesCount} decoded`);
      console.log(`Copy Count  : ${report.wordCount} words (${report.svgWordCount} SVG, target <= 75)`);
      console.log(`Type Ratio  : ${report.scaleRatio}x (${report.maxFontPx}px display / ${report.bodyFontPx}px body)`);
      if (report.errors.length) {
        console.log(`\nERRORS (${report.errors.length}):`);
        for (const e of report.errors) console.log(`  [FAIL] ${e}`);
      }
      if (report.warnings.length) {
        console.log(`\nWARNINGS (${report.warnings.length}):`);
        for (const w of report.warnings) console.log(`  [WARN] ${w}`);
      }
      if (report.advisories.length) {
        console.log(`\nPRINT GAMUT ADVISORIES (${report.advisories.length}):`);
        for (const a of report.advisories) console.log(`  [SPOT] ${a}`);
      }
      const status = report.errors.length ? 'FAIL' : report.warnings.length ? 'PASS WITH WARNINGS' : 'PASS (SENIOR BAR)';
      console.log(`\nVERDICT: ${status}\n`);
    }

    if (report.errors.length > 0 || (args.strict && report.warnings.length > 0)) {
      process.exitCode = 1;
    }
  } finally {
    cdp.close();
    proc.kill();
  }
}

runAudit().catch((err) => {
  console.error(`[FAIL] Audit aborted: ${err.message}`);
  process.exit(1);
});
