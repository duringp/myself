import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import {
  PROFILE,
  ABOUT_DATA,
  JOURNEY_CATEGORIES,
  JOURNEY_ITEMS,
  PROJECT_CATEGORIES,
  PROJECTS,
  HONOR_LEVELS,
  HONORS,
  FIELD_NOTES,
  SKILL_INFRA,
  I18N,
  buildPixelHeadlineModel
} from '../src/data/siteData.js';

import { resolveMediaSlot } from '../src/utils/mediaRegistry.js';
import { parseRouteHash, formatRouteHash, getAdjacentPages } from '../src/utils/router.js';
import { extractScanlineGridFromRGBA } from '../src/engine/imageToScanline.js';
import {
  PIXEL_STAMPS,
  createInitialVisitorState,
  applyStampToState,
  sanitizeAvatarDataUrl,
  sanitizeDoodleDataUrl,
  sanitizeGuestbookInput,
  MAX_STAMPS_PER_BADGE
} from '../src/utils/visitorStore.js';
import { decodeBootstrapFrame0 } from '../src/engine/tukiBootstrapFrame.js';
import {
  TUKI_META,
  smoothstep,
  computeTukiStageBox,
  parseTukiBinaryBuffer,
  interpolateRowThickness
} from '../src/engine/scanlinePenguin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('I18N zh and en dictionaries have identical keys and non-empty values', () => {
  const zhKeys = Object.keys(I18N.zh).sort();
  const enKeys = Object.keys(I18N.en).sort();
  assert.deepEqual(zhKeys, enKeys);

  for (const key of zhKeys) {
    const zhVal = I18N.zh[key];
    const enVal = I18N.en[key];
    if (Array.isArray(zhVal)) {
      assert.ok(Array.isArray(enVal), `Expected array for en.${key}`);
      assert.equal(zhVal.length, enVal.length, `Bubble array length mismatch for ${key}`);
      assert.ok(zhVal.length >= 4);
    } else {
      assert.equal(typeof zhVal, 'string');
      assert.equal(typeof enVal, 'string');
      assert.ok(zhVal.trim().length > 0, `Empty zh.${key}`);
      assert.ok(enVal.trim().length > 0, `Empty en.${key}`);
    }
  }
});

