/* =========================================================================
   1:1 EXACT VECTOR SCANLINE RENDERER FOR THANOR.AI ROOKERY PENGUIN (TUKI)
   -------------------------------------------------------------------------
   - Renders the authentic 200-frame (8.000s @ 25fps) seamless scanline loop
     extracted directly from Rookery's master stage at infinite Retina DPR.
   - Instant 0ms synchronous first paint via inline RLE Frame 0 bootstrap;
     seamlessly upgrades to full 60fps/120fps temporally-interpolated 200-frame
     animation once `tuki-scanlines.bin` finishes streaming decompression.
   - Zero video color-profile box seam: draws pure #111726 vector ribbon paths
     over transparent canvas atop CSS `--paper: #E6ECEF`.
   ========================================================================= */

import { TUKI_META, decodeBootstrapFrame0 } from './tukiBootstrapFrame.js';

export { TUKI_META };

const TUKI_EXPECTED_VERSION = 1;
const TUKI_MAX_DIM = 1024;
const TUKI_MAX_FRAMES = 10000;

export function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 || 1)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes exact 1:1 stage placement box (flush right on desktop, centered on mobile)
 * and synchronized bottom-left speech-bubble anchor so the 8-bit pixel tail always
 * sits at the exact Rookery offset above Tuki's head halo.
 */
export function computeTukiStageBox(cw, ch, isMobile = false) {
  const aspect = TUKI_META.stageWidth / TUKI_META.stageHeight; // 696 / 536 = 1.2985

  if (isMobile) {
    const drawH = Math.min(ch * 0.94, (cw / aspect) * 1.05);
    const drawW = drawH * aspect;
    const drawX0 = cw - drawW;
    const drawY0 = (ch - drawH) * 0.54;
    return {
      drawX0,
      drawY0,
      drawW,
      drawH,
      bubbleLeftPx: Math.max(12, drawX0 + 0.4928 * drawW),
      bubbleTopPx: Math.max(8, drawY0 + 0.097 * drawH)
    };
  }

  // On original 1440x662 desktop: drawH = 662 * 0.8097 = 536px, drawW = 696px, drawX0 = 744px!
  const maxByWidth = (cw * 0.535) / aspect;
  const drawH = Math.min(ch * 0.81, maxByWidth);
  const drawW = drawH * aspect;
  const drawX0 = cw - drawW;
  const drawY0 = (ch - drawH) * 0.50;

  // In original 1440x662: bubble left = 1087 (stage rel 0.4928), bubble bottom = 170 (stage rel 0.2052)
  const bubbleLeftPx = drawX0 + 0.4928 * drawW;
  const bubbleBottomFromTopPx = drawY0 + 0.2052 * drawH;

  return {
    drawX0,
    drawY0,
    drawW,
    drawH,
    bubbleLeftPx,
    bubbleBottomPx: ch - bubbleBottomFromTopPx
  };
}

/**
 * Reconstructs cumulative uint8 frames [numFrames * numRows * numCols]
 * from a decompressed TUKI binary buffer (16-byte header + frame-delta uint8 payload).
 */
