<script setup>
defineProps({
  t: { type: Object, required: true },
  pageId: { type: String, required: true },
  soundEnabled: { type: Boolean, default: true }
});

defineEmits(['copy-email', 'toggle-quick-note', 'navigate', 'toggle-sound']);
</script>

<template>
  <aside class="floating-dock" aria-label="Quick status and actions">
    <div class="dock-status">
      <span class="dock-led" aria-hidden="true"></span>
      <span class="dock-text">{{ t.dockStatusText }}</span>
    </div>

    <span class="dock-sep" aria-hidden="true"></span>

    <div class="dock-actions">
      <button
        type="button"
        class="dock-btn"
        :data-tip="t.dockTipEmail"
        :aria-label="t.dockTipEmail"
        @click="$emit('copy-email')"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
          <rect x="1" y="3" width="14" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
          <path d="M2 4L8 9L14 4" fill="none" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </button>

      <button
        type="button"
        class="dock-btn"
        :data-tip="t.dockTipNote"
        :aria-label="t.dockTipNote"
        @click="$emit('toggle-quick-note')"
      >
        <span aria-hidden="true">✎</span>
      </button>

      <button
        v-if="pageId !== 'playground'"
        type="button"
        class="dock-btn"
        :data-tip="t.dockTipPlayground"
        :aria-label="t.dockTipPlayground"
        @click="$emit('navigate', 'playground')"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
          <rect x="1" y="2" width="14" height="2" fill="currentColor" />
          <rect x="3" y="6" width="10" height="2" fill="currentColor" />
          <rect x="1" y="10" width="14" height="2" fill="currentColor" />
          <rect x="4" y="13.5" width="8" height="1.5" fill="currentColor" />
        </svg>
      </button>

      <button
        type="button"
        class="dock-btn"
        :class="{ 'is-muted': !soundEnabled }"
        :data-tip="soundEnabled ? t.dockTipSoundOn : t.dockTipSoundOff"
        :aria-label="soundEnabled ? t.dockTipSoundOn : t.dockTipSoundOff"
        :aria-pressed="String(soundEnabled)"
        @click="$emit('toggle-sound')"
      >
        <span aria-hidden="true">{{ soundEnabled ? '♪' : '×' }}</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.floating-dock {
  position: fixed;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 6px 10px 6px 14px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  color: var(--ink);
  max-width: calc(100vw - 24px);
}

.dock-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

@keyframes dockLedBlink {
  0%, 55% { opacity: 1; }
  56%, 100% { opacity: 0.25; }
}

.dock-led {
  width: 7px;
  height: 7px;
  background: var(--ink);
  display: inline-block;
  flex-shrink: 0;
  animation: dockLedBlink 1.8s steps(1) infinite;
}

.dock-sep {
  width: 1px;
  height: 16px;
  background: var(--ink);
  opacity: 0.35;
}

.dock-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dock-btn {
  position: relative;
  width: 28px;
  height: 28px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.18s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.18s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.14s ease;
}

.dock-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.dock-btn:active {
  transform: scale(0.94);
}

.dock-btn.is-muted {
  opacity: 0.58;
}

.dock-btn::after {
  content: attr(data-tip);
  position: absolute;
  left: 50%;
  bottom: calc(100% + 9px);
  transform: translateX(-50%) translateY(4px);
  padding: 4px 8px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 10.5px;
  font-weight: 500;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.dock-btn:hover::after,
.dock-btn:focus-visible::after {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

@media (max-width: 640px) {
  .dock-text {
    display: none;
  }
  .dock-sep {
    display: none;
  }
  .floating-dock {
    padding: 6px 10px;
    gap: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dock-led {
    animation: none;
  }
}
</style>
