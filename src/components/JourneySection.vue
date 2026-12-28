<script setup>
import { ref, computed } from 'vue';
import MediaFrame from './MediaFrame.vue';
import { JOURNEY_CATEGORIES } from '../data/siteData.js';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  items: { type: Array, required: true }
});

defineEmits(['open-project', 'open-honor']);

const activeCategory = ref('all');
// Expand top 2 entries by default so visitors immediately see the storytelling & photo slots
const expandedIds = ref(new Set([props.items[0]?.id, props.items[1]?.id].filter(Boolean)));

const filteredItems = computed(() => {
  if (activeCategory.value === 'all') return props.items;
  return props.items.filter((item) => item.category === activeCategory.value);
});

function countFor(catId) {
  if (catId === 'all') return props.items.length;
  return props.items.filter((i) => i.category === catId).length;
}

function toggleExpand(id) {
  const next = new Set(expandedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expandedIds.value = next;
}
</script>

<template>
  <section id="journey" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secJourneyKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secJourneyTitle }}</h2>
        </div>
        <div class="sec-hint">{{ t.journeyHint }}</div>
      </div>

      <div class="filter-bar" role="tablist" aria-label="Journey categories">
        <button
          v-for="cat in JOURNEY_CATEGORIES"
          :key="cat.id"
          type="button"
          role="tab"
          class="filter-tab"
          :class="{ 'is-active': activeCategory === cat.id }"
          :aria-selected="String(activeCategory === cat.id)"
          @click="activeCategory = cat.id"
        >
          <span>{{ lang === 'zh' ? cat.zh : cat.en }}</span>
          <span class="filter-count">[0{{ countFor(cat.id) }}]</span>
        </button>
      </div>

      <ol class="timeline-list">
        <li
          v-for="item in filteredItems"
          :key="item.id"
          class="timeline-row"
          :class="{ 'is-open': expandedIds.has(item.id) }"
        >
          <div class="timeline-period">
            <span class="period-text">{{ item.period }}</span>
            <span class="period-badge">
              {{ lang === 'zh' ? item.badgeZh : item.badgeEn }}
            </span>
          </div>

          <div class="timeline-rail" aria-hidden="true">
            <span
              class="rail-node"
              :class="{ 'is-filled': item.category === 'competition' || expandedIds.has(item.id) }"
            ></span>
          </div>

          <article class="timeline-card">
            <div class="card-head" @click="toggleExpand(item.id)">
              <div class="card-head-text">
                <h3 class="card-title">{{ lang === 'zh' ? item.titleZh : item.titleEn }}</h3>
                <p class="card-summary">{{ lang === 'zh' ? item.summaryZh : item.summaryEn }}</p>
              </div>
              <button
                type="button"
                class="expand-btn"
                :aria-expanded="String(expandedIds.has(item.id))"
                @click.stop="toggleExpand(item.id)"
              >
                {{ expandedIds.has(item.id) ? t.journeyCollapse : t.journeyExpand }}
              </button>
            </div>

            <div v-if="expandedIds.has(item.id)" class="card-details">
              <div class="details-split">
                <div class="details-notes">
                  <div class="note-block">
                    <div class="note-label">{{ t.journeyChallengeLabel }}</div>
                    <p class="note-copy">
                      {{ lang === 'zh' ? item.challengeZh : item.challengeEn }}
                    </p>
                  </div>
                  <div class="note-block">
                    <div class="note-label">{{ t.journeyTakeawayLabel }}</div>
                    <p class="note-copy">
                      {{ lang === 'zh' ? item.takeawayZh : item.takeawayEn }}
                    </p>
                  </div>

                  <div
                    v-if="item.linkedProjectId || item.linkedHonorId"
                    class="details-links"
                  >
                    <button
                      v-if="item.linkedProjectId"
                      type="button"
                      class="link-pill-sq"
                      @click="$emit('open-project', item.linkedProjectId)"
                    >
                      {{ t.journeyLinkProject }}
                    </button>
                    <button
                      v-if="item.linkedHonorId"
                      type="button"
                      class="link-pill-sq"
                      @click="$emit('open-honor', item.linkedHonorId)"
                    >
                      {{ t.journeyLinkHonor }}
                    </button>
                  </div>
                </div>

                <div class="details-photo">
                  <MediaFrame
                    :slot-key="item.photoSlot"
                    :hint-path="item.photoHint"
                    :alt="lang === 'zh' ? item.photoCaptionZh : item.photoCaptionEn"
                    :empty-title="lang === 'zh' ? item.photoCaptionZh : item.photoCaptionEn"
                    :drop-prefix="t.mediaDropPrefix"
                    :color-tip="t.mediaColorTip"
                    aspect-ratio="16 / 10"
                  />
                </div>
              </div>
            </div>
          </article>
        </li>
      </ol>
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
  margin-bottom: 32px;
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

.timeline-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.timeline-row {
  display: grid;
  grid-template-columns: 186px 28px minmax(0, 1fr);
  gap: 0 18px;
  padding-bottom: 24px;
}

.timeline-row:last-child {
  padding-bottom: 0;
}

.timeline-period {
  padding-top: 18px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
  gap: 6px;
}

.period-text {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 0.03em;
}

.period-badge {
  font-size: 10.5px;
  color: var(--muted-ink);
  padding: 2px 7px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
}

.timeline-rail {
  position: relative;
  display: flex;
  justify-content: center;
}

.timeline-rail::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1.5px;
  background: var(--ink);
}

.timeline-row:first-child .timeline-rail::before {
  top: 22px;
}

.timeline-row:last-child .timeline-rail::before {
  bottom: calc(100% - 26px);
}

.rail-node {
  position: relative;
  z-index: 2;
  margin-top: 20px;
  width: 10px;
  height: 10px;
  border: 1.5px solid var(--ink);
  background: var(--paper);
  transition: background 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.rail-node.is-filled {
  background: var(--ink);
}

.timeline-card {
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  transition: background 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.timeline-row.is-open .timeline-card {
  background: var(--bubble-bg);
}

.card-head {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  cursor: pointer;
}

.card-title {
  margin: 0 0 8px;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.4;
}

.card-summary {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--body-ink);
}

.expand-btn {
  flex-shrink: 0;
  padding: 5px 10px;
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

.expand-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.card-details {
  padding: 0 24px 24px;
  border-top: 1px solid var(--rule);
}

.details-split {
  padding-top: 20px;
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(240px, 0.9fr);
  gap: 24px;
  align-items: start;
}

.details-notes {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.note-label {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--muted-ink);
  margin-bottom: 4px;
}

.note-copy {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--body-ink);
}

.details-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 4px;
}

.link-pill-sq {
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

.link-pill-sq:hover {
  background: var(--ink);
  color: var(--paper);
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
  .timeline-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding-bottom: 20px;
  }
  .timeline-rail {
    display: none;
  }
  .timeline-period {
    padding-top: 0;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    text-align: left;
  }
  .card-head {
    flex-direction: column;
    padding: 18px;
  }
  .card-details {
    padding: 0 18px 18px;
  }
  .details-split {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
}
</style>
