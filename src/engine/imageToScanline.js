/* =========================================================================
   ROOKERY HORIZONTAL SCANLINE HALFTONE IMAGE CONVERTER ENGINE
   -------------------------------------------------------------------------
   Converts any local photo, webcam frame, or built-in sample into a razor-
   sharp Rookery-style horizontal scanline engraving (#E6ECEF x #111726)
   using exact strip integration + 3-tap horizontal anti-aliasing + smooth
   tapered vector ribbon polygons. 100% client-side, zero uploads.
   ========================================================================= */

import { decodeBootstrapFrame0, TUKI_META } from './tukiBootstrapFrame.js';

export const ROOKERY_PALETTES = {
  day: { paper: '#E6ECEF', ink: '#111726' },
  night: { paper: '#111726', ink: '#E6ECEF' }
};

export const STUDIO_DEFAULTS = {
  lineCount: 74,
  contrast: 1.26,
  whiteCut: 0.88,
  inkWeight: 0.90,
  invert: false,
  curtain: false,
  watermark: true,
  aspect: '1:1'
};

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Pure math: converts RGBA pixel buffer (width x height) into a normalized
 * horizontal scanline thickness matrix (lineCount x sampleCols), values [0..1].
 */
export function extractScanlineGridFromRGBA(
  rgba,
  srcW,
  srcH,
  {
    lineCount = STUDIO_DEFAULTS.lineCount,
    sampleCols = 220,
    contrast = STUDIO_DEFAULTS.contrast,
    whiteCut = STUDIO_DEFAULTS.whiteCut,
    inkWeight = STUDIO_DEFAULTS.inkWeight,
    curtain = false
  } = {}
) {
  const rows = clamp(Math.round(lineCount), 24, 140);
  const cols = clamp(Math.round(sampleCols), 64, 480);
  const out = new Float32Array(rows * cols);
  const rowPitch = srcH / rows;
  const colStep = srcW / cols;

  for (let r = 0; r < rows; r++) {
    const y0 = Math.max(0, Math.floor(r * rowPitch));
    const y1 = Math.min(srcH, Math.max(y0 + 1, Math.ceil((r + 1) * rowPitch)));
    const vy = (r + 0.5) / rows;

    // Optional Rookery right-edge scanline curtain backdrop
    const vFade = smoothstep(0.06, 0.20, vy) * smoothstep(0.94, 0.80, vy);

    for (let c = 0; c < cols; c++) {
      const x0 = Math.max(0, Math.floor(c * colStep));
      const x1 = Math.min(srcW, Math.max(x0 + 1, Math.ceil((c + 1) * colStep)));

      let lumaSum = 0;
      let count = 0;
      for (let y = y0; y < y1; y++) {
        const rowOff = y * srcW * 4;
        for (let x = x0; x < x1; x++) {
          const idx = rowOff + x * 4;
          const a = rgba[idx + 3] / 255;
          // Composite transparent pixels over bright white paper
          const lr = rgba[idx] * a + 255 * (1 - a);
          const lg = rgba[idx + 1] * a + 255 * (1 - a);
          const lb = rgba[idx + 2] * a + 255 * (1 - a);
          const luma = (0.2126 * lr + 0.7152 * lg + 0.0722 * lb) / 255;
          lumaSum += luma;
          count++;
        }
      }

      const avgLuma = count > 0 ? lumaSum / count : 1;
      // S-curve contrast around mid-gray (0.5)
      const contrasted = clamp((avgLuma - 0.5) * contrast + 0.5, 0, 1);

      let thick = 0;
      if (contrasted < whiteCut) {
        const darkness = 1.0 - contrasted / Math.max(0.08, whiteCut);
        thick = Math.pow(clamp(darkness, 0, 1), 1.08) * inkWeight;
      }

      if (curtain) {
        const vx = (c + 0.5) / cols;
        const curtainBase = smoothstep(0.56, 0.70, vx) * vFade * 0.24;
        if (thick < 0.06) {
          thick = Math.max(thick, curtainBase);
        }
      }

      out[r * cols + c] = clamp(thick, 0, 0.96);
    }
  }

  return { rows, cols, data: out };
}

/**
 * Generates high-contrast procedural demo artwork on an offscreen 2D canvas
 * so visitors can test the scanline converter immediately without uploading a file.
 */
