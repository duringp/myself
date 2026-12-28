<script setup>
import { FIELD_NOTES, SKILL_INFRA } from '../data/siteData.js';

defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true }
});

defineEmits(['select-note']);
</script>

<template>
  <section id="notes" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secNotesKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secNotesTitle }}</h2>
        </div>
        <div class="sec-hint">{{ t.notesHint }}</div>
      </div>

      <div class="notes-grid">
        <article
          v-for="note in FIELD_NOTES"
          :key="note.id"
          class="note-cell"
          tabindex="0"
          role="button"
          :aria-label="lang === 'zh' ? note.titleZh : note.titleEn"
          @click="$emit('select-note', note)"
          @keydown.enter.prevent="$emit('select-note', note)"
          @keydown.space.prevent="$emit('select-note', note)"
        >
          <div>
            <div class="note-top">
              <span>{{ note.code }}</span>
              <span class="note-tag">{{ lang === 'zh' ? note.tagZh : note.tagEn }}</span>
            </div>
            <h3 class="note-title">{{ lang === 'zh' ? note.titleZh : note.titleEn }}</h3>
            <p class="note-summary">{{ lang === 'zh' ? note.summaryZh : note.summaryEn }}</p>
          </div>
          <div class="note-foot">
            <span>{{ note.date }}</span>
            <button
              type="button"
              class="note-read-btn"
              @click.stop="$emit('select-note', note)"
            >
              {{ t.noteReadBtn }}
            </button>
          </div>
        </article>
      </div>

      <div class="infra-strip">
        <div class="infra-left">
          <div class="infra-title">{{ lang === 'zh' ? SKILL_INFRA.titleZh : SKILL_INFRA.titleEn }}</div>
          <p class="infra-desc">{{ lang === 'zh' ? SKILL_INFRA.summaryZh : SKILL_INFRA.summaryEn }}</p>
        </div>
        <div class="infra-repos">
          <a
            v-for="repo in SKILL_INFRA.publicRepos"
            :key="repo.url"
            :href="repo.url"
            target="_blank"
            rel="noopener noreferrer"
            class="repo-chip"
          >
            {{ repo.label }} ↗
          </a>
        </div>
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
  margin-bottom: 28px;
}

.sec-hint {
  font-size: 11.5px;
  color: var(--muted-ink);
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.note-cell {
  padding: 24px 26px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--paper);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  cursor: pointer;
  transition: background 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.note-cell:hover {
  background: var(--bubble-bg);
}

.note-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--muted-ink);
}

.note-tag {
  padding: 1px 6px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  color: var(--ink);
  font-weight: 600;
}

.note-title {
  margin: 10px 0 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.45;
}

.note-summary {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--body-ink);
}

.note-foot {
  padding-top: 12px;
  border-top: 1px solid var(--rule);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: var(--muted-ink);
}

.note-read-btn {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink);
}

.note-read-btn:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.infra-strip {
  margin-top: 28px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  padding: 20px 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.infra-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 6px;
}

.infra-desc {
  margin: 0;
  font-size: 12px;
  color: var(--body-ink);
  max-width: 680px;
}

.infra-repos {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.repo-chip {
  padding: 6px 12px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11.5px;
  font-weight: 500;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.repo-chip:hover {
  background: var(--ink);
  color: var(--paper);
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
  .notes-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .note-cell {
    padding: 20px 18px;
  }
  .infra-strip {
    padding: 18px;
  }
}
</style>
