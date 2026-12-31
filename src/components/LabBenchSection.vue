<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import {
  SEED_NOTES,
  createInitialVisitorState,
  subscribeVisitorStore,
  loadAndRecordVisit
} from '../utils/visitorStore.js';
import { playStampSound } from '../utils/stampAudio.js';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true }
});

const emit = defineEmits(['notify', 'jump-to-wall']);

const benchRef = ref(null);
const visitorState = ref(createInitialVisitorState());

const switchClicks = ref(0);
const ledBlink = ref(true);
const tukiLineIdx = ref(0);
const isResetting = ref(false);
const hasMovedAny = ref(false);

const TUKI_LINES_ZH = [
  '啾！把我拖到别处晒晒太阳。',
  'CCM-RAM 64KB 满血待命中！',
  '再戳我一下就要去写论文啦。',
  '708 实验室今日焊接零虚焊！'
];
const TUKI_LINES_EN = [
  'Peep! Drag me anywhere on the bench.',
  '64KB CCM-RAM nominal & ready!',
  'One more poke and I compile firmware.',
  'Zero cold solder joints at 708 Lab!'
];

const DEFAULT_ITEMS = [
  { id: 'stm32', x: 3, y: 8, rot: -1.4, z: 2 },
  { id: 'switch', x: 35, y: 12, rot: 1.8, z: 3 },
  { id: 'tuki', x: 64, y: 7, rot: -2.0, z: 4 },
  { id: 'cellport', x: 8, y: 54, rot: 1.2, z: 2 },
  { id: 'pinned', x: 46, y: 48, rot: -1.1, z: 5 }
];

const items = reactive(DEFAULT_ITEMS.map((it) => ({ ...it, dx: 0, dy: 0, dragging: false })));
let topZ = 10;
let activeDrag = null;
let unsubscribe = null;

const pinnedNote = computed(() => {
  const userNotes = visitorState.value.notes || [];
  return userNotes.length > 0 ? userNotes[0] : SEED_NOTES[0];
});

const tukiText = computed(() => {
  const list = props.lang === 'zh' ? TUKI_LINES_ZH : TUKI_LINES_EN;
  return list[tukiLineIdx.value % list.length];
});

function onItemPointerDown(item, e) {
  if (e.target.closest('button[data-no-drag]')) return;
  const el = e.currentTarget;
  try {
    el.setPointerCapture?.(e.pointerId);
  } catch {
    // Fallback gracefully if pointer capture is unavailable
  }
  topZ += 1;
  item.z = topZ;
  item.dragging = true;
  isResetting.value = false;

  activeDrag = {
    item,
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    origDx: item.dx,
    origDy: item.dy,
    moved: false
  };
  playStampSound('pickup');
}

function onItemPointerMove(item, e) {
  if (!activeDrag || activeDrag.item !== item) return;
  const deltaX = e.clientX - activeDrag.startX;
  const deltaY = e.clientY - activeDrag.startY;
  if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
    activeDrag.moved = true;
    hasMovedAny.value = true;
  }

  // Softly clamp drag offset inside the bench container
  const rect = benchRef.value?.getBoundingClientRect();
  const maxX = rect ? rect.width * 0.72 : 520;
  const maxY = rect ? rect.height * 0.65 : 260;

  item.dx = Math.max(-maxX, Math.min(maxX, activeDrag.origDx + deltaX));
  item.dy = Math.max(-maxY, Math.min(maxY, activeDrag.origDy + deltaY));
}

function onItemPointerUp(item, e) {
  if (!activeDrag || activeDrag.item !== item) return;
  try {
    e.currentTarget?.releasePointerCapture?.(e.pointerId);
  } catch {
    // Ignore release errors
  }
  item.dragging = false;
  const wasClick = !activeDrag.moved;
  activeDrag = null;

  if (wasClick) {
    handleArtifactClick(item.id);
  } else {
    playStampSound('drop');
  }
}

function handleArtifactClick(id) {
  if (id === 'switch') {
    switchClicks.value += 1;
    playStampSound('switch');
  } else if (id === 'tuki') {
    tukiLineIdx.value = (tukiLineIdx.value + 1) % TUKI_LINES_ZH.length;
    playStampSound('peep');
  } else if (id === 'stm32') {
    ledBlink.value = !ledBlink.value;
    playStampSound('stamp');
  } else if (id === 'cellport') {
    playStampSound('stamp');
  }
}

