<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import PixelDoodlePad from './PixelDoodlePad.vue';
import {
  PIXEL_STAMPS,
  SEED_NOTES,
  MAX_STAMPS_PER_BADGE,
  MAX_NOTE_LENGTH,
  createInitialVisitorState,
  loadAndRecordVisit,
  subscribeVisitorStore,
  recordPixelStamp,
  submitGuestbookNote,
  removeLocalNote
} from '../utils/visitorStore.js';
import {
  playStampSound,
  isSoundEnabled,
  setSoundEnabled
} from '../utils/stampAudio.js';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  attachedAvatar: { type: String, default: '' }
});

const emit = defineEmits(['notify', 'clear-avatar', 'jump-to-studio']);

const msgInputRef = ref(null);
const doodlePadRef = ref(null);

const visitorState = ref(createInitialVisitorState());
const storageMode = ref('local');
const soundOn = ref(isSoundEnabled());
const activeBurstId = ref('');

const composerMode = ref('write'); // 'write' | 'doodle'
const authorInput = ref('');
const messageInput = ref('');
const selectedStampId = ref('peep');
const formError = ref('');

let burstTimer = null;
let unsubscribe = null;

defineExpose({
  focusComposer() {
    composerMode.value = 'write';
    msgInputRef.value?.focus();
  }
});

const totalStamps = computed(() =>
  Object.values(visitorState.value.stamps || {}).reduce((acc, n) => acc + Number(n || 0), 0)
);

const allNotes = computed(() => [
  ...(visitorState.value.notes || []),
  ...SEED_NOTES
]);

function formatPad(n) {
  return String(Math.max(0, Number(n || 0))).padStart(4, '0');
}

function getStampMeta(stampId) {
  return PIXEL_STAMPS.find((s) => s.id === stampId) || PIXEL_STAMPS[0];
}

function toggleLocalSound() {
  soundOn.value = !soundOn.value;
  setSoundEnabled(soundOn.value);
  if (soundOn.value) playStampSound('switch');
}

async function onStampClick(stamp) {
  const res = await recordPixelStamp(visitorState.value, stamp.id);
  if (!res.ok) {
    emit('notify', props.t.visitorStampLimitToast);
    return;
  }
  visitorState.value = res.state;
  if (res.mode) storageMode.value = res.mode;
  playStampSound('stamp');

  activeBurstId.value = stamp.id;
  if (burstTimer) clearTimeout(burstTimer);
  burstTimer = setTimeout(() => {
    activeBurstId.value = '';
  }, 420);
}

async function onSubmitNote() {
  formError.value = '';
  const doodleData =
    composerMode.value === 'doodle' ? doodlePadRef.value?.exportDoodle() || '' : '';
  const res = await submitGuestbookNote(visitorState.value, {
    author: authorInput.value,
    message: messageInput.value,
    stampId: selectedStampId.value,
    avatar: props.attachedAvatar,
    doodle: doodleData
  });
  if (!res.ok) {
    formError.value =
      composerMode.value === 'doodle' ? props.t.doodleEmptyError : props.t.guestbookMinError;
    return;
  }
  visitorState.value = res.state;
  if (res.mode) storageMode.value = res.mode;
  playStampSound('chime');
  messageInput.value = '';
  doodlePadRef.value?.clear();
  if (props.attachedAvatar) {
    emit('clear-avatar');
  }
  emit('notify', props.t.guestbookPostedToast);
}

function onDeleteOwnNote(noteId) {
  visitorState.value = removeLocalNote(visitorState.value, noteId);
}

onMounted(async () => {
  unsubscribe = subscribeVisitorStore(({ state, mode }) => {
    visitorState.value = state;
    storageMode.value = mode;
  });
  const loaded = await loadAndRecordVisit();
  visitorState.value = loaded.state;
  storageMode.value = loaded.mode;
});

onBeforeUnmount(() => {
  if (unsubscribe) unsubscribe();
  if (burstTimer) clearTimeout(burstTimer);
});
</script>