test('About, Journey, Projects, Honors, and Field Notes datasets are complete and cross-linked', () => {
  // About
  assert.equal(ABOUT_DATA.capabilities.length, 4);
  assert.ok(ABOUT_DATA.nowItems.length >= 3);
  assert.equal(ABOUT_DATA.facts.length, 4);

  // Journey
  assert.equal(JOURNEY_ITEMS.length, 6);
  const validJourneyCats = new Set(JOURNEY_CATEGORIES.map((c) => c.id));
  const projectIds = new Set(PROJECTS.map((p) => p.id));
  const honorIds = new Set(HONORS.map((h) => h.id));

  for (const item of JOURNEY_ITEMS) {
    assert.ok(validJourneyCats.has(item.category), `Invalid journey category: ${item.category}`);
    assert.ok(item.titleZh && item.titleEn && item.challengeZh && item.takeawayZh);
    assert.ok(item.photoSlot && item.photoHint);
    if (item.linkedProjectId) assert.ok(projectIds.has(item.linkedProjectId));
    if (item.linkedHonorId) assert.ok(honorIds.has(item.linkedHonorId));
  }

  // Projects
  assert.equal(PROJECTS.length, 6);
  const validProjCats = new Set(PROJECT_CATEGORIES.map((c) => c.id));
  for (const p of PROJECTS) {
    assert.ok(p.id && p.code && p.metric);
    assert.ok(validProjCats.has(p.category), `Invalid project category ${p.category}`);
    assert.equal(p.metricsList.length, 3);
    assert.equal(p.architectureZh.length, 3);
    assert.equal(p.architectureEn.length, 3);
    assert.ok(p.challengeZh && p.challengeEn);
    assert.ok(p.imageSlot && p.imageHint);
    assert.ok(p.url.startsWith('https://'));
    for (const link of p.links) {
      assert.ok(link.url.startsWith('https://'));
    }
  }
  assert.equal(PROJECTS.filter((p) => p.category === 'edge-hw').length, 2);
  assert.equal(PROJECTS.filter((p) => p.category === '3d-spatial').length, 2);
  assert.equal(PROJECTS.filter((p) => p.category === 'fullstack-ai').length, 2);

  // Honors
  assert.equal(HONORS.length, 6);
  const validLevels = new Set(HONOR_LEVELS.map((l) => l.id));
  for (const h of HONORS) {
    assert.ok(validLevels.has(h.level), `Invalid honor level ${h.level}`);
    assert.ok(h.imageSlot && h.imageHint);
    if (h.linkedProjectId) assert.ok(projectIds.has(h.linkedProjectId));
  }

  // Field Notes & Skill Infra
  assert.equal(FIELD_NOTES.length, 4);
  for (const n of FIELD_NOTES) {
    assert.equal(n.highlightsZh.length, 3);
    assert.equal(n.highlightsEn.length, 3);
  }
  assert.equal(SKILL_INFRA.publicRepos.length, 4);

  // Media slot registry returns null cleanly outside Vite when empty
  assert.equal(resolveMediaSlot('avatar/portrait'), null);

  // 5-page modular hash router & legacy alias checks
  assert.deepEqual(parseRouteHash(''), { page: 'home', section: null });
  assert.deepEqual(parseRouteHash('#/'), { page: 'home', section: null });
  assert.deepEqual(parseRouteHash('#/about'), { page: 'about', section: null });
  assert.deepEqual(parseRouteHash('#/about/journey'), { page: 'about', section: 'journey' });
  assert.deepEqual(parseRouteHash('#/projects'), { page: 'projects', section: null });
  assert.deepEqual(parseRouteHash('#/projects/notes'), { page: 'projects', section: 'notes' });
  assert.deepEqual(parseRouteHash('#/honors'), { page: 'honors', section: null });
  assert.deepEqual(parseRouteHash('#/playground'), { page: 'playground', section: null });
  assert.deepEqual(parseRouteHash('#/playground/bench'), { page: 'playground', section: 'bench' });
  assert.deepEqual(parseRouteHash('#/playground/lab'), { page: 'playground', section: 'lab' });
  assert.deepEqual(parseRouteHash('#/playground/guestbook'), { page: 'playground', section: 'guestbook' });
  // Legacy aliases stay working
  assert.deepEqual(parseRouteHash('#/portfolio'), { page: 'about', section: null });
  assert.deepEqual(parseRouteHash('#/portfolio/honors'), { page: 'honors', section: null });
  assert.deepEqual(parseRouteHash('#/portfolio/lab'), { page: 'playground', section: 'lab' });
  assert.deepEqual(parseRouteHash('#/portfolio/guestbook'), { page: 'playground', section: 'guestbook' });

  assert.equal(formatRouteHash('home'), '#/');
  assert.equal(formatRouteHash('about'), '#/about');
  assert.equal(formatRouteHash('about', 'journey'), '#/about/journey');
  assert.equal(formatRouteHash('projects', 'notes'), '#/projects/notes');
  assert.equal(formatRouteHash('honors'), '#/honors');
  assert.equal(formatRouteHash('playground', 'guestbook'), '#/playground/guestbook');

  assert.deepEqual(getAdjacentPages('about'), { prev: 'home', next: 'projects' });
  assert.deepEqual(getAdjacentPages('projects'), { prev: 'about', next: 'honors' });
  assert.deepEqual(getAdjacentPages('honors'), { prev: 'projects', next: 'playground' });
  assert.deepEqual(getAdjacentPages('playground'), { prev: 'honors', next: 'home' });
});

test('8-bit pixel headline builder produces deterministic SVG rects', () => {
  const model = buildPixelHeadlineModel(PROFILE.headlineLines);
  assert.match(model.viewBox, /^0 0 \d+ 16$/);
  assert.ok(model.rects.length > 150);
});

test('Security redline: zero private IPs or sensitive tokens in index.html and src/', () => {
  const forbiddenPatterns = [
    /119\.91\.\d+\.\d+/,
    /192\.168\.\d+\.\d+/,
    /10\.0\.\d+\.\d+/,
    /sk-[a-zA-Z0-9]{16,}/,
    /ghp_[a-zA-Z0-9]{16,}/,
    /BEGIN RSA PRIVATE KEY/
  ];

  function collectFiles(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        out.push(...collectFiles(full));
      } else if (/\.(js|mjs|vue|css|html|json|md)$/i.test(entry.name)) {
        out.push(full);
      }
    }
    return out;
  }

  const filesToScan = [
    path.join(ROOT, 'index.html'),
    ...collectFiles(path.join(ROOT, 'src'))
  ];

  for (const file of filesToScan) {
    const content = fs.readFileSync(file, 'utf8');
    for (const pattern of forbiddenPatterns) {
      assert.equal(
        pattern.test(content),
        false,
        `Forbidden sensitive pattern ${pattern} matched in ${path.relative(ROOT, file)}`
      );
    }
  }
});