function resetBench() {
  isResetting.value = true;
  DEFAULT_ITEMS.forEach((def, idx) => {
    items[idx].dx = 0;
    items[idx].dy = 0;
    items[idx].rot = def.rot;
    items[idx].z = def.z;
    items[idx].dragging = false;
  });
  hasMovedAny.value = false;
  playStampSound('chime');
  emit('notify', props.t.benchResetToast);
}

onMounted(async () => {
  unsubscribe = subscribeVisitorStore(({ state }) => {
    visitorState.value = state;
  });
  const loaded = await loadAndRecordVisit();
  visitorState.value = loaded.state;
});

onBeforeUnmount(() => {
  if (unsubscribe) unsubscribe();
});
</script>

<template>
  <section id="bench" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secBenchKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secBenchTitle }}</h2>
        </div>

        <button
          type="button"
          class="reset-bench-btn"
          :class="{ 'is-highlighted': hasMovedAny }"
          @click="resetBench"
        >
          {{ t.benchResetBtn }}
        </button>
      </div>

      <p class="bench-intro">{{ t.benchIntro }}</p>

      <div ref="benchRef" class="bench-surface">
        <div class="bench-grid-label" aria-hidden="true">BENCH_708 // DRAGGABLE ARTIFACTS</div>
        <div class="drag-cue-tag" aria-hidden="true">{{ t.benchDragCue }}</div>

        <!-- 1. STM32F469 Dev Board Card -->
        <div
          class="desk-item item-stm32"
          :class="{ 'is-dragging': items[0].dragging, 'is-resetting': isResetting }"
          :style="{
            left: `${items[0].x}%`,
            top: `${items[0].y}%`,
            zIndex: items[0].z,
            transform: `translate3d(${items[0].dx}px, ${items[0].dy}px, 0) rotate(${items[0].dragging ? 0 : items[0].rot}deg) scale(${items[0].dragging ? 1.03 : 1})`
          }"
          @pointerdown="onItemPointerDown(items[0], $event)"
          @pointermove="onItemPointerMove(items[0], $event)"
          @pointerup="onItemPointerUp(items[0], $event)"
          @pointercancel="onItemPointerUp(items[0], $event)"
        >
          <div class="card-bar">
            <span>STM32F469_DEV</span>
            <span class="led-dot" :class="{ 'is-lit': ledBlink }"></span>
          </div>
          <div class="stm-body">
            <svg width="38" height="38" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
              <rect x="6" y="6" width="12" height="12" fill="#111726" />
              <rect x="9" y="9" width="6" height="6" fill="#E6ECEF" />
              <rect x="8" y="2" width="2" height="4" fill="#111726" />
              <rect x="11" y="2" width="2" height="4" fill="#111726" />
              <rect x="14" y="2" width="2" height="4" fill="#111726" />
              <rect x="8" y="18" width="2" height="4" fill="#111726" />
              <rect x="11" y="18" width="2" height="4" fill="#111726" />
              <rect x="14" y="18" width="2" height="4" fill="#111726" />
              <rect x="2" y="8" width="4" height="2" fill="#111726" />
              <rect x="2" y="11" width="4" height="2" fill="#111726" />
              <rect x="2" y="14" width="4" height="2" fill="#111726" />
              <rect x="18" y="8" width="4" height="2" fill="#111726" />
              <rect x="18" y="11" width="4" height="2" fill="#111726" />
              <rect x="18" y="14" width="4" height="2" fill="#111726" />
            </svg>
            <div class="stm-specs">
              <div class="spec-big">&lt;10MS INT8</div>
              <div class="spec-sub">64KB CCM-RAM · 180MHz</div>
            </div>
          </div>
        </div>

        <!-- 2. Tactile PCB Micro-Switch Test Jig -->
        <div
          class="desk-item item-switch"
          :class="{ 'is-dragging': items[1].dragging, 'is-resetting': isResetting }"
          :style="{
            left: `${items[1].x}%`,
            top: `${items[1].y}%`,
            zIndex: items[1].z,
            transform: `translate3d(${items[1].dx}px, ${items[1].dy}px, 0) rotate(${items[1].dragging ? 0 : items[1].rot}deg) scale(${items[1].dragging ? 1.03 : 1})`
          }"
          @pointerdown="onItemPointerDown(items[1], $event)"
          @pointermove="onItemPointerMove(items[1], $event)"
          @pointerup="onItemPointerUp(items[1], $event)"
          @pointercancel="onItemPointerUp(items[1], $event)"
        >
          <div class="card-bar">
            <span>PCB // MICRO_SW</span>
            <span>CLICK!</span>
          </div>
          <div class="switch-body">
            <div class="switch-cap">
              <span class="switch-plunger"></span>
            </div>
            <div>
              <div class="switch-label">{{ t.benchSwitchClicks }}</div>
              <div class="switch-num">{{ String(switchClicks).padStart(3, '0') }}</div>
            </div>
          </div>
        </div>

        <!-- 3. Tuki Pixel Sticker Card -->
        <div
          class="desk-item item-tuki"
          :class="{ 'is-dragging': items[2].dragging, 'is-resetting': isResetting }"
          :style="{
            left: `${items[2].x}%`,
            top: `${items[2].y}%`,
            zIndex: items[2].z,
            transform: `translate3d(${items[2].dx}px, ${items[2].dy}px, 0) rotate(${items[2].dragging ? 0 : items[2].rot}deg) scale(${items[2].dragging ? 1.03 : 1})`
          }"
          @pointerdown="onItemPointerDown(items[2], $event)"
          @pointermove="onItemPointerMove(items[2], $event)"
          @pointerup="onItemPointerUp(items[2], $event)"
          @pointercancel="onItemPointerUp(items[2], $event)"
        >
          <div class="card-bar is-dark">
            <span>TUKI // STICKER</span>
            <span>PEEP!</span>
          </div>
          <div class="tuki-body">
            <svg width="28" height="28" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
              <rect x="4" y="1" width="8" height="13" fill="#111726" />
              <rect x="5" y="4" width="2" height="2" fill="#E6ECEF" />
              <rect x="9" y="4" width="2" height="2" fill="#E6ECEF" />
              <rect x="6" y="7" width="4" height="5" fill="#E6ECEF" />
              <rect x="3" y="14" width="4" height="1.5" fill="#111726" />
              <rect x="9" y="14" width="4" height="1.5" fill="#111726" />
            </svg>
            <div class="tuki-line">{{ tukiText }}</div>
          </div>
        </div>

        <!-- 4. CELLPORT 3D Blueprint Tag -->
        <div
          class="desk-item item-cellport"
          :class="{ 'is-dragging': items[3].dragging, 'is-resetting': isResetting }"
          :style="{
            left: `${items[3].x}%`,
            top: `${items[3].y}%`,
            zIndex: items[3].z,
            transform: `translate3d(${items[3].dx}px, ${items[3].dy}px, 0) rotate(${items[3].dragging ? 0 : items[3].rot}deg) scale(${items[3].dragging ? 1.03 : 1})`
          }"
          @pointerdown="onItemPointerDown(items[3], $event)"
          @pointermove="onItemPointerMove(items[3], $event)"
          @pointerup="onItemPointerUp(items[3], $event)"
          @pointercancel="onItemPointerUp(items[3], $event)"
        >
          <div class="card-bar">
            <span>CELLPORT_3D</span>
            <span>12/12</span>
          </div>
          <div class="bp-body">
            <div class="bp-title">AGV FLEET TWIN</div>
            <div class="bp-sub">PLANAR UNION · ZERO Z-FIGHT · H3 60FPS</div>
          </div>
        </div>

        <!-- 5. Latest Pinned Visitor Footprint Sticky Note -->
        <div
          class="desk-item item-pinned"
          :class="{ 'is-dragging': items[4].dragging, 'is-resetting': isResetting }"
          :style="{
            left: `${items[4].x}%`,
            top: `${items[4].y}%`,
            zIndex: items[4].z,
            transform: `translate3d(${items[4].dx}px, ${items[4].dy}px, 0) rotate(${items[4].dragging ? 0 : items[4].rot}deg) scale(${items[4].dragging ? 1.03 : 1})`
          }"
          @pointerdown="onItemPointerDown(items[4], $event)"
          @pointermove="onItemPointerMove(items[4], $event)"
          @pointerup="onItemPointerUp(items[4], $event)"
          @pointercancel="onItemPointerUp(items[4], $event)"
        >
          <div class="card-bar">
            <span>▪ {{ t.benchPinnedLabel }}</span>
            <span>{{ pinnedNote.author }}</span>
          </div>
          <div class="pinned-body">
            <img
              v-if="pinnedNote.avatar"
              :src="pinnedNote.avatar"
              :alt="pinnedNote.author"
              class="pinned-avatar"
              width="38"
              height="38"
            />
            <div class="pinned-copy">
              <p v-if="pinnedNote.isSeed || pinnedNote.message" class="pinned-msg">
                {{
                  pinnedNote.isSeed
                    ? lang === 'zh'
                      ? pinnedNote.messageZh
                      : pinnedNote.messageEn
                    : pinnedNote.message
                }}
              </p>
              <img
                v-if="pinnedNote.doodle"
                :src="pinnedNote.doodle"
                alt="Pinned doodle"
                class="pinned-doodle"
              />
              <button
                type="button"
                data-no-drag="1"
                class="pinned-jump"
                @click="$emit('jump-to-wall')"
              >
                {{ t.benchPinnedAction }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section-block {
  border-top: 1.5px solid var(--ink);
  padding: 64px 32px;
}

.section-inner {
  max-width: 1280px;
  margin: 0 auto;
}

.sec-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 12px;
}

