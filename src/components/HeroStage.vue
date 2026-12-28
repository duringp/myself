<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import TopNav from './TopNav.vue';
import { PROFILE } from '../data/siteData.js';
import { mountScanlinePenguin } from '../engine/scanlinePenguin.js';

const props = defineProps({
  t: { type: Object, required: true },
  bubbleText: { type: String, required: true },
  paused: { type: Boolean, required: true },
  emailCopied: { type: Boolean, required: true }
});

const emit = defineEmits(['toggle-lang', 'copy-email', 'cycle-bubble', 'toggle-pause', 'navigate']);

const canvasRef = ref(null);
const stageLayout = ref(null);
const isMobileViewport = ref(false);
let penguinController = null;

function syncViewportFlag() {
  if (typeof window !== 'undefined') {
    isMobileViewport.value = window.innerWidth <= 900;
  }
}

const bubbleStyle = computed(() => {
  if (isMobileViewport.value || !stageLayout.value) return {};
  return {
    left: `${Math.round(stageLayout.value.bubbleLeftPx)}px`,
    bottom: `${Math.round(stageLayout.value.bubbleBottomPx)}px`
  };
});

onMounted(() => {
  syncViewportFlag();
  window.addEventListener('resize', syncViewportFlag);
  if (canvasRef.value) {
    penguinController = mountScanlinePenguin(canvasRef.value, {
      initialPaused: props.paused,
      onLayoutChange(box) {
        stageLayout.value = box;
      }
    });
    if (typeof window !== 'undefined') {
      window.__tukiSeek = (sec) => penguinController?.seekSeconds(sec);
    }
  }
});

watch(
  () => props.paused,
  (nextPaused) => {
    if (penguinController) {
      penguinController.setPaused(nextPaused);
    }
  }
);

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewportFlag);
  if (penguinController) {
    penguinController.destroy();
    penguinController = null;
  }
});

function onBubbleKeydown(e) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    emit('cycle-bubble');
  }
}
</script>

<template>
  <div id="top" class="hero-shell">
    <TopNav
      :t="t"
      :github-url="PROFILE.githubUrl"
      current-page="home"
      @toggle-lang="$emit('toggle-lang')"
      @navigate="(page, section) => $emit('navigate', page, section)"
    />

    <main id="main-content" class="hero-main">
      <div class="editorial-col">
        <h1 class="rookery-pixel-h1">
          <span>DURINGP</span>
          <span>BUILDER</span>
        </h1>

        <div class="breathing-spacer"></div>

        <p class="hero-value">{{ t.heroDesc }}</p>

        <div class="cta-row">
          <button
            type="button"
            class="btn-primary"
            @click="$emit('navigate', 'portfolio')"
          >
            {{ t.ctaPrimary }} &gt;
          </button>
          <button
            type="button"
            class="btn-secondary"
            :class="{ 'is-copied': emailCopied }"
            @click="$emit('copy-email')"
          >
            <span>{{ emailCopied ? t.ctaCopied : t.ctaSecondary }}</span>
            <span aria-hidden="true">{{ emailCopied ? '✓' : '>' }}</span>
          </button>
        </div>

        <div class="micro-metrics">
          <template v-for="(metric, idx) in PROFILE.microMetrics" :key="metric">
            <span v-if="idx > 0" class="sq-dot" aria-hidden="true"></span>
            <span>{{ metric }}</span>
          </template>
        </div>
      </div>

      <div class="mobile-bubble-slot">
        <div
          class="speech-bubble"
          :style="bubbleStyle"
          tabindex="0"
          role="button"
          :aria-label="t.bubbleAria"
          @click="$emit('cycle-bubble')"
          @keydown="onBubbleKeydown"
        >
          <div>
            <span class="bubble-copy">{{ bubbleText }}</span><span class="term-cursor" aria-hidden="true"></span>
          </div>
          <svg class="bubble-tail-svg" viewBox="0 0 14 11" shape-rendering="crispEdges" aria-hidden="true">
            <rect x="2" y="0" width="9" height="3" fill="#E5EBF2" />
            <rect x="2" y="3" width="7" height="2" fill="#E5EBF2" />
            <rect x="2" y="5" width="5" height="2" fill="#E5EBF2" />
            <rect x="2" y="7" width="3" height="2" fill="#E5EBF2" />
            <rect x="0.5" y="0" width="1.8" height="10.5" fill="#111726" />
            <rect x="2" y="9" width="2.2" height="1.8" fill="#111726" />
            <rect x="4" y="7.2" width="2.2" height="1.8" fill="#111726" />
            <rect x="6" y="5.4" width="2.2" height="1.8" fill="#111726" />
            <rect x="8" y="3.6" width="2.2" height="1.8" fill="#111726" />
            <rect x="10" y="1.8" width="2.2" height="1.8" fill="#111726" />
            <rect x="11.5" y="0" width="2" height="1.8" fill="#111726" />
          </svg>
        </div>
      </div>
    </main>

    <div class="scanline-stage" aria-hidden="true">
      <canvas ref="canvasRef" class="scanline-canvas"></canvas>
    </div>

    <button
      type="button"
      class="pause-ctl"
      :aria-label="t.pauseAria"
      :aria-pressed="String(paused)"
      @click="$emit('toggle-pause')"
    >
      <svg v-if="!paused" width="10" height="10" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="1.5" y="1" width="2.2" height="8" fill="currentColor" />
        <rect x="6.3" y="1" width="2.2" height="8" fill="currentColor" />
      </svg>
      <svg v-else width="10" height="10" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">
        <path d="M2 1.2L8.5 5L2 8.8V1.2Z" fill="currentColor" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