test('1:1 Rookery Tuki 200-frame vector archive, bootstrap frame, and stage geometry', () => {
  assert.equal(smoothstep(0, 10, -2), 0);
  assert.equal(smoothstep(0, 10, 5), 0.5);
  assert.equal(smoothstep(0, 10, 15), 1);

  const frame0 = decodeBootstrapFrame0();
  assert.equal(frame0.length, TUKI_META.numRows * TUKI_META.numCols);

  const gzBuf = fs.readFileSync(path.join(ROOT, 'public/tuki-scanlines.bin'));
  const rawBuf = zlib.gunzipSync(gzBuf);
  const archive = parseTukiBinaryBuffer(new Uint8Array(rawBuf));

  assert.equal(archive.numFrames, 200);
  assert.equal(archive.numRows, 76);
  assert.equal(archive.numCols, 348);
  assert.deepEqual(
    archive.framesData.subarray(0, archive.frameStride),
    frame0
  );

  const outRow = new Float32Array(archive.numCols);
  interpolateRowThickness(
    archive.framesData,
    archive.frameStride,
    archive.numCols,
    archive.levels,
    0,
    1,
    0.5,
    30,
    6.8,
    outRow
  );
  assert.equal(outRow[0], 0);
  assert.ok(outRow[archive.numCols - 1] > 1.0);

  const box = computeTukiStageBox(1440, 662, false);
  assert.ok(Math.abs(box.drawW - 696) < 2);
  assert.ok(Math.abs(box.drawH - 536) < 2);
  assert.ok(Math.abs(box.bubbleLeftPx - 1087) < 3);
});

test('Rookery Scanline Image Converter math produces crisp ink on dark and 0 on white', () => {
  const W = 40;
  const H = 40;
  const rgba = new Uint8ClampedArray(W * H * 4);
  // Top half pure white paper, bottom half pure dark ink
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const val = y < H / 2 ? 255 : 15;
      rgba[idx] = val;
      rgba[idx + 1] = val;
      rgba[idx + 2] = val;
      rgba[idx + 3] = 255;
    }
  }
  const grid = extractScanlineGridFromRGBA(rgba, W, H, {
    lineCount: 24,
    sampleCols: 64,
    curtain: false
  });
  assert.equal(grid.rows, 24);
  assert.equal(grid.cols, 64);
  // Top row (white) -> 0 ink
  assert.equal(grid.data[10], 0);
  // Bottom row (dark) -> heavy ink > 0.7
  assert.ok(grid.data[(grid.rows - 2) * grid.cols + 10] > 0.7);
});

test('Visitor pixel stamps and guestbook validation enforce bounds cleanly', () => {
  assert.equal(PIXEL_STAMPS.length, 6);
  let st = createInitialVisitorState();
  for (let i = 0; i < MAX_STAMPS_PER_BADGE; i++) {
    const r = applyStampToState(st, 'peep');
    assert.equal(r.ok, true);
    st = r.state;
  }
  assert.equal(st.stamps.peep, MAX_STAMPS_PER_BADGE);
  // 6th stamp on same badge blocked cleanly
  const over = applyStampToState(st, 'peep');
  assert.equal(over.ok, false);
  assert.equal(over.reason, 'LIMIT_REACHED');

  // Guestbook input & scanline avatar sanitization
  assert.equal(sanitizeGuestbookInput({ author: 'Du', message: 'a', stampId: 'peep' }).ok, false);
  const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  assert.equal(sanitizeAvatarDataUrl(validPng), validPng);
  assert.equal(sanitizeAvatarDataUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeAvatarDataUrl('https://evil.example/a.png'), '');

  const okNote = sanitizeGuestbookInput({
    author: '  Alice\n',
    message: '  Cool penguin! ',
    stampId: 'scanline',
    avatar: validPng
  });
  assert.equal(okNote.ok, true);
  assert.equal(okNote.entry.author, 'Alice');
  assert.equal(okNote.entry.message, 'Cool penguin!');
  assert.equal(okNote.entry.stampId, 'scanline');
  assert.equal(okNote.entry.avatar, validPng);

  // Pure doodle without text caption is allowed and validated
  assert.equal(sanitizeDoodleDataUrl(validPng), validPng);
  const doodleOnly = sanitizeGuestbookInput({
    author: 'Sketcher',
    message: '',
    stampId: 'peep',
    doodle: validPng
  });
  assert.equal(doodleOnly.ok, true);
  assert.equal(doodleOnly.entry.doodle, validPng);
});