.reset-bench-btn {
  padding: 7px 14px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11.5px;
  font-weight: 600;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.16s ease;
}

.reset-bench-btn:hover,
.reset-bench-btn.is-highlighted {
  background: var(--ink);
  color: var(--paper);
}

.reset-bench-btn:active {
  transform: scale(0.97);
}

.bench-intro {
  margin: 0 0 22px;
  font-size: 13px;
  line-height: 1.68;
  color: var(--body-ink);
  max-width: 720px;
}

.bench-surface {
  position: relative;
  height: 410px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background-color: var(--paper);
  background-image: radial-gradient(rgba(17, 23, 38, 0.22) 1px, transparent 1px);
  background-size: 24px 24px;
  overflow: hidden;
  user-select: none;
}

.bench-grid-label {
  position: absolute;
  left: 14px;
  bottom: 10px;
  font-size: 10px;
  color: var(--muted-ink);
  letter-spacing: 0.08em;
  pointer-events: none;
}

.drag-cue-tag {
  position: absolute;
  right: 14px;
  top: 12px;
  padding: 3px 8px;
  border: 1px solid var(--ink);
  background: var(--bubble-bg);
  color: var(--ink);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  pointer-events: none;
}

.desk-item {
  position: absolute;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  cursor: grab;
  touch-action: none;
  will-change: transform;
  transition: box-shadow 0.15s ease;
}