export function parseTukiBinaryBuffer(inputBuf) {
  let uint8Buf = null;
  if (inputBuf instanceof Uint8Array) {
    uint8Buf = inputBuf;
  } else if (inputBuf instanceof ArrayBuffer) {
    uint8Buf = new Uint8Array(inputBuf);
  } else if (ArrayBuffer.isView(inputBuf)) {
    uint8Buf = new Uint8Array(inputBuf.buffer, inputBuf.byteOffset, inputBuf.byteLength);
  } else {
    throw new TypeError('Invalid TUKI scanline archive buffer: expected Uint8Array or ArrayBuffer');
  }

  const payloadOffset = 16;
  if (uint8Buf.byteLength < payloadOffset) {
    throw new RangeError(`Truncated TUKI scanline header: ${uint8Buf.byteLength} bytes`);
  }

  const view = new DataView(uint8Buf.buffer, uint8Buf.byteOffset, uint8Buf.byteLength);
  const magic =
    String.fromCharCode(uint8Buf[0]) +
    String.fromCharCode(uint8Buf[1]) +
    String.fromCharCode(uint8Buf[2]) +
    String.fromCharCode(uint8Buf[3]);
  if (magic !== 'TUKI') {
    throw new Error(`Invalid TUKI scanline archive magic: ${magic}`);
  }

  const version = view.getUint8(4);
  if (version !== TUKI_EXPECTED_VERSION) {
    throw new Error(`Unsupported TUKI scanline archive version: ${version}`);
  }

  const numRows = view.getUint8(5);
  const numFrames = view.getUint16(6, true);
  const numCols = view.getUint16(8, true);
  const fps = view.getUint8(10);
  const levels = view.getUint8(11);
  const y0Norm = view.getFloat32(12, true);

  if (!Number.isInteger(numRows) || numRows < 1 || numRows > TUKI_MAX_DIM) {
    throw new RangeError(`Invalid TUKI row count: ${numRows}`);
  }
  if (!Number.isInteger(numCols) || numCols < 1 || numCols > TUKI_MAX_DIM) {
    throw new RangeError(`Invalid TUKI column count: ${numCols}`);
  }
  if (!Number.isInteger(numFrames) || numFrames < 1 || numFrames > TUKI_MAX_FRAMES) {
    throw new RangeError(`Invalid TUKI frame count: ${numFrames}`);
  }
  if (!Number.isInteger(fps) || fps < 1 || fps > 240) {
    throw new RangeError(`Invalid TUKI fps: ${fps}`);
  }
  if (!Number.isInteger(levels) || levels < 1 || levels > 255) {
    throw new RangeError(`Invalid TUKI quantization levels: ${levels}`);
  }
  if (!Number.isFinite(y0Norm) || y0Norm < -1 || y0Norm > 2) {
    throw new RangeError(`Invalid TUKI y0Norm: ${y0Norm}`);
  }

  const frameStride = numRows * numCols;
  const expectedPayload = numFrames * frameStride;
  if (!Number.isSafeInteger(expectedPayload) || expectedPayload < 1) {
    throw new RangeError('Invalid TUKI payload dimensions');
  }
  if (uint8Buf.byteLength < payloadOffset + expectedPayload) {
    throw new RangeError(
      `Truncated TUKI scanline archive: got ${uint8Buf.byteLength}, expected >= ${payloadOffset + expectedPayload}`
    );
  }

  const framesData = new Uint8Array(expectedPayload);
  // Frame 0 is literal
  framesData.set(uint8Buf.subarray(payloadOffset, payloadOffset + frameStride), 0);

  // Subsequent frames are mod-256 deltas from previous frame
  for (let f = 1; f < numFrames; f++) {
    const prevOff = (f - 1) * frameStride;
    const curOff = f * frameStride;
    const srcOff = payloadOffset + curOff;
    for (let i = 0; i < frameStride; i++) {
      framesData[curOff + i] = (framesData[prevOff + i] + uint8Buf[srcOff + i]) & 0xff;
    }
  }

  return {
    version,
    numFrames,
    numRows,
    numCols,
    fps,
    levels,
    y0Norm,
    frameStride,
    framesData
  };
}

/**
 * Computes temporally-interpolated pixel thickness array for a single scanline row k.
 */
export function interpolateRowThickness(
  framesData,
  frameStride,
  numCols,
  levels,
  f0,
  f1,
  frac,
  rowIdx,
  rowPitchPx,
  outBuf
) {
  if (!outBuf || typeof outBuf.length !== 'number') {
    throw new TypeError('Invalid output buffer for interpolateRowThickness');
  }
  if (!Number.isFinite(levels) || levels <= 0) {
    throw new RangeError(`Invalid quantization levels: ${levels}`);
  }
  const safeCols = Math.max(0, Math.min(numCols | 0, outBuf.length));
  if (
    !framesData ||
    safeCols === 0 ||
    !Number.isFinite(rowPitchPx) ||
    rowPitchPx <= 0 ||
    rowIdx < 0
  ) {
    outBuf.fill(0, 0, safeCols);
    return;
  }

  const clampedFrac = Number.isFinite(frac) ? Math.max(0, Math.min(1, frac)) : 0;
  const scale = rowPitchPx / levels;
  const base0 = (f0 | 0) * frameStride + (rowIdx | 0) * numCols;
  const base1 = (f1 | 0) * frameStride + (rowIdx | 0) * numCols;

  if (
    base0 < 0 ||
    base1 < 0 ||
    base0 + safeCols > framesData.length ||
    base1 + safeCols > framesData.length
  ) {
    outBuf.fill(0, 0, safeCols);
    return;
  }

  const w0 = 1.0 - clampedFrac;
  for (let c = 0; c < safeCols; c++) {
    const v = framesData[base0 + c] * w0 + framesData[base1 + c] * clampedFrac;
    const px = v * scale;
    outBuf[c] = Number.isFinite(px) && px > 0 ? px : 0;
  }
}

