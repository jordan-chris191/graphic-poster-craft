# Tri-Mode Poster Pipeline Architecture

Use this guide to choose the right technical pipeline depending on whether the user provides **real photographs**, wants a **zero-image procedural / 3D poster**, or permits **bespoke AI-art plates paired with crisp code typography**.

## Mode Selection Decision Matrix

| Mode | Best When | Primary Asset Layer | Typography & Brand Marks | Key Guide |
| :--- | :--- | :--- | :--- | :--- |
| **Mode A: Real Photo / Reference-Image** | User provides photos/product shots or asks for *"no synthetic/AI images"* | Real photo + optional BiRefNet cutout (`rembg`) | 100% HTML/CSS/SVG code | Section below + `scripts/analyze-reference.mjs` |
| **Mode B: Pure-Code SVG / Canvas / Three.js** | Abstract concepts, zero-image briefs, liquid-chrome 3D sculptures | Editorial SVG, Canvas, or Three.js PBR (`RoomEnvironment`) | 100% HTML/CSS/SVG code | Section below |
| **Mode C: Hybrid AI-Art + Code-Type** | Bespoke editorial environments, sculptural lighting, or concept art where AI imagery is permitted | Clean, text-free AI plate (+ optional same-plate BiRefNet cutout) | 100% HTML/CSS/SVG code (never AI-baked text) | [references/hybrid-ai-art-mode.md](./hybrid-ai-art-mode.md) |

---

## Mode A: Reference-Image Pipeline (Photo / Product → Poster)

When the user supplies a reference photo, product shot, or brand visual:

1. **Extract a High-Contrast 3-Color System (Zero Dependencies)**
   Run the bundled analyzer script on the reference image:
   ```bash
   node scripts/analyze-reference.mjs path/to/reference.jpg
   ```
   This extracts a perceptually balanced `--bg`, `--ink`, and `--accent` palette with verified WCAG contrast ratios directly from the image.

2. **Isolate the Hero Subject (for 2.5D Depth Sandwich Tucking)**
   To place oversized backdrop typography (`z-index: 2`) *behind* the user's subject (`z-index: 4`):
   - **Best Quality (MIT, Recommended):** `rembg` with **BiRefNet** (`pip install rembg[cli]` → `rembg i -m birefnet-general input.jpg hero-cutout.png`), or pass `--cutout` to `scripts/analyze-reference.mjs`. Handles flyaway hair, glass, and complex product silhouettes cleanly.
   - **JS-Only Alternative:** `@imgly/background-removal-node` (pure Node/ONNX, no Python; note AGPL license for commercial SaaS).

3. **Smart Framing & Print Finishing (Optional Node Stack)**
   - **`smartcrop-sharp` + `sharp`**: Auto-detects faces and focal points for full-bleed editorial crops, applies duotone/grading, and embeds **300 DPI** print metadata or CMYK ICC profiles.
   - **`culori`**: Programmatic OKLCH color interpolation and contrast-guaranteed tint scales.

---

## Mode B: Zero-Image 3D PBR Mode (Realistic Procedural Hero in ~1–2s)

When no reference photo is provided, generate a studio-lit 3D hero object directly inside Layer 4 (`z-index: 4`) using **Three.js (`WebGLRenderer`) + `RoomEnvironment` + `MeshPhysicalMaterial`**:

### Why This Stack Wins
- **Instant Studio Lighting (`RoomEnvironment`)**: Procedural softbox environment map with zero external `.hdr` downloads—gives chrome, glass, ceramic, and anodized metal believable studio reflections immediately.
- **Physically-Based Tactile Materials (`MeshPhysicalMaterial`)**: Combine `metalness`, `roughness`, `clearcoat`, `iridescence`, and `transmission` for sculptural chrome, frosted glass, matte clay, or lacquered hardware.
- **Transparent Layering (`alpha: true`)**: Renders onto a transparent `<canvas>` so giant backdrop typography (`z-index: 2`) passes cleanly *behind* the 3D object while foreground copy and surface grain (`z-index: 5–6`) sit cleanly *in front*.
- **Sub-2-Second Export**: `scripts/export-poster.mjs` launches Chrome with `--use-gl=angle` (hardware WebGL) and awaits `window.__POSTER_READY__`.

