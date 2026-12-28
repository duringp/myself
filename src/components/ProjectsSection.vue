<script setup>
import { computed } from 'vue';
import { PROJECT_CATEGORIES } from '../data/siteData.js';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  projects: { type: Array, required: true },
  activeCategory: { type: String, required: true }
});

const emit = defineEmits(['update:activeCategory', 'select-project']);

const filteredProjects = computed(() => {
  if (props.activeCategory === 'all') return props.projects;
  return props.projects.filter((p) => p.category === props.activeCategory);
});

function countForCategory(catId) {
  if (catId === 'all') return props.projects.length;
  return props.projects.filter((p) => p.category === catId).length;
}

function onCardKeydown(e, project) {
  if (e.key === 'Enter' || e.key === ' ') {
    if (e.target.closest('a, button')) return;
    e.preventDefault();
    emit('select-project', project);
  }
}
</script>

<template>
  <section id="projects" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secProjKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secProjTitle }}</h2>
        </div>
        <div class="ledger-hint">{{ t.ledgerHint }}</div>
      </div>

      <div class="filter-bar" role="tablist" aria-label="Project categories">
        <button
          v-for="cat in PROJECT_CATEGORIES"
          :key="cat.id"
          type="button"
          role="tab"
          class="filter-tab"
          :class="{ 'is-active': activeCategory === cat.id }"
          :aria-selected="String(activeCategory === cat.id)"
          @click="$emit('update:activeCategory', cat.id)"
        >
          <span>{{ lang === 'zh' ? cat.zh : cat.en }}</span>
          <span class="filter-count">[0{{ countForCategory(cat.id) }}]</span>
        </button>
      </div>

      <div class="projects-ledger">
        <article
          v-for="project in filteredProjects"
          :key="project.id"
          class="ledger-cell"
          tabindex="0"
          role="button"
          :aria-label="lang === 'zh' ? project.zh : project.en"
          @click="$emit('select-project', project)"
          @keydown="onCardKeydown($event, project)"
        >
          <div>
            <div class="cell-top-row">
              <div class="cell-code-wrap">
                <span>{{ project.code }}</span>
                <span class="cell-status">
                  ▪ {{ lang === 'zh' ? project.statusZh : project.statusEn }}
                </span>
              </div>
              <span class="cell-metric-tag">{{ project.metric }}</span>
            </div>

            <h3 class="cell-title">{{ lang === 'zh' ? project.zh : project.en }}</h3>
            <p class="cell-desc">{{ lang === 'zh' ? project.descZh : project.descEn }}</p>
          </div>

          <div class="cell-tags">
            <span class="cell-stack">{{ project.stack }}</span>
            <div class="cell-actions">
              <button
                type="button"
                class="cell-action-btn"
                @click.stop="$emit('select-project', project)"
              >
                {{ t.cardSpecBtn }}
              </button>
              <a
                :href="project.url"
                target="_blank"
                rel="noopener noreferrer"
                class="cell-ext-link"
                @click.stop
              >
                {{ t.cardOpenLink }}
              </a>
            </div>
          </div>
        </article>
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

.ledger-hint {
  font-size: 11.5px;
  color: var(--muted-ink);
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.filter-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.03em;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.filter-tab:hover,
.filter-tab.is-active {
  background: var(--ink);
  color: var(--paper);
}

.filter-count {
  opacity: 0.78;
  font-size: 11px;
}

.projects-ledger {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.ledger-cell {
  padding: 28px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
  background: var(--paper);
  cursor: pointer;
  transition: background 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.ledger-cell:hover {
  background: var(--bubble-bg);
}

.cell-top-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--muted-ink);
}

.cell-code-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.cell-metric-tag {
  padding: 2px 7px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
}

.cell-title {
  font-size: 16px;
  font-weight: 600;
  margin: 10px 0 8px;
  color: var(--ink);
  line-height: 1.4;
}

.cell-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--body-ink);
}

.cell-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid var(--rule);
  font-size: 11px;
  color: var(--muted-ink);
}

.cell-actions {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.cell-action-btn {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink);
}

.cell-action-btn:hover,
.cell-ext-link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.cell-ext-link {
  color: var(--muted-ink);
  font-weight: 500;
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
  .projects-ledger {
    grid-template-columns: minmax(0, 1fr);
  }
  .ledger-cell {
    padding: 22px 18px;
  }
}
</style>