function strokeVectorScanlineRow(ctx, y, x0, stepX, cw, thickArr, numCols) {
  if (
    !Number.isFinite(y) ||
    !Number.isFinite(x0) ||
    !Number.isFinite(stepX) ||
    stepX <= 0 ||
    !Number.isFinite(cw)
  ) {
    return;
  }

  const minDrawPx = 0.22;
  const limit = Math.min(numCols | 0, thickArr.length);
  let c = 0;

  while (c < limit) {
    // Using !(val >= minDrawPx) guarantees NaN / undefined / < minDrawPx strictly advances c
    while (c < limit && !(thickArr[c] >= minDrawPx)) c++;
    if (c >= limit) break;
    const s = c;
    while (c < limit && thickArr[c] >= minDrawPx) c++;
    // Strictly guarantee forward cursor progress
    if (c <= s) c = s + 1;
    const e = c - 1;

    if (e === s) {
      const th = thickArr[s];
      if (Number.isFinite(th) && th > 0) {
        ctx.fillRect(x0 + s * stepX - stepX * 0.45, y - th * 0.5, stepX * 0.95, th);
      }
      continue;
    }

    ctx.beginPath();
    // Razor-sharp spindle left tip
    ctx.moveTo(x0 + s * stepX - stepX * 0.55, y);

    // Upper contour left -> right
    for (let j = s; j <= e; j++) {
      ctx.lineTo(x0 + j * stepX, y - thickArr[j] * 0.5);
    }

    // Right edge: extend flush to canvas right edge if segment reaches rightmost column
    if (e === limit - 1) {
      const thEnd = thickArr[e] * 0.5;
      const xRight = Math.max(cw, x0 + e * stepX + stepX);
      ctx.lineTo(xRight, y - thEnd);
      ctx.lineTo(xRight, y + thEnd);
    } else {
      ctx.lineTo(x0 + e * stepX + stepX * 0.55, y);
    }

    // Lower contour right -> left
    for (let j = e; j >= s; j--) {
      ctx.lineTo(x0 + j * stepX, y + thickArr[j] * 0.5);
    }

    ctx.closePath();
    ctx.fill();
  }
}

const archivePromiseCache = new Map();

export function clearTukiArchiveCache() {
  archivePromiseCache.clear();
}

function resolveArchiveCacheKey(url) {
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(url, window.location.href).href;
    } catch {
      return String(url);
    }
  }
  return String(url);
}

function delayMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchArchiveAttempt(url, timeoutMs, fetchImpl) {
  if (typeof DecompressionStream === 'undefined') {
    const err = new Error('DecompressionStream unavailable');
    err.nonRetryable = true;
    throw err;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => {
        controller.abort(new Error(`Archive fetch timeout after ${timeoutMs}ms`));
      }, timeoutMs)
    : null;

  try {
    const res = await fetchImpl(url, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) {
      const httpErr = new Error(`Failed to fetch ${url}: ${res.status}`);
      httpErr.status = res.status;
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
        httpErr.nonRetryable = true;
      }
      throw httpErr;
    }
    if (!res.body) {
      throw new Error('Archive response stream body unavailable');
    }
    const decompressedStream = res.body.pipeThrough(new DecompressionStream('gzip'));
    const rawArrayBuffer = await new Response(decompressedStream).arrayBuffer();
    return parseTukiBinaryBuffer(new Uint8Array(rawArrayBuffer));
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

export async function loadTukiArchive(
  url,
  {
    timeoutMs = 8000,
    retryDelayMs = 350,
    maxRetries = 1,
    fetchImpl = typeof fetch === 'function' ? fetch : null
  } = {}
) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('fetch API unavailable');
  }

  const cacheKey = resolveArchiveCacheKey(url);
  if (archivePromiseCache.has(cacheKey)) {
    return archivePromiseCache.get(cacheKey);
  }

  const loadPromise = (async () => {
    let lastErr = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fetchArchiveAttempt(url, timeoutMs, fetchImpl);
      } catch (err) {
        lastErr = err;
        if (err?.nonRetryable || attempt >= maxRetries) {
          throw err;
        }
        await delayMs(retryDelayMs);
      }
    }
    throw lastErr || new Error('Failed to load TUKI archive');
  })().catch((err) => {
    archivePromiseCache.delete(cacheKey);
    throw err;
  });

  archivePromiseCache.set(cacheKey, loadPromise);
  return loadPromise;
}