### Required Synchronization Pattern for Three.js Posters

Always expose `window.__POSTER_READY__` and use `preserveDrawingBuffer: true` so the headless exporter never captures a blank frame:

```js
window.__POSTER_READY__ = new Promise(async (resolve) => {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(2);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  renderer.compile(scene, camera);
  for (let i = 0; i < 3; i++) {
    renderer.render(scene, camera);
    await new Promise((r) => requestAnimationFrame(r));
  }
  resolve();
});
```

### Procedural 3D Geometry Toolkit
- **Vessels, bottles, cups, vases:** `THREE.LatheGeometry`
- **3D sculptural typography & architectural slabs:** `THREE.ExtrudeGeometry`
- **Machined enclosures & boolean cutouts:** `three-bvh-csg`
- **Organic liquid chrome / iridescent ribbons:** `THREE.TorusKnotGeometry` or displaced `IcosahedronGeometry` with `simplex-noise`
- **Pre-made 3D assets:** `GLTFLoader` with any `.glb` file

### Multi-Object 3D Staging & Optical Depth (Never a Dry Lone Object)
A single 3D mesh floating in empty space reads like a CAD packshot, not a graphic poster. Always stage a 3D hero inside an **environmental vignette** with layered optical depth:
- **Grounding + Supporting Story Props:** Pair the hero with an architectural plinth or pedestal plus **2–5 directly story-relevant supporting elements** (crystals, botanical silhouettes, floating translucent orbs, raw material blocks, optical prisms) distributed deliberately across near, mid, and far Z-depths.
- **Layered Optical & Graphic Depth:** Combine the WebGL scene with CSS/Canvas foreground and background depth-of-field blur (`filter: blur(8px–14px)` on foreground framing cues; soft bokeh/gradient blur on background layers), architectural or botanical shadow gobos, typographic masking (`background-clip: text` / SVG `<mask>`), and subtle Pro-Mist highlight halation so the render feels cinematic and tactile rather than sterile.

### When to Escalate to Offline Raytracing
- **Blender Headless (`blender --background --python render.py`, Cycles)**: Use only when you need true multi-bounce glass caustics or studio product photography and can afford 10s–3min render time.
- **Avoid `three-gpu-pathtracer` on CPU/SwiftShader**: It stalls severely without a dedicated GPU.

---

## Mode C: Hybrid AI-Art + Code-Type

When the brief calls for bespoke editorial imagery, dramatic architectural atmosphere, or sculptural still life *and* AI imagery is permitted, pair a **clean, text-free AI plate** with **100% vector HTML/CSS/SVG typography, exact brand marks, and shared print grain**.

See [references/hybrid-ai-art-mode.md](./hybrid-ai-art-mode.md) for the complete specification, including:
- The Golden Separation Rule (AI for light/atmosphere/subject; code for 100% of type, logos, prices, and grids)
- The Negative-Space-First Prompt Blueprint with mandatory anti-text guardrails
- Full-Bleed Atmospheric Plate vs. 2.5D Depth-Interlock (same-plate BiRefNet cutout) architectures
- Automated plate prep (`analyze-reference.mjs`), pixel-contrast QA (`audit-poster.mjs`), and anti-slop rules

---

## Extra 2D Tactile & Generative Libraries

- **`rough.js`** (~9KB): Hand-drawn ink strokes, sketchy borders, and cross-hatching for *Tactile Craft* and *Punk Zine* styles.
- **GLSL Fragment Shaders (`three` / `ogl`)**: Real-time 45° CMYK halftone screens, risograph misregistration, and liquid distortion.
- **`opentype.js`**: Converts display typography into raw SVG paths for sliced/distorted zine cutouts or 3D extrusion.
