<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue';
import MediaFrame from './MediaFrame.vue';

const props = defineProps({
  project: { type: Object, default: null },
  lang: { type: String, required: true },
  t: { type: Object, required: true }
});

const emit = defineEmits(['close', 'ping-terminal']);

const drawerRef = ref(null);
const closeBtnRef = ref(null);
let previousFocusedEl = null;

function onKeydown(e) {
  if (!props.project) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
    return;
  }
  if (e.key === 'Tab' && drawerRef.value) {
    const focusables = drawerRef.value.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

watch(
  () => props.project,
  async (nextProject) => {
    if (typeof document === 'undefined') return;
    if (nextProject) {
      previousFocusedEl = document.activeElement;
      document.body.classList.add('drawer-locked');
      window.addEventListener('keydown', onKeydown);
      await nextTick();
      closeBtnRef.value?.focus();
    } else {
      document.body.classList.remove('drawer-locked');
      window.removeEventListener('keydown', onKeydown);
      if (previousFocusedEl && typeof previousFocusedEl.focus === 'function') {
        previousFocusedEl.focus();
      }
      previousFocusedEl = null;
    }
  }
);

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.classList.remove('drawer-locked');
    window.removeEventListener('keydown', onKeydown);
  }
});
</script>

<template>
  <Transition name="drawer-motion">
    <div
      v-if="project"
      class="drawer-overlay"
      role="presentation"
      @click.self="$emit('close')"
    >
      <aside
        ref="drawerRef"
        class="drawer-panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`drawer-title-${project.id}`"
      >
        <header class="drawer-head">
          <div class="drawer-meta">
            <span class="drawer-code">{{ project.code }}</span>
            <span class="drawer-status">
              {{ lang === 'zh' ? project.statusZh : project.statusEn }}
            </span>
          </div>
          <button
            ref="closeBtnRef"
            type="button"
            class="drawer-close-btn"
            @click="$emit('close')"
          >
            {{ t.drawerClose }}
          </button>
        </header>

        <div class="drawer-body">
          <h3 :id="`drawer-title-${project.id}`" class="drawer-title">
            {{ lang === 'zh' ? project.zh : project.en }}
          </h3>
          <p class="drawer-summary">
            {{ lang === 'zh' ? project.descZh : project.descEn }}
          </p>

          <section v-if="project.imageSlot" class="drawer-section">
            <div class="drawer-sec-label">{{ t.drawerVisualHeading }}</div>
            <MediaFrame
              :slot-key="project.imageSlot"
              :hint-path="project.imageHint"
              :alt="lang === 'zh' ? project.zh : project.en"
              :empty-title="lang === 'zh' ? project.zh : project.en"
              :drop-prefix="t.mediaDropPrefix"
              aspect-ratio="16 / 9"
              :full-color="true"
            />
          </section>

          <section class="drawer-section">
            <div class="drawer-sec-label">{{ t.drawerMetricsHeading }}</div>
            <div class="telemetry-grid">
              <div
                v-for="m in project.metricsList"
                :key="m.labelEn"
                class="telemetry-cell"
              >
                <div class="telemetry-val">{{ m.value }}</div>
                <div class="telemetry-lbl">
                  {{ lang === 'zh' ? m.labelZh : m.labelEn }}
                </div>
              </div>
            </div>
          </section>

          <section class="drawer-section">
            <div class="drawer-sec-label">{{ t.drawerArchHeading }}</div>
            <ul class="arch-list">
              <li
                v-for="(note, idx) in lang === 'zh' ? project.architectureZh : project.architectureEn"
                :key="idx"
              >
                <span class="arch-bullet" aria-hidden="true">▪</span>
                <span>{{ note }}</span>
              </li>
            </ul>
          </section>

          <section v-if="project.challengeZh" class="drawer-section">
            <div class="drawer-sec-label">{{ t.drawerChallengeHeading }}</div>
            <div class="challenge-box">
              {{ lang === 'zh' ? project.challengeZh : project.challengeEn }}
            </div>
          </section>

          <section class="drawer-section">
            <div class="drawer-sec-label">{{ t.drawerStackHeading }}</div>
            <div class="tag-chips">
              <span v-for="tag in project.tags" :key="tag" class="tag-chip">
                {{ tag }}
              </span>
            </div>
          </section>

          <section class="drawer-section">
            <div class="drawer-sec-label">{{ t.drawerLinksHeading }}</div>
            <div class="drawer-links">
              <a
                v-for="link in project.links"
                :key="link.url"
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-drawer-primary"
              >
                {{ lang === 'zh' ? link.labelZh : link.labelEn }} ↗
              </a>
              <button
                type="button"
                class="btn-drawer-outline"
                @click="$emit('ping-terminal', project)"
              >
                {{ t.drawerPingBubble }}
              </button>
            </div>
          </section>
        </div>
      </aside>
    </div>
  </Transition>