<template>
  <section id="guestbook" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secVisitorKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secVisitorTitle }}</h2>
        </div>

        <div class="header-tools">
          <span class="mode-tag">
            ▪ {{ storageMode === 'cloud' ? t.visitorModeCloud : t.visitorModeLocal }}
          </span>
          <button
            type="button"
            class="sound-toggle"
            :aria-pressed="String(soundOn)"
            @click="toggleLocalSound"
          >
            {{ soundOn ? t.visitorSoundOn : t.visitorSoundOff }}
          </button>
        </div>
      </div>

      <!-- 3-Column Visitor & Stamp Telemetry Bar -->
      <div class="metrics-strip">
        <div class="metric-cell">
          <div class="metric-label">{{ t.visitorVisitsLabel }}</div>
          <div class="metric-pixel-val">{{ formatPad(visitorState.visits) }}</div>
        </div>
        <div class="metric-cell">
          <div class="metric-label">{{ t.visitorStampsLabel }}</div>
          <div class="metric-pixel-val">{{ formatPad(totalStamps) }}</div>
        </div>
        <div class="metric-cell">
          <div class="metric-label">{{ t.visitorNotesLabel }}</div>
          <div class="metric-pixel-val">{{ formatPad(allNotes.length) }}</div>
        </div>
      </div>

      <!-- 6 Tactile 8-Bit Pixel Stamp Badges -->
      <div class="sub-label">{{ t.visitorStampPrompt }}</div>
      <div class="stamps-grid">
        <button
          v-for="stamp in PIXEL_STAMPS"
          :key="stamp.id"
          type="button"
          class="stamp-card"
          :class="{
            'is-bursting': activeBurstId === stamp.id,
            'is-maxed': (visitorState.myStamps?.[stamp.id] || 0) >= MAX_STAMPS_PER_BADGE
          }"
          @click="onStampClick(stamp)"
        >
          <div class="stamp-top">
            <span class="stamp-icon" aria-hidden="true">
              <svg v-if="stamp.icon === 'penguin'" width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges">
                <rect x="4" y="2" width="8" height="12" fill="currentColor" />
                <rect x="5" y="4" width="2" height="2" fill="var(--paper)" />
                <rect x="9" y="4" width="2" height="2" fill="var(--paper)" />
                <rect x="6" y="7" width="4" height="5" fill="var(--paper)" />
              </svg>
              <svg v-else-if="stamp.icon === 'chip'" width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges">
                <rect x="4" y="4" width="8" height="8" fill="currentColor" />
                <rect x="6" y="6" width="4" height="4" fill="var(--paper)" />
                <rect x="6" y="1" width="1.5" height="3" fill="currentColor" />
                <rect x="8.5" y="1" width="1.5" height="3" fill="currentColor" />
                <rect x="6" y="12" width="1.5" height="3" fill="currentColor" />
                <rect x="8.5" y="12" width="1.5" height="3" fill="currentColor" />
                <rect x="1" y="6" width="3" height="1.5" fill="currentColor" />
                <rect x="12" y="6" width="3" height="1.5" fill="currentColor" />
              </svg>
              <svg v-else-if="stamp.icon === 'lines'" width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges">
                <rect x="1" y="2" width="14" height="1.5" fill="currentColor" />
                <rect x="3" y="5" width="12" height="2" fill="currentColor" />
                <rect x="1" y="8.5" width="14" height="2.5" fill="currentColor" />
                <rect x="4" y="12.5" width="11" height="1.5" fill="currentColor" />
              </svg>
              <svg v-else-if="stamp.icon === 'trophy'" width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges">
                <rect x="4" y="2" width="8" height="6" fill="currentColor" />
                <rect x="2" y="3" width="2" height="3" fill="currentColor" />
                <rect x="12" y="3" width="2" height="3" fill="currentColor" />
                <rect x="7" y="8" width="2" height="4" fill="currentColor" />
                <rect x="4" y="12" width="8" height="2" fill="currentColor" />
              </svg>
              <svg v-else-if="stamp.icon === 'cup'" width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges">
                <rect x="3" y="5" width="8" height="8" fill="currentColor" />
                <rect x="11" y="6" width="3" height="4" fill="currentColor" />
                <rect x="11" y="7" width="1.5" height="2" fill="var(--paper)" />
                <rect x="5" y="2" width="1.5" height="2" fill="currentColor" />
                <rect x="8" y="2" width="1.5" height="2" fill="currentColor" />
              </svg>
              <svg v-else width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges">
                <rect x="7" y="1" width="2" height="14" fill="currentColor" />
                <rect x="1" y="7" width="14" height="2" fill="currentColor" />
                <rect x="4" y="4" width="8" height="8" fill="currentColor" />
              </svg>
            </span>

            <span class="stamp-count-pill">
              +{{ visitorState.stamps?.[stamp.id] || 0 }}
            </span>
          </div>

          <div class="stamp-name">{{ lang === 'zh' ? stamp.zh : stamp.en }}</div>

          <div class="stamp-pips" aria-hidden="true">
            <span
              v-for="idx in MAX_STAMPS_PER_BADGE"
              :key="idx"
              class="pip-sq"
              :class="{ 'is-filled': idx <= (visitorState.myStamps?.[stamp.id] || 0) }"
            ></span>
          </div>

          <span v-if="activeBurstId === stamp.id" class="burst-tag">+1 STAMPED</span>
        </button>
      </div>

      <!-- Write + Monochrome Doodle Pixel Guestbook Wall -->
      <div class="guestbook-wrap">
        <form class="guestbook-form" @submit.prevent="onSubmitNote">
          <div class="form-head">
            <span>{{ t.guestbookHeading }}</span>
            <div class="form-head-right">
              <div class="gb-mode-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  class="gb-mode-btn"
                  :class="{ 'is-active': composerMode === 'write' }"
                  :aria-selected="String(composerMode === 'write')"
                  @click="composerMode = 'write'"
                >
                  {{ t.quickNoteModeWrite }}
                </button>
                <button
                  type="button"
                  role="tab"
                  class="gb-mode-btn"
                  :class="{ 'is-active': composerMode === 'doodle' }"
                  :aria-selected="String(composerMode === 'doodle')"
                  @click="composerMode = 'doodle'"
                >
                  {{ t.quickNoteModeDoodle }}
                </button>
              </div>
              <span class="char-counter">{{ messageInput.length }} / {{ MAX_NOTE_LENGTH }}</span>
            </div>
          </div>

          <div class="form-row">
            <input
              v-model="authorInput"
              type="text"
              maxlength="24"
              class="gb-input gb-author"
              :placeholder="t.guestbookAuthorPlaceholder"
              :aria-label="t.guestbookAuthorPlaceholder"
            />
            <div class="stamp-picker" role="radiogroup" aria-label="Select pixel stamp">
              <button
                v-for="s in PIXEL_STAMPS"
                :key="s.id"
                type="button"
                class="pick-btn"
                :class="{ 'is-active': selectedStampId === s.id }"
                @click="selectedStampId = s.id"
              >
                {{ lang === 'zh' ? s.zh : s.en }}
              </button>
            </div>
          </div>

          <div v-if="attachedAvatar" class="attached-avatar-bar">
            <img
              :src="attachedAvatar"
              alt="Scanline avatar preview"
              class="attached-thumb"
              width="44"
              height="44"
            />
            <span class="attached-label">{{ t.guestbookAvatarAttached }}</span>
            <button
              type="button"
              class="clear-avatar-btn"
              @click="$emit('clear-avatar')"
            >
              [{{ t.guestbookAvatarClear }}]
            </button>
          </div>

          <button
            v-else
            type="button"
            class="avatar-prompt-btn"
            @click="$emit('jump-to-studio')"
          >
            {{ t.guestbookAvatarPickPrompt }}
          </button>

          <div v-if="composerMode === 'doodle'" class="gb-doodle-box">
            <PixelDoodlePad ref="doodlePadRef" :t="t" :height="168" />
          </div>

          <div class="form-submit-row">
            <input
              ref="msgInputRef"
              v-model="messageInput"
              type="text"
              :maxlength="MAX_NOTE_LENGTH"
              class="gb-input gb-msg"
              :placeholder="composerMode === 'doodle' ? t.doodleCaptionPlaceholder : t.guestbookMsgPlaceholder"
              :aria-label="t.guestbookMsgPlaceholder"
            />
            <button type="submit" class="gb-submit-btn">
              {{ t.guestbookSubmitBtn }} &gt;
            </button>
          </div>

          <div v-if="formError" class="gb-error" role="alert">{{ formError }}</div>
        </form>

        <ul class="notes-ledger">
          <li v-for="entry in allNotes" :key="entry.id" class="gb-entry">
            <div class="gb-entry-layout">
              <img
                v-if="entry.avatar"
                :src="entry.avatar"
                :alt="entry.author"
                class="gb-entry-avatar"
                width="48"
                height="48"
              />
              <div class="gb-entry-content">
                <div class="gb-entry-top">
                  <div class="gb-entry-meta">
                    <span class="gb-author-name">{{ entry.author }}</span>
                    <span class="gb-stamp-tag">
                      [{{ lang === 'zh' ? getStampMeta(entry.stampId).zh : getStampMeta(entry.stampId).en }}]
                    </span>
                    <span v-if="entry.avatar" class="gb-avatar-badge">
                      ▪ {{ t.guestbookAvatarTag }}
                    </span>
                    <span v-if="entry.doodle" class="gb-avatar-badge">
                      ▪ {{ t.doodleBadgeTag }}
                    </span>
                  </div>
                  <div class="gb-entry-right">
                    <span class="gb-date">{{ entry.createdAt }}</span>
                    <button
                      v-if="entry.isLocalOwn"
                      type="button"
                      class="gb-del-btn"
                      @click="onDeleteOwnNote(entry.id)"
                    >
                      [{{ t.guestbookDeleteBtn }}]
                    </button>
                  </div>
                </div>

                <p
                  v-if="entry.isSeed || entry.message"
                  class="gb-entry-msg"
                >
                  {{ entry.isSeed ? (lang === 'zh' ? entry.messageZh : entry.messageEn) : entry.message }}
                </p>

                <div v-if="entry.doodle" class="gb-entry-doodle-wrap">
                  <img
                    :src="entry.doodle"
                    :alt="`${entry.author} doodle`"
                    class="gb-entry-doodle"
                  />
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section-block {
  border-top: 1.5px solid var(--ink);
  padding: 72px 32px;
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
  margin-bottom: 24px;
}