export function drawBuiltinSampleToCanvas(canvas, preset = 'sphere') {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (preset === 'penguin') {
    // Render Rookery Frame 0 silhouette smoothly onto sample source canvas
    const frame0 = decodeBootstrapFrame0();
    const { numRows, numCols, levels } = TUKI_META;
    const scale = Math.min(w / 430, h / 460);
    const ox = (w - 410 * scale) * 0.5;
    const oy = (h - 440 * scale) * 0.5;
    const pitch = (440 * scale) / numRows;
    ctx.fillStyle = '#0B101B';

    for (let r = 0; r < numRows; r++) {
      const yc = oy + (r + 0.5) * pitch;
      // Crop columns [0..215] (Tuki penguin without wide right curtain)
      const cropCols = 212;
      const dx = (410 * scale) / cropCols;
      for (let c = 0; c < cropCols; c++) {
        const val = frame0[r * numCols + c] / levels;
        if (val > 0.04) {
          const th = val * pitch * 1.15;
          ctx.fillRect(ox + c * dx, yc - th * 0.5, dx + 0.6, th);
        }
      }
    }
    return;
  }

  if (preset === 'chip') {
    // Minimalist STM32 MCU silicon die + radial pins
    const cx = w * 0.5;
    const cy = h * 0.5;
    const s = Math.min(w, h) * 0.42;

    // Pins
    ctx.fillStyle = '#3A4252';
    const pinCount = 8;
    const pinW = s * 0.06;
    const pinLen = s * 0.24;
    for (let i = 0; i < pinCount; i++) {
      const off = -s * 0.36 + (i * (s * 0.72)) / (pinCount - 1);
      ctx.fillRect(cx + off - pinW * 0.5, cy - s * 0.5 - pinLen, pinW, pinLen);
      ctx.fillRect(cx + off - pinW * 0.5, cy + s * 0.5, pinW, pinLen);
      ctx.fillRect(cx - s * 0.5 - pinLen, cy + off - pinW * 0.5, pinLen, pinW);
      ctx.fillRect(cx + s * 0.5, cy + off - pinW * 0.5, pinLen, pinW);
    }

    // Main chip package with studio directional lighting
    const grad = ctx.createLinearGradient(cx - s * 0.5, cy - s * 0.5, cx + s * 0.5, cy + s * 0.5);
    grad.addColorStop(0, '#9DA8B6');
    grad.addColorStop(0.45, '#2A3346');
    grad.addColorStop(1, '#080C15');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - s * 0.5, cy - s * 0.5, s, s);

    // Inner bright silicon core cutout
    ctx.fillStyle = '#EAEFF3';
    ctx.fillRect(cx - s * 0.24, cy - s * 0.24, s * 0.48, s * 0.48);

    // Core dark circuit traces
    ctx.fillStyle = '#111726';
    ctx.fillRect(cx - s * 0.14, cy - s * 0.14, s * 0.28, s * 0.08);
    ctx.fillRect(cx - s * 0.14, cy + s * 0.04, s * 0.18, s * 0.10);
    ctx.beginPath();
    ctx.arc(cx - s * 0.36, cy - s * 0.36, s * 0.055, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    return;
  }

  // Default: 3D Volumetric Studio-Lit Sphere + Ring (ideal to showcase scanline halftone!)
  const cx = w * 0.5;
  const cy = h * 0.48;
  const r = Math.min(w, h) * 0.34;

  // Soft elliptical contact shadow
  const shGrad = ctx.createRadialGradient(cx + r * 0.08, cy + r * 1.06, r * 0.05, cx + r * 0.08, cy + r * 1.06, r * 0.85);
  shGrad.addColorStop(0, 'rgba(15, 22, 36, 0.88)');
  shGrad.addColorStop(0.6, 'rgba(15, 22, 36, 0.35)');
  shGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.save();
  ctx.translate(cx + r * 0.08, cy + r * 1.06);
  ctx.scale(1, 0.22);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
  ctx.fillStyle = shGrad;
  ctx.fill();
  ctx.restore();

  // Studio-lit 3D sphere (front-left key light melting seamlessly into white paper!)
  const spGrad = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.36, r * 0.04, cx + r * 0.05, cy + r * 0.05, r * 1.06);
  spGrad.addColorStop(0.0, '#FFFFFF');
  spGrad.addColorStop(0.28, '#E4E9EE');
  spGrad.addColorStop(0.58, '#667182');
  spGrad.addColorStop(0.84, '#141B2D');
  spGrad.addColorStop(1.0, '#070A12');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = spGrad;
  ctx.fill();

  // Subtle orbiting planetary ring
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.28);
  ctx.scale(1, 0.28);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2);
  ctx.lineWidth = r * 0.14;
  ctx.strokeStyle = 'rgba(20, 27, 45, 0.72)';
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a normalized scanline thickness grid onto destination canvas
 * as razor-sharp vector ribbon polygons matching Rookery's engraving finish.
 */
