<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue';

const props = defineProps({
  note: { type: Object, default: null },
  lang: { type: String, required: true },
  t: { type: Object, required: true }
});

const emit = defineEmits(['close']);
const closeBtnRef = ref(null);
let prevActiveEl = null;

function onKeydown(e) {
  if (props.note && e.key === 'Escape') {
    e.preventDefault();
    emit('close');
  }
}

watch(
  () => props.note,
  async (nextNote) => {
    if (typeof document === 'undefined') return;
    if (nextNote) {
      prevActiveEl = document.activeElement;
      document.body.classList.add('drawer-locked');
      window.addEventListener('keydown', onKeydown);
      await nextTick();
      closeBtnRef.value?.focus();
    } else {
      document.body.classList.remove('drawer-locked');
      window.removeEventListener('keydown', onKeydown);
      if (prevActiveEl && typeof prevActiveEl.focus === 'function') {
        prevActiveEl.focus();
      }
      prevActiveEl = null;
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
  <Transition name="note-motion">
    <div
      v-if="note"
      class="note-overlay"
      role="presentation"
      @click.self="$emit('close')"
    >
      <aside
        class="note-panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`note-title-${note.id}`"
      >
        <header class="note-head">
          <div class="note-meta">
            <span class="note-code">{{ note.code }}</span>
            <span class="note-tag">{{ lang === 'zh' ? note.tagZh : note.tagEn }}</span>
          </div>
          <button
            ref="closeBtnRef"
            type="button"
            class="note-close"
            @click="$emit('close')"
          >
            {{ t.drawerClose }}
          </button>
        </header>

        <div class="note-body">
          <div class="note-date">{{ note.date }}</div>
          <h3 :id="`note-title-${note.id}`" class="note-title">
            {{ lang === 'zh' ? note.titleZh : note.titleEn }}
          </h3>
          <p class="note-summary">
            {{ lang === 'zh' ? note.summaryZh : note.summaryEn }}
          </p>

          <div class="note-sec-label">{{ t.noteDrawerHeading }}</div>
          <ul class="note-list">
            <li
              v-for="(point, idx) in lang === 'zh' ? note.highlightsZh : note.highlightsEn"
              :key="idx"
            >
              <span aria-hidden="true">▪</span>
              <span>{{ point }}</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </Transition>
</template>

<style scoped>
.note-overlay {
  position: fixed;
  inset: 0;
  z-index: 128;
  background: var(--backdrop);
  display: flex;
  justify-content: flex-end;
}

.note-panel {
  width: min(540px, 100vw);
  height: 100%;
  background: var(--paper);
  border-left: 1.5px solid var(--ink);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.note-head {
  padding: 18px 24px;
  background: var(--bubble-bg);
  border-bottom: 1.5px solid var(--ink);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.note-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.note-code {
  font-weight: 600;
  color: var(--ink);
}

.note-tag {
  padding: 2px 6px;
  border: 1px solid var(--ink);
  border-radius: 2px;
}

.note-close {
  padding: 6px 12px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11px;
  font-weight: 600;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.note-close:hover {
  background: var(--ink);
  color: var(--paper);
}

.note-body {
  flex: 1;
  overflow-y: auto;
  padding: 28px 24px 40px;
}

.note-date {
  font-size: 11px;
  color: var(--muted-ink);
  margin-bottom: 8px;
}

.note-title {
  margin: 0 0 12px;
  font-size: 19px;
  line-height: 1.4;
  font-weight: 600;
  color: var(--ink);
}

.note-summary {
  margin: 0 0 24px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--body-ink);
}

.note-sec-label {
  padding-top: 20px;
  border-top: 1px solid var(--rule);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--muted-ink);
  margin-bottom: 14px;
}

.note-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 14px;
}

.note-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px 16px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--ink);
}

.note-motion-enter-active,
.note-motion-leave-active {
  transition: opacity 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

.note-motion-enter-active .note-panel,
.note-motion-leave-active .note-panel {
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.note-motion-enter-from,
.note-motion-leave-to {
  opacity: 0;
}

.note-motion-enter-from .note-panel,
.note-motion-leave-to .note-panel {
  transform: translateX(100%);
}
</style>