export function mountScanlinePenguin(
  canvas,
  {
    initialPaused = false,
    archiveUrl = `${(typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './'}tuki-scanlines.bin`,
    onLayoutChange = null,
    onStatusChange = null
  } = {}
) {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) {
    return {
      setPaused() {},
      seekSeconds() {},
      seekFrame() {},
      retryArchive() {},
      destroy() {}
    };
  }

  const bootstrapFrame0 = decodeBootstrapFrame0();

  let archive = {
    version: 1,
    numFrames: 1,
    numRows: TUKI_META.numRows,
    numCols: TUKI_META.numCols,
    fps: TUKI_META.fps,
    levels: TUKI_META.levels,
    y0Norm: TUKI_META.y0Norm,
    frameStride: TUKI_META.numRows * TUKI_META.numCols,
    framesData: bootstrapFrame0
  };

  let cw = 0;
  let ch = 0;
  let lastTs = null;
  let playheadSec = 0;
  let rafId = null;
  let userPaused = Boolean(initialPaused);
  let inViewport = true;
  let tabVisible = typeof document !== 'undefined' ? !document.hidden : true;
  let destroyed = false;

  const canStreamDecompress =
    typeof fetch === 'function' && typeof DecompressionStream !== 'undefined';
  let archiveLoaded = false;
  let degradedStatic = !canStreamDecompress;
  let loadingArchive = false;

  let rowBuf = new Float32Array(archive.numCols);
  let smoothBuf = new Float32Array(archive.numCols);

  function notifyStatus() {
    if (destroyed || typeof onStatusChange !== 'function') return;
    onStatusChange({
      degradedStatic,
      loaded: archiveLoaded,
      canRetry: canStreamDecompress
    });
  }

  function isEffectivelyRunning() {
    return !destroyed && !userPaused && inViewport && tabVisible && archive.numFrames > 1;
  }

  function resize() {
    if (destroyed || !canvas.parentElement) return;
    const r = canvas.parentElement.getBoundingClientRect();
    const rawDpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const dpr = Math.min(Number.isFinite(rawDpr) && rawDpr > 0 ? rawDpr : 1, 2.5);
    cw = Math.max(280, Number.isFinite(r.width) ? r.width : 280);
    ch = Math.max(280, Number.isFinite(r.height) ? r.height : 280);
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (typeof onLayoutChange === 'function') {
      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 900;
      onLayoutChange(computeTukiStageBox(cw, ch, isMobile));
    }
  }

  function ensureRowBuffers(cols) {
    if (rowBuf.length !== cols) {
      rowBuf = new Float32Array(cols);
      smoothBuf = new Float32Array(cols);
    }
  }

  function renderAtPlayhead() {
    if (destroyed) return;
    if (!cw || !ch) resize();
    if (!cw || !ch) return;

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#111726';

    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 900;
    const { drawX0, drawY0, drawW, drawH } = computeTukiStageBox(cw, ch, isMobile);
    if (
      !Number.isFinite(drawX0) ||
      !Number.isFinite(drawY0) ||
      !Number.isFinite(drawW) ||
      !Number.isFinite(drawH) ||
      drawW <= 0 ||
      drawH <= 0
    ) {
      return;
    }

    const numFrames = archive.numFrames;
    const numRows = archive.numRows;
    const numCols = archive.numCols;
    if (numRows < 1 || numCols < 1 || archive.levels < 1) return;

    ensureRowBuffers(numCols);

    const exactFrame =
      numFrames > 1
        ? (((playheadSec * archive.fps) % numFrames) + numFrames) % numFrames
        : 0;
    const f0 = Math.floor(exactFrame);
    const f1 = numFrames > 1 ? (f0 + 1) % numFrames : 0;
    const frac = exactFrame - f0;

    const stepX = drawW / numCols;
    const rowPitchPx = TUKI_META.pitchNorm * drawH;
    const yStartPx = drawY0 + archive.y0Norm * drawH;
    if (!Number.isFinite(stepX) || stepX <= 0 || !Number.isFinite(rowPitchPx) || rowPitchPx <= 0) {
      return;
    }

    for (let k = 0; k < numRows; k++) {
      const yc = yStartPx + k * rowPitchPx;
      if (!Number.isFinite(yc) || yc < -rowPitchPx || yc > ch + rowPitchPx) continue;

      interpolateRowThickness(
        archive.framesData,
        archive.frameStride,
        numCols,
        archive.levels,
        f0,
        f1,
        frac,
        k,
        rowPitchPx,
        rowBuf
      );

      // Gentle 3-tap horizontal anti-aliasing for silky Retina spindle curves
      smoothBuf[0] = rowBuf[0];
      smoothBuf[numCols - 1] = rowBuf[numCols - 1];
      for (let c = 1; c < numCols - 1; c++) {
        const v = rowBuf[c];
        if (v === 0 && rowBuf[c - 1] === 0 && rowBuf[c + 1] === 0) {
          smoothBuf[c] = 0;
        } else {
          smoothBuf[c] = 0.18 * rowBuf[c - 1] + 0.64 * v + 0.18 * rowBuf[c + 1];
        }
      }

      strokeVectorScanlineRow(ctx, yc, drawX0, stepX, cw, smoothBuf, numCols);
    }
  }

  function loop(ts) {
    rafId = null;
    if (!isEffectivelyRunning()) {
      lastTs = null;
      return;
    }
    if (lastTs !== null) {
      const dt = Math.min(0.1, Math.max(0, (ts - lastTs) * 0.001));
      playheadSec += dt;
    }
    lastTs = ts;
    renderAtPlayhead();
    if (isEffectivelyRunning()) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function scheduleLoop() {
    if (rafId === null && isEffectivelyRunning()) {
      lastTs = null;
      rafId = requestAnimationFrame(loop);
    }
  }

  function stopLoop() {
    lastTs = null;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function onResize() {
    if (destroyed) return;
    resize();
    renderAtPlayhead();
  }

  function onVisibilityChange() {
    if (destroyed) return;
    tabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    if (isEffectivelyRunning()) {
      scheduleLoop();
    } else {
      stopLoop();
    }
  }

  let dprMql = null;
  function unbindDprListener() {
    if (!dprMql) return;
    if (typeof dprMql.removeEventListener === 'function') {
      dprMql.removeEventListener('change', onDprChange);
    } else if (typeof dprMql.removeListener === 'function') {
      dprMql.removeListener(onDprChange);
    }
    dprMql = null;
  }

  function bindDprListener() {
    unbindDprListener();
    if (destroyed || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const currentDpr = window.devicePixelRatio || 1;
    dprMql = window.matchMedia(`(resolution: ${currentDpr}dppx)`);
    if (typeof dprMql.addEventListener === 'function') {
      dprMql.addEventListener('change', onDprChange);
    } else if (typeof dprMql.addListener === 'function') {
      dprMql.addListener(onDprChange);
    }
  }

  function onDprChange() {
    if (destroyed) return;
    bindDprListener();
    onResize();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', onResize);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }
  bindDprListener();

  let intersectionObserver = null;
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewport = entry.isIntersecting;
        }
        if (isEffectivelyRunning()) {
          scheduleLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvas);
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    resizeObserver = new ResizeObserver(() => {
      onResize();
    });
    resizeObserver.observe(canvas.parentElement);
  }

  function attemptArchiveLoad() {
    if (destroyed || archiveLoaded || loadingArchive) return;
    if (!canStreamDecompress) {
      degradedStatic = true;
      archiveLoaded = false;
      notifyStatus();
      return;
    }

    loadingArchive = true;
    loadTukiArchive(archiveUrl)
      .then((loaded) => {
        loadingArchive = false;
        if (destroyed) return;
        archive = loaded;
        ensureRowBuffers(archive.numCols);
        archiveLoaded = true;
        degradedStatic = false;
        notifyStatus();
        renderAtPlayhead();
        scheduleLoop();
      })
      .catch(() => {
        loadingArchive = false;
        if (destroyed) return;
        degradedStatic = true;
        archiveLoaded = false;
        renderAtPlayhead();
        notifyStatus();
      });
  }

  // Immediate synchronous first paint from embedded Frame 0!
  resize();
  renderAtPlayhead();
  notifyStatus();

  // Stream & decompress full 200-frame vector loop
  attemptArchiveLoad();

  return {
    setPaused(nextPaused) {
      userPaused = Boolean(nextPaused);
      if (!userPaused && degradedStatic && !archiveLoaded && canStreamDecompress) {
        attemptArchiveLoad();
      }
      if (isEffectivelyRunning()) {
        scheduleLoop();
      } else {
        stopLoop();
      }
    },
    seekSeconds(sec) {
      playheadSec = Number.isFinite(Number(sec)) ? Number(sec) : 0;
      renderAtPlayhead();
    },
    seekFrame(frameIdx) {
      const fps = archive.fps || TUKI_META.fps || 25;
      const idx = Number.isFinite(Number(frameIdx)) ? Number(frameIdx) : 0;
      playheadSec = idx / fps;
      renderAtPlayhead();
    },
    retryArchive() {
      if (!archiveLoaded && canStreamDecompress) {
        attemptArchiveLoad();
      }
    },
    destroy() {
      destroyed = true;
      stopLoop();
      unbindDprListener();
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', onResize);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      if (intersectionObserver) intersectionObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
    }
  };
}
