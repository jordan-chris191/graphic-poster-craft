#!/usr/bin/env node
/**
 * Zero-dependency High-DPI Poster Exporter (Node 22+)
 *
 * Renders an HTML poster artboard (#poster) via headless Chrome/Edge over CDP,
 * waits for document.fonts.ready and image decoding, and exports:
 *   1. A crisp 2x retina/print PNG (e.g., 2160x2880 for a 1080x1440 poster)
 *   2. A 20% thumbnail PNG (<name>.thumb.png) for the Glanceability Test
 *   3. Optional pre-press bleed sheet PNG (<name>.print-bleed.png) with crop marks
 *   4. Optional print-ready PDF (<name>.pdf or <name>.bleed.pdf) via Page.printToPDF
 *
 * Usage:
 *   node scripts/export-poster.mjs <input.html> [--out output.png] [--scale 2] [--no-thumb] [--bleed] [--pdf] [--paper auto|a4|a3|letter] [--browser /path/to/chrome]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CDPClient, findBrowser, launchBrowser, waitForPosterReady } from './_cdp.mjs';

const PAPER_SIZES_IN = {
  a4: { paperWidth: 8.27, paperHeight: 11.69 },
  a3: { paperWidth: 11.69, paperHeight: 16.54 },
  letter: { paperWidth: 8.5, paperHeight: 11.0 },
};

function parseArgs(argv) {
  const args = {
    input: null,
    out: null,
    scale: 2,
    thumb: true,
    bleed: false,
    pdf: false,
    paper: 'auto',
    width: null,
    height: null,
    browser: process.env.CHROME_PATH || null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' || a === '-o') args.out = argv[++i];
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--no-thumb') args.thumb = false;
    else if (a === '--bleed') args.bleed = true;
    else if (a === '--pdf') args.pdf = true;
    else if (a === '--paper') args.paper = String(argv[++i] || 'auto').toLowerCase();
    else if (a === '--width') args.width = Number(argv[++i]);
    else if (a === '--height') args.height = Number(argv[++i]);
    else if (a === '--browser') args.browser = argv[++i];
    else if (!a.startsWith('-') && !args.input) args.input = a;
  }
  return args;
}

async function exportPoster() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error(
      'Usage: node export-poster.mjs <input.html> [--out output.png] [--scale 2] [--no-thumb] [--bleed] [--pdf] [--paper auto|a4|a3|letter]'
    );
    process.exit(1);
  }
  if (args.paper !== 'auto' && !PAPER_SIZES_IN[args.paper]) {
    console.error(`Invalid --paper "${args.paper}". Use one of: auto, a4, a3, letter.`);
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
  const outBase = path.join(path.dirname(outPath), path.basename(outPath, path.extname(outPath)));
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
      width: args.width || 1400,
      height: args.height || 2200,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const loadDone = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: pathToFileURL(inputPath).href });
    await loadDone;

    await waitForPosterReady(cdp, 12000);

    // Measure #poster artboard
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
      throw new Error('Could not measure #poster dimensions.');
    }

    // Re-fit viewport cleanly to the exact poster dimensions at target DPI scale
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: args.width || box.width,
      height: args.height || box.height,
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
      const thumbPath = `${outBase}.thumb.png`;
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

    let pdfTargetW = finalBox.width;
    let pdfTargetH = finalBox.height;

    if (args.bleed) {
      // Pre-Press Print Sheet: 3mm bleed extension + 56px slug with corner crop marks, registration targets & CMYK strip
      const bleedPx = 18; // 3mm at 1x -> 36px at 2x (note: printed sheet DPI reported in handoff note)
      const slugPx = 56;
      const sheetW = finalBox.width + slugPx * 2;
      const sheetH = finalBox.height + slugPx * 2;
      pdfTargetW = sheetW;
      pdfTargetH = sheetH;
      const bleedPath = `${outBase}.print-bleed.png`;
      const handoffPath = `${outBase}.print-notes.txt`;

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: sheetW,
        height: sheetH,
        deviceScaleFactor: args.scale,
        mobile: false,
      });

      await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          const poster = document.querySelector('#poster') || document.body;
          const bgCol = getComputedStyle(poster).backgroundColor || '#111111';
          document.body.style.margin = '0';
          document.body.style.padding = '0';
          document.body.style.width = '${sheetW}px';
          document.body.style.height = '${sheetH}px';
          document.body.style.background = '#FFFFFF';
          document.body.style.display = 'block';
          document.body.style.position = 'relative';

          // Center #poster inside the press sheet
          poster.style.position = 'absolute';
          poster.style.left = '${slugPx}px';
          poster.style.top = '${slugPx}px';
          poster.style.zIndex = '2';

          // Bleed frame extending 3mm behind #poster edges
          const bleed = document.createElement('div');
          bleed.style.cssText = 'position:absolute;left:${slugPx - bleedPx}px;top:${slugPx - bleedPx}px;width:${finalBox.width + bleedPx * 2}px;height:${finalBox.height + bleedPx * 2}px;background:' + bgCol + ';z-index:1;';
          document.body.appendChild(bleed);

          // SVG Pre-Press Crop Marks, Registration Bullseyes & CMYK Calibration Bar
          const ns = 'http://www.w3.org/2000/svg';
          const svg = document.createElementNS(ns, 'svg');
          svg.setAttribute('viewBox', '0 0 ${sheetW} ${sheetH}');
          svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:10;pointer-events:none;';
          const x0 = ${slugPx}, y0 = ${slugPx}, x1 = ${slugPx + finalBox.width}, y1 = ${slugPx + finalBox.height};
          const m = 22, gap = 8;
          const lines = [
            // Top-left crop
            [x0, y0 - gap, x0, y0 - gap - m], [x0 - gap, y0, x0 - gap - m, y0],
            // Top-right crop
            [x1, y0 - gap, x1, y0 - gap - m], [x1 + gap, y0, x1 + gap + m, y0],
            // Bottom-left crop
            [x0, y1 + gap, x0, y1 + gap + m], [x0 - gap, y1, x0 - gap - m, y1],
            // Bottom-right crop
            [x1, y1 + gap, x1, y1 + gap + m], [x1 + gap, y1, x1 + gap + m, y1],
          ];
          for (const [ax, ay, bx, by] of lines) {
            const l = document.createElementNS(ns, 'line');
            l.setAttribute('x1', ax); l.setAttribute('y1', ay);
            l.setAttribute('x2', bx); l.setAttribute('y2', by);
            l.setAttribute('stroke', '#000000'); l.setAttribute('stroke-width', '1');
            svg.appendChild(l);
          }
          // Registration bullseyes at top/bottom/left/right midpoints
          for (const [rx, ry] of [[(x0+x1)/2, y0 - 28], [(x0+x1)/2, y1 + 28], [x0 - 28, (y0+y1)/2], [x1 + 28, (y0+y1)/2]]) {
            const c = document.createElementNS(ns, 'circle');
            c.setAttribute('cx', rx); c.setAttribute('cy', ry); c.setAttribute('r', '7');
            c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#000'); c.setAttribute('stroke-width', '0.9');
            const h = document.createElementNS(ns, 'line');
            h.setAttribute('x1', rx - 11); h.setAttribute('y1', ry); h.setAttribute('x2', rx + 11); h.setAttribute('y2', ry);
            h.setAttribute('stroke', '#000'); h.setAttribute('stroke-width', '0.9');
            const v = document.createElementNS(ns, 'line');
            v.setAttribute('x1', rx); v.setAttribute('y1', ry - 11); v.setAttribute('x2', rx); v.setAttribute('y2', ry + 11);
            v.setAttribute('stroke', '#000'); v.setAttribute('stroke-width', '0.9');
            svg.append(c, h, v);
          }
          // CMYK + Grayscale calibration swatches in bottom slug
          const swatches = ['#00AEEF', '#EC008C', '#FFF200', '#000000', '#333333', '#666666', '#999999', '#CCCCCC'];
          swatches.forEach((col, i) => {
            const r = document.createElementNS(ns, 'rect');
            r.setAttribute('x', x0 + i * 22); r.setAttribute('y', y1 + 22);
            r.setAttribute('width', '18'); r.setAttribute('height', '12');
            r.setAttribute('fill', col); r.setAttribute('stroke', '#000'); r.setAttribute('stroke-width', '0.5');
            svg.appendChild(r);
          });
          // Technical slug stamp (12px clearance from bottom-right crop mark)
          const label = document.createElementNS(ns, 'text');
          label.setAttribute('x', x1 - 12); label.setAttribute('y', y1 + 32);
          label.setAttribute('text-anchor', 'end'); label.setAttribute('font-family', 'monospace');
          label.setAttribute('font-size', '10'); label.setAttribute('fill', '#111');
          label.textContent = '${path.basename(inputPath)}  |  TRIM: ${finalBox.width}x${finalBox.height}  |  BLEED: 3MM  |  SCALE: ${args.scale}X';
          svg.appendChild(label);

          document.body.appendChild(svg);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        })()`,
      });

      const bleedShot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        clip: { x: 0, y: 0, width: sheetW, height: sheetH, scale: 1 },
      });
      fs.writeFileSync(bleedPath, Buffer.from(bleedShot.data, 'base64'));
      console.log(`Exported pre-press print sheet (3mm bleed + crop marks) -> ${bleedPath}`);

      const printWIn = (finalBox.width / 96).toFixed(2);
      const printHIn = (finalBox.height / 96).toFixed(2);
      const outPxW = finalBox.width * args.scale;
      const outPxH = finalBox.height * args.scale;
      const dpiNote = args.paper === 'a4'
        ? `At A4 (8.27x11.69in): ~${Math.round(outPxW / 8.27)}x${Math.round(outPxH / 11.69)} DPI`
        : args.paper === 'a3'
        ? `At A3 (11.69x16.54in): ~${Math.round(outPxW / 11.69)}x${Math.round(outPxH / 16.54)} DPI`
        : `At 300 DPI: max sharp print size is ${(outPxW / 300).toFixed(2)}x${(outPxH / 300).toFixed(2)} in (use --scale 3 or 4 for larger posters)`;
      const handoff = [
        `PRINTER HANDOFF NOTES — ${path.basename(inputPath)}`,
        `==================================================`,
        `Trim size (CSS @ 96 px/in): ${finalBox.width}x${finalBox.height} px (${printWIn}x${printHIn} in)`,
        `Bleed: 3mm (${bleedPx * args.scale}px exported) — extend background art past crop marks`,
        `Safe margin: keep critical text/logos at least 5-10mm inside trim line`,
        `Exported raster resolution: ${outPxW}x${outPxH} px (scale ${args.scale}x)`,
        `${dpiNote}`,
        ``,
        `WHAT THE PRINTER MUST STILL HANDLE:`,
        `1. Color conversion: HTML/CSS exports are sRGB. Convert to your press CMYK ICC profile (e.g. Coated FOGRA39 / GRACoL) and soft-proof deep blacks and vivid accents.`,
        `2. Rich black & spot inks: Replace heavy dark fills with press-approved rich black and swap out-of-gamut neons for Pantone spot inks if required.`,
        `3. Transparency flattening: Flatten SVG/CSS grain, blend modes, and shadows if printing on legacy RIPs.`,
        `4. Paper stock & trim verification: Check grain/halftone visibility on a physical proof before full run.`,
        ``,
      ].join('\n');
      fs.writeFileSync(handoffPath, handoff);
      console.log(`Exported printer handoff note -> ${handoffPath}`);
    }

    if (args.pdf) {
      const pdfPath = args.bleed ? `${outBase}.bleed.pdf` : `${outBase}.pdf`;
      const paper =
        args.paper === 'auto'
          ? {
              paperWidth: Number((pdfTargetW / 96).toFixed(4)),
              paperHeight: Number((pdfTargetH / 96).toFixed(4)),
            }
          : PAPER_SIZES_IN[args.paper];

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: pdfTargetW,
        height: pdfTargetH,
        deviceScaleFactor: 1,
        mobile: false,
      });

      await cdp.send('Runtime.evaluate', {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          const paperWIn = ${paper.paperWidth};
          const paperHIn = ${paper.paperHeight};
          const targetW = ${pdfTargetW};
          const targetH = ${pdfTargetH};
          const isBleed = ${args.bleed ? 'true' : 'false'};
          const isAuto = ${args.paper === 'auto' ? 'true' : 'false'};

          const style = document.createElement('style');
          style.id = '__export_pdf_style__';
          style.textContent = \`
            @page { size: \${paperWIn}in \${paperHIn}in; margin: 0; }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
              min-height: 0 !important;
              width: \${paperWIn}in !important;
              height: \${paperHIn}in !important;
              display: block !important;
              position: relative !important;
            }
          \`;
          document.head.appendChild(style);

          if (isBleed) {
            // Wrap existing press-sheet children so we can pin/scale cleanly inside non-auto paper
            if (!isAuto) {
              const paperWPx = paperWIn * 96;
              const paperHPx = paperHIn * 96;
              const scale = Math.min(paperWPx / targetW, paperHPx / targetH);
              const offsetX = Math.max(0, (paperWPx - targetW * scale) / 2);
              const offsetY = Math.max(0, (paperHPx - targetH * scale) / 2);
              document.body.style.width = targetW + 'px';
              document.body.style.height = targetH + 'px';
              document.body.style.transformOrigin = 'top left';
              document.body.style.transform = \`translate(\${offsetX}px, \${offsetY}px) scale(\${scale})\`;
            }
          } else {
            const poster = document.querySelector('#poster') || document.body;
            poster.style.position = 'fixed';
            poster.style.left = '0px';
            poster.style.top = '0px';
            poster.style.margin = '0';
            if (!isAuto) {
              const paperWPx = paperWIn * 96;
              const paperHPx = paperHIn * 96;
              const scale = Math.min(paperWPx / targetW, paperHPx / targetH);
              const offsetX = Math.max(0, (paperWPx - targetW * scale) / 2);
              const offsetY = Math.max(0, (paperHPx - targetH * scale) / 2);
              poster.style.left = offsetX + 'px';
              poster.style.top = offsetY + 'px';
              poster.style.transformOrigin = 'top left';
              poster.style.transform = \`scale(\${scale})\`;
            }
          }
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        })()`,
      });

      const pdfRes = await cdp.send('Page.printToPDF', {
        landscape: false,
        displayHeaderFooter: false,
        printBackground: true,
        preferCSSPageSize: true,
        marginTop: 0,
        marginBottom: 0,
        marginLeft: 0,
        marginRight: 0,
        paperWidth: paper.paperWidth,
        paperHeight: paper.paperHeight,
        scale: 1,
      });

      fs.writeFileSync(pdfPath, Buffer.from(pdfRes.data, 'base64'));
      console.log(
        `Exported PDF (${paper.paperWidth}x${paper.paperHeight}in, paper=${args.paper}${args.bleed ? ', bleed' : ''}) -> ${pdfPath}`
      );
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
