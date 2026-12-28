<script setup>
import { computed } from 'vue';
import { resolveMediaSlot } from '../utils/mediaRegistry.js';

const props = defineProps({
  slotKey: { type: String, required: true },
  hintPath: { type: String, required: true },
  alt: { type: String, default: '' },
  emptyTitle: { type: String, default: 'IMAGE SLOT' },
  dropPrefix: { type: String, default: 'DROP PHOTO AT' },
  colorTip: { type: String, default: '' },
  aspectRatio: { type: String, default: '16 / 10' },
  objectFit: { type: String, default: 'cover' },
  fullColor: { type: Boolean, default: false },
  fallbackFirstInFolder: { type: Boolean, default: false },
  compact: { type: Boolean, default: false }
});

const resolvedUrl = computed(() =>
  resolveMediaSlot(props.slotKey, {
    fallbackFirstInFolder: props.fallbackFirstInFolder
  })
);
</script>

<template>
  <div
    class="media-frame"
    :class="{
      'is-loaded': Boolean(resolvedUrl),
      'is-full-color': fullColor,
      'is-compact': compact
    }"
    :style="{ aspectRatio }"
  >
    <template v-if="resolvedUrl">
      <img
        :src="resolvedUrl"
        :alt="alt"
        class="media-img"
        :style="{ objectFit }"
        loading="lazy"
      />
      <span v-if="!fullColor && colorTip" class="media-hover-badge">
        {{ colorTip }}
      </span>
    </template>

    <div v-else class="media-placeholder" aria-hidden="false">
      <svg class="placeholder-grid" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="0" x2="200" y2="120" stroke="rgba(17,23,38,0.12)" stroke-width="0.7" />
        <line x1="200" y1="0" x2="0" y2="120" stroke="rgba(17,23,38,0.12)" stroke-width="0.7" />
        <rect x="10" y="10" width="180" height="100" fill="none" stroke="rgba(17,23,38,0.16)" stroke-dasharray="3 3" stroke-width="0.7" />
      </svg>
      <div class="placeholder-inner">
        <span class="placeholder-badge">[ SLOT READY ]</span>
        <strong class="placeholder-title">{{ emptyTitle }}</strong>
        <span v-if="!compact" class="placeholder-prefix">{{ dropPrefix }}</span>
        <code v-if="!compact" class="placeholder-path">{{ hintPath }}</code>
      </div>
    </div>
  </div>
</template>

<style scoped>
.media-frame {
  position: relative;
  width: 100%;
  overflow: hidden;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
}

.media-img {
  width: 100%;
  height: 100%;
  display: block;
  filter: grayscale(100%) contrast(1.06);
  transition: filter 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.media-frame.is-full-color .media-img,
.media-frame:hover .media-img {
  filter: none;
}

.media-hover-badge {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 2px 7px;
  background: var(--paper);
  border: 1px solid var(--ink);
  font-size: 10px;
  color: var(--ink);
  letter-spacing: 0.04em;
  opacity: 0.9;
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.media-frame:hover .media-hover-badge {
  opacity: 0;
}

.media-placeholder {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.placeholder-grid {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.placeholder-inner {
  position: relative;
  z-index: 2;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  max-width: 92%;
}

.placeholder-badge {
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--muted-ink);
  padding: 1px 6px;
  border: 1px solid var(--ink);
  background: var(--paper);
}

.placeholder-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
}

.placeholder-prefix {
  font-size: 10px;
  color: var(--muted-ink);
}

.placeholder-path {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--ink);
  background: var(--paper);
  padding: 3px 8px;
  border: 1px solid var(--rule);
  overflow-wrap: anywhere;
}

.media-frame.is-compact .placeholder-inner {
  gap: 4px;
}

.media-frame.is-compact .placeholder-title {
  font-size: 10.5px;
}
</style>