.header-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.mode-tag {
  font-size: 11px;
  color: var(--muted-ink);
  padding: 4px 9px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
}

.sound-toggle {
  padding: 4px 10px;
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

.sound-toggle:hover {
  background: var(--ink);
  color: var(--paper);
}

.metrics-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
  margin-bottom: 28px;
}

.metric-cell {
  padding: 18px 22px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--bubble-bg);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}

.metric-label {
  font-size: 11px;
  color: var(--muted-ink);
  letter-spacing: 0.05em;
}

.metric-pixel-val {
  font-family: var(--pixel);
  font-size: 26px;
  line-height: 1;
  color: var(--ink);
}

.sub-label {
  font-size: 11.5px;
  color: var(--muted-ink);
  margin-bottom: 12px;
}

.stamps-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
  margin-bottom: 32px;
}

.stamp-card {
  position: relative;
  padding: 16px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--paper);
  color: var(--ink);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
}

.stamp-card:hover {
  background: var(--bubble-bg);
}

.stamp-card:active,
.stamp-card.is-bursting {
  transform: scale(0.97);
  background: var(--ink);
  color: var(--paper);
}

.stamp-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stamp-icon {
  display: inline-flex;
  align-items: center;
}

.stamp-count-pill {
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.stamp-name {
  font-size: 12px;
  font-weight: 600;
}

.stamp-pips {
  display: flex;
  gap: 4px;
}

.pip-sq {
  width: 6px;
  height: 6px;
  border: 1px solid currentColor;
  background: transparent;
}

.pip-sq.is-filled {
  background: currentColor;
}

.burst-tag {
  position: absolute;
  right: 8px;
  top: 6px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--paper);
}