</template>

<style scoped>
.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 125;
  background: var(--backdrop);
  display: flex;
  justify-content: flex-end;
}

.drawer-panel {
  width: min(580px, 100vw);
  height: 100%;
  background: var(--paper);
  border-left: 1.5px solid var(--ink);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 24px;
  background: var(--bubble-bg);
  border-bottom: 1.5px solid var(--ink);
}

.drawer-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 11px;
}

.drawer-code {
  font-weight: 600;
  color: var(--ink);
}

.drawer-status {
  padding: 2px 7px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  color: var(--ink);
}

.drawer-close-btn {
  padding: 6px 12px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-close-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 28px 24px 40px;
}

.drawer-title {
  margin: 0 0 12px;
  font-size: 20px;
  line-height: 1.35;
  font-weight: 600;
  color: var(--ink);
}

.drawer-summary {
  margin: 0 0 20px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--body-ink);
}

.drawer-section {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--rule);
}

.drawer-sec-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--muted-ink);
  margin-bottom: 12px;
}

.telemetry-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.telemetry-cell {
  padding: 12px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--bubble-bg);
}

.telemetry-val {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 4px;
}

.telemetry-lbl {
  font-size: 11px;
  color: var(--muted-ink);
  line-height: 1.4;
}

.arch-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}

.arch-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--body-ink);
}

.arch-bullet {
  color: var(--ink);
  flex-shrink: 0;
}

.challenge-box {
  padding: 14px 16px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--ink);
}

.tag-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-chip {
  padding: 4px 10px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  font-size: 11px;
  color: var(--ink);
}

.drawer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.btn-drawer-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 12px;
  font-weight: 500;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.btn-drawer-primary:hover {
  background: transparent;
  color: var(--ink);
}

.btn-drawer-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 12px;
  font-weight: 500;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.btn-drawer-outline:hover {
  background: var(--bubble-bg);
}

.drawer-motion-enter-active,
.drawer-motion-leave-active {
  transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-motion-enter-active .drawer-panel,
.drawer-motion-leave-active .drawer-panel {
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-motion-enter-from,
.drawer-motion-leave-to {
  opacity: 0;
}

.drawer-motion-enter-from .drawer-panel,
.drawer-motion-leave-to .drawer-panel {
  transform: translateX(100%);
}

@media (max-width: 600px) {
  .drawer-panel {
    border-left: none;
  }
  .drawer-head {
    padding: 16px 18px;
  }
  .drawer-body {
    padding: 22px 18px 36px;
  }
  .telemetry-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .drawer-motion-enter-active,
  .drawer-motion-leave-active,
  .drawer-motion-enter-active .drawer-panel,
  .drawer-motion-leave-active .drawer-panel {
    transition: opacity 0.15s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .drawer-motion-enter-from .drawer-panel,
  .drawer-motion-leave-to .drawer-panel {
    transform: none;
  }
}
</style>
