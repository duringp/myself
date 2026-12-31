<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import PixelDoodlePad from './PixelDoodlePad.vue';
import {
  PIXEL_STAMPS,
  MAX_NOTE_LENGTH,
  submitGuestbookNote
} from '../utils/visitorStore.js';
import { playStampSound } from '../utils/stampAudio.js';

const props = defineProps({
  open: { type: Boolean, required: true },
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  visitorState: { type: Object, required: true }
});

const emit = defineEmits(['close', 'notify', 'open-guestbook']);

const mode = ref('write'); // 'write' | 'doodle'
const authorInput = ref('');
const messageInput = ref('');
const selectedStampId = ref('peep');
const errorText = ref('');
const doodlePadRef = ref(null);
const hasDoodleInk = ref(false);

function onKeydown(e) {
  if (props.open && e.key === 'Escape') {
    emit('close');
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      errorText.value = '';
    }
  }
);

async function onSubmit() {
  errorText.value = '';
  const doodleData = mode.value === 'doodle' ? doodlePadRef.value?.exportDoodle() || '' : '';
  const res = await submitGuestbookNote(props.visitorState, {
    author: authorInput.value,
    message: messageInput.value,
    stampId: selectedStampId.value,
    doodle: doodleData
  });
  if (!res.ok) {
    errorText.value = props.t.doodleEmptyError;
    return;
  }
  playStampSound('chime');
  messageInput.value = '';
  doodlePadRef.value?.clear();
  emit('notify', props.t.guestbookPostedToast);
  emit('close');
}

function goSeeWall() {
  emit('close');
  emit('open-guestbook');
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <Transition name="pop-fade">
    <div
      v-if="open"
      class="quicknote-backdrop"
      @click.self="$emit('close')"
    >
      <div
        class="quicknote-card"
        role="dialog"
        aria-modal="true"
        :aria-label="t.quickNoteTitle"
      >
        <div class="qn-header">
          <div>
            <div class="qn-title">{{ t.quickNoteTitle }}</div>
            <button type="button" class="qn-wall-link" @click="goSeeWall">
              {{ t.quickNoteSeeWall }}
            </button>
          </div>
          <button
            type="button"
            class="qn-close"
            :aria-label="t.drawerClose"
            @click="$emit('close')"
          >
            ×
          </button>
        </div>

        <form class="qn-body" @submit.prevent="onSubmit">
          <div class="qn-top-controls">
            <input
              v-model="authorInput"
              type="text"
              maxlength="24"
              class="qn-input qn-author"
              :placeholder="t.guestbookAuthorPlaceholder"
              :aria-label="t.guestbookAuthorPlaceholder"
            />
            <div class="qn-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="qn-mode-btn"
                :class="{ 'is-active': mode === 'write' }"
                :aria-selected="String(mode === 'write')"
                @click="mode = 'write'"
              >
                {{ t.quickNoteModeWrite }}
              </button>
              <button
                type="button"
                role="tab"
                class="qn-mode-btn"
                :class="{ 'is-active': mode === 'doodle' }"
                :aria-selected="String(mode === 'doodle')"
                @click="mode = 'doodle'"
              >
                {{ t.quickNoteModeDoodle }}
              </button>
            </div>
          </div>

          <div class="qn-stamp-row">
            <button
              v-for="s in PIXEL_STAMPS"
              :key="s.id"
              type="button"
              class="qn-stamp-chip"
              :class="{ 'is-active': selectedStampId === s.id }"
              @click="selectedStampId = s.id"
            >
              {{ lang === 'zh' ? s.zh : s.en }}
            </button>
          </div>

          <div v-if="mode === 'write'" class="qn-write-area">
            <textarea
              v-model="messageInput"
              rows="3"
              :maxlength="MAX_NOTE_LENGTH"
              class="qn-textarea"
              :placeholder="t.guestbookMsgPlaceholder"
              :aria-label="t.guestbookMsgPlaceholder"
            ></textarea>
            <div class="qn-counter">{{ messageInput.length }} / {{ MAX_NOTE_LENGTH }}</div>
          </div>

          <div v-else class="qn-doodle-area">
            <PixelDoodlePad
              ref="doodlePadRef"
              :t="t"
              :height="148"
              @change="hasDoodleInk = $event"
            />
            <input
              v-model="messageInput"
              type="text"
              :maxlength="MAX_NOTE_LENGTH"
              class="qn-input"
              :placeholder="t.doodleCaptionPlaceholder"
              :aria-label="t.doodleCaptionPlaceholder"
            />
          </div>

          <div v-if="errorText" class="qn-error" role="alert">{{ errorText }}</div>

          <div class="qn-footer">
            <span class="qn-meta">
              VISITOR #{{ String(Math.max(1, visitorState.visits || 1)).padStart(4, '0') }}
            </span>
            <button type="submit" class="qn-submit">
              {{ t.guestbookSubmitBtn }} &gt;
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.quicknote-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(17, 23, 38, 0.24);
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  padding: 68px 28px 24px;
}

.quicknote-card {
  width: min(410px, 100%);
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  overflow: hidden;
}

.qn-header {
  padding: 14px 16px;
  background: var(--bubble-bg);
  border-bottom: 1.5px solid var(--ink);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.qn-title {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 0.02em;
}

.qn-wall-link {
  margin-top: 4px;
  font-size: 11px;
  color: var(--muted-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.qn-wall-link:hover {
  color: var(--ink);
}

.qn-close {
  width: 26px;
  height: 26px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 16px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.qn-close:hover {
  background: var(--ink);
  color: var(--paper);
}

.qn-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.qn-top-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.qn-input,
.qn-textarea {
  font-family: var(--mono);
  font-size: 12px;
  padding: 8px 10px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  width: 100%;
}

.qn-author {
  flex: 1;
  min-width: 140px;
}

.qn-mode-tabs {
  display: inline-flex;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  overflow: hidden;
}

.qn-mode-btn {
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 600;
  background: var(--paper);
  color: var(--ink);
  border-right: 1px solid var(--ink);
  transition: background 0.16s ease, color 0.16s ease;
}

.qn-mode-btn:last-child {
  border-right: none;
}

.qn-mode-btn.is-active {
  background: var(--ink);
  color: var(--paper);
}

.qn-stamp-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.qn-stamp-chip {
  padding: 4px 8px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 10.5px;
}

.qn-stamp-chip.is-active,
.qn-stamp-chip:hover {
  background: var(--ink);
  color: var(--paper);
}

.qn-write-area,
.qn-doodle-area {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qn-textarea {
  resize: vertical;
  min-height: 82px;
  line-height: 1.55;
}

.qn-counter {
  text-align: right;
  font-size: 10.5px;
  color: var(--muted-ink);
}

.qn-error {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink);
}

.qn-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid var(--rule);
}

.qn-meta {
  font-size: 10.5px;
  color: var(--muted-ink);
  letter-spacing: 0.04em;
}

.qn-submit {
  padding: 8px 16px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 11.5px;
  font-weight: 600;
  transition: background 0.18s ease, color 0.18s ease;
}

.qn-submit:hover {
  background: transparent;
  color: var(--ink);
}

.pop-fade-enter-active,
.pop-fade-leave-active {
  transition: opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}

.pop-fade-enter-from,
.pop-fade-leave-to {
  opacity: 0;
}

@media (max-width: 600px) {
  .quicknote-backdrop {
    padding: 64px 16px 16px;
    justify-content: center;
  }
}
</style>
