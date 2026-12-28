<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue';
import MediaFrame from './MediaFrame.vue';

const props = defineProps({
  honor: { type: Object, default: null },
  allHonors: { type: Array, required: true },
  lang: { type: String, required: true },
  t: { type: Object, required: true }
});

const emit = defineEmits(['close', 'navigate', 'open-project']);

const closeBtnRef = ref(null);
let prevActiveEl = null;

const currentIndex = computed(() => {
  if (!props.honor) return -1;
  return props.allHonors.findIndex((h) => h.id === props.honor.id);
});

function step(delta) {
  if (!props.allHonors.length || currentIndex.value < 0) return;
  const nextIdx = (currentIndex.value + delta + props.allHonors.length) % props.allHonors.length;
  emit('navigate', props.allHonors[nextIdx]);
}

function onKeydown(e) {
  if (!props.honor) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    step(-1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    step(1);
  }
}

watch(
  () => props.honor,
  async (nextHonor) => {
    if (typeof document === 'undefined') return;
    if (nextHonor) {
      if (!prevActiveEl) prevActiveEl = document.activeElement;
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
  <Transition name="lb-fade">
    <div
      v-if="honor"
      class="lb-overlay"
      role="presentation"
      @click.self="$emit('close')"
    >
      <div
        class="lb-dialog"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`cert-title-${honor.id}`"
      >
        <header class="lb-head">
          <div class="lb-meta">
            <span class="lb-code">{{ honor.code }} // {{ currentIndex + 1 }}/{{ allHonors.length }}</span>
            <span class="lb-level">{{ lang === 'zh' ? honor.levelZh : honor.levelEn }}</span>
          </div>
          <div class="lb-controls">
            <button type="button" class="lb-nav-btn" @click="step(-1)">
              {{ t.lightboxPrev }}
            </button>
            <button type="button" class="lb-nav-btn" @click="step(1)">
              {{ t.lightboxNext }}
            </button>
            <button
              ref="closeBtnRef"
              type="button"
              class="lb-close-btn"
              @click="$emit('close')"
            >
              {{ t.lightboxClose }}
            </button>
          </div>
        </header>

        <div class="lb-content">
          <div class="lb-image-col">
            <MediaFrame
              :slot-key="honor.imageSlot"
              :hint-path="honor.imageHint"
              :alt="lang === 'zh' ? honor.titleZh : honor.titleEn"
              :empty-title="t.lightboxHintTitle"
              :drop-prefix="t.mediaDropPrefix"
              aspect-ratio="4 / 3"
              object-fit="contain"
              :full-color="true"
            />
          </div>

          <div class="lb-info-col">
            <h3 :id="`cert-title-${honor.id}`" class="lb-title">
              {{ lang === 'zh' ? honor.titleZh : honor.titleEn }}
            </h3>
            <p class="lb-summary">
              {{ lang === 'zh' ? honor.summaryZh : honor.summaryEn }}
            </p>

            <dl class="lb-facts">
              <div>
                <dt>{{ t.lightboxEventLabel }}</dt>
                <dd>{{ lang === 'zh' ? honor.eventZh : honor.eventEn }}</dd>
              </div>
              <div>
                <dt>{{ t.lightboxDateLabel }}</dt>
                <dd>{{ honor.date }}</dd>
              </div>
              <div>
                <dt>{{ t.lightboxRoleLabel }}</dt>
                <dd>{{ lang === 'zh' ? honor.roleZh : honor.roleEn }}</dd>
              </div>
            </dl>

            <button
              v-if="honor.linkedProjectId"
              type="button"
              class="lb-proj-cta"
              @click="$emit('open-project', honor.linkedProjectId)"
            >
              {{ t.journeyLinkProject }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.lb-overlay {
  position: fixed;
  inset: 0;
  z-index: 130;
  background: var(--backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.lb-dialog {
  width: min(920px, 100%);
  max-height: 90vh;
  background: var(--paper);
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.lb-head {
  padding: 14px 20px;
  background: var(--bubble-bg);
  border-bottom: 1.5px solid var(--ink);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.lb-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
}

.lb-code {
  font-weight: 600;
  color: var(--ink);
}

.lb-level {
  padding: 2px 7px;
  border: 1px solid var(--ink);
  border-radius: 2px;
}

.lb-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.lb-nav-btn,
.lb-close-btn {
  padding: 5px 10px;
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

.lb-nav-btn:hover,
.lb-close-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.lb-content {
  padding: 24px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.9fr);
  gap: 24px;
  align-items: start;
}

.lb-title {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.4;
}

.lb-summary {
  margin: 0 0 18px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--body-ink);
}

.lb-facts {
  margin: 0 0 20px;
  border-top: 1px solid var(--rule);
  display: grid;
  gap: 12px;
  padding-top: 14px;
}

.lb-facts dt {
  font-size: 10.5px;
  color: var(--muted-ink);
  letter-spacing: 0.05em;
  margin-bottom: 3px;
}

.lb-facts dd {
  margin: 0;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink);
}

.lb-proj-cta {
  padding: 9px 14px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 11.5px;
  font-weight: 500;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.lb-proj-cta:hover {
  background: transparent;
  color: var(--ink);
}

.lb-fade-enter-active,
.lb-fade-leave-active {
  transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.lb-fade-enter-from,
.lb-fade-leave-to {
  opacity: 0;
}

@media (max-width: 780px) {
  .lb-overlay {
    padding: 12px;
  }
  .lb-content {
    grid-template-columns: minmax(0, 1fr);
    padding: 18px;
  }
}
</style>