export function renderScanlineGridToCanvas(
  ctx,
  width,
  height,
  grid,
  { invert = false, watermark = false, watermarkText = 'DURINGP // ROOKERY SCANLINE' } = {}
) {
  const palette = invert ? ROOKERY_PALETTES.night : ROOKERY_PALETTES.day;
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = palette.ink;
  const { rows, cols, data } = grid;
  const rowPitch = height / rows;
  const stepX = width / cols;
  const smooth = new Float32Array(cols);
  const minPx = Math.max(0.22, rowPitch * 0.04);

  for (let r = 0; r < rows; r++) {
    const yc = (r + 0.5) * rowPitch;
    const base = r * cols;

    // 3-tap horizontal anti-aliasing for silky needle-tip endings
    smooth[0] = data[base] * rowPitch;
    smooth[cols - 1] = data[base + cols - 1] * rowPitch;
    for (let c = 1; c < cols - 1; c++) {
      const v = data[base + c];
      if (v === 0 && data[base + c - 1] === 0 && data[base + c + 1] === 0) {
        smooth[c] = 0;
      } else {
        smooth[c] = (0.18 * data[base + c - 1] + 0.64 * v + 0.18 * data[base + c + 1]) * rowPitch;
      }
    }

    let c = 0;
    while (c < cols) {
      while (c < cols && smooth[c] < minPx) c++;
      if (c >= cols) break;
      const s = c;
      while (c < cols && smooth[c] >= minPx) c++;
      const e = c - 1;

      if (e === s) {
        const th = smooth[s];
        ctx.fillRect(s * stepX, yc - th * 0.5, Math.max(1, stepX), th);
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(Math.max(0, (s - 0.5) * stepX), yc);
      for (let j = s; j <= e; j++) {
        ctx.lineTo((j + 0.5) * stepX, yc - smooth[j] * 0.5);
      }
      if (e === cols - 1) {
        ctx.lineTo(width, yc - smooth[e] * 0.5);
        ctx.lineTo(width, yc + smooth[e] * 0.5);
      } else {
        ctx.lineTo(Math.min(width, (e + 1.5) * stepX), yc);
      }
      for (let j = e; j >= s; j--) {
        ctx.lineTo((j + 0.5) * stepX, yc + smooth[j] * 0.5);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  if (watermark) {
    const pad = Math.round(Math.min(width, height) * 0.032);
    const fontSize = Math.max(11, Math.round(Math.min(width, height) * 0.022));
    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
    const metrics = ctx.measureText(watermarkText);
    const boxW = metrics.width + 16;
    const boxH = fontSize + 12;
    const bx = width - boxW - pad;
    const by = height - boxH - pad;

    ctx.fillStyle = palette.paper;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = Math.max(1.5, width / 540);
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.fillStyle = palette.ink;
    ctx.textBaseline = 'middle';
    ctx.fillText(watermarkText, bx + 8, by + boxH * 0.52);
  }
}

/**
 * Draws an HTMLImageElement / HTMLVideoElement / HTMLCanvasElement center-cropped
 * (cover fit) onto a sampling canvas, extracts the scanline grid, and renders
 * the finished engraving onto targetCanvas.
 */
export function convertSourceToScanlineCanvas(source, targetCanvas, options = {}) {
  const opts = { ...STUDIO_DEFAULTS, ...options };
  const outW = targetCanvas.width;
  const outH = targetCanvas.height;

  const sampleW = 240;
  const sampleH = Math.max(120, Math.round((sampleW * outH) / outW));
  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  octx.fillStyle = '#FFFFFF';
  octx.fillRect(0, 0, sampleW, sampleH);

  const srcW = source.videoWidth || source.naturalWidth || source.width;
  const srcH = source.videoHeight || source.naturalHeight || source.height;
  if (srcW > 0 && srcH > 0) {
    const srcRatio = srcW / srcH;
    const dstRatio = sampleW / sampleH;
    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;
    if (srcRatio > dstRatio) {
      sw = srcH * dstRatio;
      sx = (srcW - sw) * 0.5;
    } else {
      sh = srcW / dstRatio;
      sy = (srcH - sh) * 0.5;
    }
    octx.drawImage(source, sx, sy, sw, sh, 0, 0, sampleW, sampleH);
  }

  const imageData = octx.getImageData(0, 0, sampleW, sampleH);
  const grid = extractScanlineGridFromRGBA(imageData.data, sampleW, sampleH, {
    lineCount: opts.lineCount,
    sampleCols: sampleW,
    contrast: opts.contrast,
    whiteCut: opts.whiteCut,
    inkWeight: opts.inkWeight,
    curtain: opts.curtain
  });

  const tctx = targetCanvas.getContext('2d');
  renderScanlineGridToCanvas(tctx, outW, outH, grid, {
    invert: opts.invert,
    watermark: opts.watermark
  });
  return grid;
}