.desk-item.is-dragging {
  cursor: grabbing;
  background: var(--bubble-bg);
}

.desk-item.is-resetting {
  transition: transform 0.44s cubic-bezier(0.22, 1, 0.36, 1);
}

.card-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 5px 10px;
  border-bottom: 1.5px solid var(--ink);
  background: var(--bubble-bg);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.card-bar.is-dark {
  background: var(--ink);
  color: var(--paper);
}

.item-stm32 {
  width: 248px;
}

.led-dot {
  width: 7px;
  height: 7px;
  border: 1px solid var(--ink);
  background: transparent;
}

.led-dot.is-lit {
  background: var(--ink);
}

.stm-body {
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.spec-big {
  font-family: var(--pixel);
  font-size: 15px;
  line-height: 1.1;
}

.spec-sub {
  margin-top: 4px;
  font-size: 10.5px;
  color: var(--muted-ink);
}

.item-switch {
  width: 214px;
}

.switch-body {
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.switch-cap {
  width: 38px;
  height: 38px;
  border: 1.5px solid var(--ink);
  background: var(--bubble-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.switch-plunger {
  width: 16px;
  height: 16px;
  background: var(--ink);
  display: block;
}

.item-switch:active .switch-plunger {
  transform: scale(0.84);
}

.switch-label {
  font-size: 10px;
  color: var(--muted-ink);
}

.switch-num {
  font-family: var(--pixel);
  font-size: 22px;
  line-height: 1.1;
}

.item-tuki {
  width: 246px;
}

.tuki-body {
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.tuki-line {
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--body-ink);
}

.item-cellport {
  width: 256px;
}

.bp-body {
  padding: 12px;
}

.bp-title {
  font-family: var(--pixel);
  font-size: 14px;
  color: var(--ink);
}

.bp-sub {
  margin-top: 5px;
  font-size: 10px;
  color: var(--muted-ink);
  letter-spacing: 0.04em;
}

.item-pinned {
  width: 318px;
}

.pinned-body {
  padding: 12px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.pinned-avatar {
  width: 38px;
  height: 38px;
  border: 1.5px solid var(--ink);
  object-fit: cover;
  image-rendering: pixelated;
  flex-shrink: 0;
}

.pinned-copy {
  flex: 1;
  min-width: 0;
}

.pinned-msg {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--body-ink);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.pinned-doodle {
  margin-top: 6px;
  display: block;
  width: 120px;
  height: auto;
  border: 1px solid var(--ink);
}

.pinned-jump {
  margin-top: 8px;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
  .bench-surface {
    height: auto;
    padding: 38px 14px 36px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  .desk-item {
    position: relative;
    left: auto !important;
    top: auto !important;
    width: 100%;
  }
}
</style>