.guestbook-wrap {
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
}

.guestbook-form {
  padding: 20px 24px;
  background: var(--bubble-bg);
  border-bottom: 1.5px solid var(--ink);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink);
}

.form-head-right {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.gb-mode-tabs {
  display: inline-flex;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  overflow: hidden;
}

.gb-mode-btn {
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 600;
  background: var(--paper);
  color: var(--ink);
  border-right: 1px solid var(--ink);
  transition: background 0.16s ease, color 0.16s ease;
}

.gb-mode-btn:last-child {
  border-right: none;
}

.gb-mode-btn.is-active {
  background: var(--ink);
  color: var(--paper);
}

.char-counter {
  font-weight: 400;
  color: var(--muted-ink);
  font-size: 11px;
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.gb-input {
  font-family: var(--mono);
  font-size: 12.5px;
  padding: 9px 12px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
}

.gb-author {
  width: 190px;
}

.stamp-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pick-btn {
  padding: 6px 9px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11px;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.pick-btn.is-active,
.pick-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.gb-doodle-box {
  max-width: 460px;
}

.form-submit-row {
  display: flex;
  gap: 10px;
}

.gb-msg {
  flex: 1;
  min-width: 0;
}

.gb-submit-btn {
  padding: 9px 18px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.gb-submit-btn:hover {
  background: transparent;
  color: var(--ink);
}

.gb-error {
  font-size: 11.5px;
  color: var(--ink);
  font-weight: 600;
}

.attached-avatar-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
}

.attached-thumb {
  display: block;
  width: 44px;
  height: 44px;
  border: 1.5px solid var(--ink);
  object-fit: cover;
  image-rendering: pixelated;
  flex-shrink: 0;
}

.attached-label {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink);
  flex: 1;
  min-width: 180px;
}

.clear-avatar-btn {
  font-size: 11px;
  color: var(--muted-ink);
}

.clear-avatar-btn:hover {
  color: var(--ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.avatar-prompt-btn {
  align-self: flex-start;
  font-size: 11px;
  color: var(--muted-ink);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.avatar-prompt-btn:hover {
  color: var(--ink);
}

.notes-ledger {
  list-style: none;
  margin: 0;
  padding: 0;
}

.gb-entry {
  padding: 16px 24px;
  border-bottom: 1px solid var(--rule);
}

.gb-entry:last-child {
  border-bottom: none;
}

.gb-entry-layout {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.gb-entry-avatar {
  display: block;
  width: 48px;
  height: 48px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  object-fit: cover;
  image-rendering: pixelated;
  flex-shrink: 0;
  background: var(--paper);
}

.gb-entry-content {
  flex: 1;
  min-width: 0;
}

.gb-avatar-badge {
  font-size: 10px;
  color: var(--ink);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.gb-entry-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 11.5px;
}

.gb-entry-meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.gb-author-name {
  font-weight: 600;
  color: var(--ink);
}

.gb-stamp-tag {
  font-size: 10.5px;
  color: var(--muted-ink);
}

.gb-entry-right {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: var(--muted-ink);
}

.gb-del-btn {
  font-size: 11px;
  color: var(--ink);
}

.gb-del-btn:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.gb-entry-msg {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--body-ink);
  word-break: break-word;
}

.gb-entry-doodle-wrap {
  margin-top: 10px;
}

.gb-entry-doodle {
  display: block;
  width: min(260px, 100%);
  height: auto;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
}

@media (max-width: 1024px) {
  .stamps-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
  .metrics-strip {
    grid-template-columns: minmax(0, 1fr);
  }
  .guestbook-form,
  .gb-entry {
    padding: 16px 18px;
  }
}

@media (max-width: 560px) {
  .stamps-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .gb-author {
    width: 100%;
  }
  .form-submit-row {
    flex-direction: column;
  }
}
</style>
