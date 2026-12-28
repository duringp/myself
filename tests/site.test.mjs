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
import { parseRouteHash, formatRouteHash } from '../src/utils/router.js';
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

  // Two-page hash router checks
  assert.deepEqual(parseRouteHash(''), { page: 'home', section: null });
  assert.deepEqual(parseRouteHash('#/'), { page: 'home', section: null });
  assert.deepEqual(parseRouteHash('#/portfolio'), { page: 'portfolio', section: null });
  assert.deepEqual(parseRouteHash('#/portfolio/honors'), { page: 'portfolio', section: 'honors' });
  assert.deepEqual(parseRouteHash('#/projects'), { page: 'portfolio', section: 'projects' });
  assert.equal(formatRouteHash('home'), '#/');
  assert.equal(formatRouteHash('portfolio'), '#/portfolio');
  assert.equal(formatRouteHash('portfolio', 'journey'), '#/portfolio/journey');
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