/* Page 1: Pure 100vh zero-scroll Rookery Penguin Homepage on desktop */
.hero-shell {
  position: relative;
  height: 100vh;
  min-height: 600px;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.scanline-stage {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.scanline-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.hero-main {
  position: relative;
  z-index: 5;
  flex: 1;
  display: grid;
  grid-template-columns: minmax(310px, 44%) 1fr;
  align-items: center;
  padding: 16px 24px 48px;
  pointer-events: none;
}

.editorial-col {
  max-width: 452px;
  pointer-events: auto;
}

.rookery-pixel-h1 {
  margin: 0;
  font-family: var(--pixel);
  font-weight: 400;
  font-size: clamp(46px, 5.9vw, 84px);
  line-height: 0.92;
  letter-spacing: -0.04em;
  color: var(--ink);
  display: flex;
  flex-direction: column;
  text-transform: uppercase;
}

.breathing-spacer {
  height: 112px;
}

.hero-value {
  margin: 0;
  font-size: 13px;
  line-height: 1.68;
  color: var(--body-ink);
  max-width: 448px;
  text-wrap: pretty;
}

.cta-row {
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 18px;
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.03em;
  border: 1.5px solid var(--ink);
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.btn-primary:hover {
  background: transparent;
  color: var(--ink);
}

.btn-primary:active {
  transform: translateY(1px);
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--muted-ink);
  letter-spacing: 0.02em;
  transition: color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.btn-secondary:hover,
.btn-secondary.is-copied {
  color: var(--ink);
}

.micro-metrics {
  margin-top: 26px;
  font-size: 11.5px;
  color: var(--muted-ink);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  letter-spacing: 0.02em;
}

.speech-bubble {
  position: absolute;
  z-index: 8;
  background: var(--bubble-bg);
  border: 1.5px solid var(--ink);
  border-radius: 0;
  padding: 12px 15px;
  width: min(252px, 76vw);
  font-size: 12px;
  line-height: 1.55;
  color: var(--ink);
  pointer-events: auto;
  cursor: pointer;
  user-select: none;
}

.bubble-copy {
  white-space: pre-line;
}

.bubble-tail-svg {
  position: absolute;
  left: 14px;
  bottom: -11px;
  width: 14px;
  height: 11px;
  display: block;
}

@keyframes blinkStep {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}

.term-cursor {
  display: inline-block;
  width: 7px;
  height: 13px;
  background: var(--ink);
  vertical-align: -2px;
  margin-left: 4px;
  animation: blinkStep 1s steps(1) infinite;
}

.pause-ctl {
  position: absolute;
  right: 20px;
  bottom: 18px;
  z-index: 12;
  width: 30px;
  height: 30px;
  border-radius: 3px;
  border: 1.5px solid var(--ink);
  background: var(--paper);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.pause-ctl:hover {
  background: var(--ink);
  color: var(--paper);
}

@media (max-width: 900px) {
  .hero-shell {
    height: auto;
    min-height: 100svh;
  }
  .hero-main {
    grid-template-columns: minmax(0, 1fr);
    padding: 12px 20px 20px;
    gap: 24px;
  }
  .breathing-spacer {
    height: 32px;
  }
  .mobile-bubble-slot {
    pointer-events: auto;
  }
  .speech-bubble {
    position: relative;
    left: auto !important;
    bottom: auto !important;
    width: min(268px, 100%);
  }
  .scanline-stage {
    position: relative;
    inset: auto;
    width: 100%;
    height: 340px;
    order: 2;
  }
}

@media (prefers-reduced-motion: reduce) {
  .term-cursor {
    animation: none;
  }
}
</style>
