<script setup>
import { ref, computed } from 'vue';
import MediaFrame from './MediaFrame.vue';
import { HONOR_LEVELS } from '../data/siteData.js';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  honors: { type: Array, required: true }
});

defineEmits(['select-honor', 'open-project']);

const activeLevel = ref('all');

const filteredHonors = computed(() => {
  if (activeLevel.value === 'all') return props.honors;
  return props.honors.filter((h) => h.level === activeLevel.value);
});

function countFor(levelId) {
  if (levelId === 'all') return props.honors.length;
  return props.honors.filter((h) => h.level === levelId).length;
}
</script>

<template>
  <section id="honors" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secHonorsKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secHonorsTitle }}</h2>
        </div>
        <div class="sec-hint">{{ t.honorsHint }}</div>
      </div>

      <div class="filter-bar" role="tablist" aria-label="Honor tiers">
        <button
          v-for="lv in HONOR_LEVELS"
          :key="lv.id"
          type="button"
          role="tab"
          class="filter-tab"
          :class="{ 'is-active': activeLevel === lv.id }"
          :aria-selected="String(activeLevel === lv.id)"
          @click="activeLevel = lv.id"
        >
          <span>{{ lang === 'zh' ? lv.zh : lv.en }}</span>
          <span class="filter-count">[0{{ countFor(lv.id) }}]</span>
        </button>
      </div>

      <div class="honors-grid">
        <article
          v-for="honor in filteredHonors"
          :key="honor.id"
          class="honor-cell"
          tabindex="0"
          role="button"
          :aria-label="lang === 'zh' ? honor.titleZh : honor.titleEn"
          @click="$emit('select-honor', honor)"
          @keydown.enter.prevent="$emit('select-honor', honor)"
          @keydown.space.prevent="$emit('select-honor', honor)"
        >
          <div class="honor-thumb">
            <MediaFrame
              :slot-key="honor.imageSlot"
              :hint-path="honor.imageHint"
              :alt="lang === 'zh' ? honor.titleZh : honor.titleEn"
              :empty-title="honor.code"
              :drop-prefix="t.mediaDropPrefix"
              aspect-ratio="4 / 3"
              :compact="true"
            />
          </div>

          <div class="honor-body">
            <div class="honor-top-row">
              <div class="honor-meta-left">
                <span class="honor-code">{{ honor.code }}</span>
                <span class="honor-level-badge">
                  {{ lang === 'zh' ? honor.levelZh : honor.levelEn }}
                </span>
              </div>
              <span class="honor-date">{{ honor.date }}</span>
            </div>

            <h3 class="honor-title">
              {{ lang === 'zh' ? honor.titleZh : honor.titleEn }}
            </h3>
            <div class="honor-event">
              {{ lang === 'zh' ? honor.eventZh : honor.eventEn }}
            </div>

            <div class="honor-foot">
              <span class="honor-role">
                ▪ {{ lang === 'zh' ? honor.roleZh : honor.roleEn }}
              </span>
              <div class="honor-actions">
                <button
                  type="button"
                  class="honor-action-btn"
                  @click.stop="$emit('select-honor', honor)"
                >
                  {{ t.honorViewCert }}
                </button>
                <button
                  v-if="honor.linkedProjectId"
                  type="button"
                  class="honor-proj-btn"
                  @click.stop="$emit('open-project', honor.linkedProjectId)"
                >
                  {{ t.honorViewProj }}
                </button>
              </div>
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

.sec-hint {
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

.honors-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.honor-cell {
  padding: 22px 24px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--paper);
  display: grid;
  grid-template-columns: 116px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
  cursor: pointer;
  transition: background 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.honor-cell:hover {
  background: var(--bubble-bg);
}

.honor-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.honor-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.honor-meta-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.honor-code {
  color: var(--muted-ink);
  font-weight: 600;
}

.honor-level-badge {
  padding: 1px 6px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink);
}

.honor-date {
  color: var(--muted-ink);
}

.honor-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.45;
}

.honor-event {
  font-size: 12px;
  color: var(--body-ink);
  line-height: 1.5;
}

.honor-foot {
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid var(--rule);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
}

.honor-role {
  color: var(--muted-ink);
}

.honor-actions {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.honor-action-btn {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink);
}

.honor-proj-btn {
  font-size: 11px;
  color: var(--muted-ink);
}

.honor-action-btn:hover,
.honor-proj-btn:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

@media (max-width: 960px) {
  .honors-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
}

@media (max-width: 520px) {
  .honor-cell {
    grid-template-columns: minmax(0, 1fr);
    padding: 18px;
  }
  .honor-thumb {
    max-width: 160px;
  }
}
</style>
