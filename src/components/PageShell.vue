<script setup>
import { computed } from 'vue';
import TopNav from './TopNav.vue';
import SiteFooter from './SiteFooter.vue';
import FloatingDock from './FloatingDock.vue';
import { PROFILE } from '../data/siteData.js';
import { getAdjacentPages } from '../utils/router.js';

const props = defineProps({
  pageId: { type: String, required: true },
  t: { type: Object, required: true },
  kicker: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  stats: { type: Array, default: () => [] },
  quickJumps: { type: Array, default: () => [] },
  visitorCount: { type: Number, default: 1 },
  quickNoteOpen: { type: Boolean, default: false },
  soundEnabled: { type: Boolean, default: true }
});

const emit = defineEmits([
  'toggle-lang',
  'navigate',
  'copy-email',
  'toggle-quick-note',
  'toggle-sound',
  'notify'
]);

const adjacent = computed(() => getAdjacentPages(props.pageId));

function pageTitleFor(id) {
  const map = {
    home: props.t.pageNameHome,
    about: props.t.pageNameAbout,
    projects: props.t.pageNameProjects,
    honors: props.t.pageNameHonors,
    playground: props.t.pageNamePlayground
  };
  return map[id] || props.t.pageNameHome;
}

function jumpToAnchor(targetId) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(targetId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}
</script>

<template>
  <div class="channel-page">
    <TopNav
      :t="t"
      :github-url="PROFILE.githubUrl"
      :current-page="pageId"
      :sticky="true"
      :visitor-count="visitorCount"
      :quick-note-open="quickNoteOpen"
      @toggle-lang="$emit('toggle-lang')"
      @navigate="(page, section) => $emit('navigate', page, section)"
      @toggle-quick-note="$emit('toggle-quick-note')"
    />

    <header class="channel-banner">
      <div class="banner-inner">
        <div class="banner-left">
          <div class="sec-kicker">{{ kicker }}</div>
          <h1 class="channel-pixel-title">{{ title }}</h1>
          <p class="channel-desc">{{ description }}</p>
        </div>

        <div class="banner-right">
          <div v-if="stats.length" class="banner-stats">
            <div v-for="st in stats" :key="st.label" class="stat-box">
              <span class="stat-label">{{ st.label }}</span>
              <span class="stat-val">{{ st.value }}</span>
            </div>
          </div>

          <div v-if="quickJumps.length" class="jump-strip">
            <button
              v-for="item in quickJumps"
              :key="item.targetId"
              type="button"
              class="jump-btn"
              @click="jumpToAnchor(item.targetId)"
            >
              {{ item.label }} ↓
            </button>
          </div>
        </div>
      </div>
    </header>

    <main id="main-content" class="channel-main">
      <slot />
    </main>

    <!-- Bottom Next/Prev Channel Strip -->
    <nav class="next-channel-bar" aria-label="Channel pagination">
      <div class="next-channel-inner">
        <button
          v-if="adjacent.prev"
          type="button"
          class="channel-nav-card is-prev"
          @click="$emit('navigate', adjacent.prev)"
        >
          <span class="nav-dir">{{ t.pagePrevLabel }}</span>
          <span class="nav-target">{{ pageTitleFor(adjacent.prev) }}</span>
        </button>

        <button
          v-if="adjacent.next"
          type="button"
          class="channel-nav-card is-next"
          @click="$emit('navigate', adjacent.next)"
        >
          <span class="nav-dir">{{ t.pageNextLabel }}</span>
          <span class="nav-target">{{ pageTitleFor(adjacent.next) }}</span>
        </button>
      </div>
    </nav>

    <SiteFooter
      :t="t"
      @copy-email="$emit('copy-email')"
      @go-home="$emit('navigate', 'home')"
      @notify="(msg) => $emit('notify', msg)"
    />

    <FloatingDock
      :t="t"
      :page-id="pageId"
      :sound-enabled="soundEnabled"
      @copy-email="$emit('copy-email')"
      @toggle-quick-note="$emit('toggle-quick-note')"
      @navigate="(page, section) => $emit('navigate', page, section)"
      @toggle-sound="$emit('toggle-sound')"
    />
  </div>
</template>

<style scoped>
.channel-page {
  min-height: 100vh;
  background: var(--paper);
}

.channel-banner {
  background: var(--bubble-bg);
  border-bottom: 1.5px solid var(--ink);
  padding: 40px 32px 34px;
}

.banner-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
}

.banner-left {
  max-width: 680px;
}

.channel-pixel-title {
  margin: 0;
  font-family: var(--pixel);
  font-weight: 400;
  font-size: clamp(28px, 3.6vw, 44px);
  line-height: 1.04;
  letter-spacing: -0.02em;
  color: var(--ink);
  text-transform: uppercase;
}

.channel-desc {
  margin: 12px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--body-ink);
}

.banner-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.banner-stats {
  display: flex;
  flex-wrap: wrap;
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.stat-box {
  padding: 8px 14px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--paper);
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 96px;
}

.stat-label {
  font-size: 10px;
  color: var(--muted-ink);
  letter-spacing: 0.05em;
}

.stat-val {
  font-family: var(--pixel);
  font-size: 18px;
  line-height: 1.1;
  color: var(--ink);
}

.jump-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.jump-btn {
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

.jump-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.channel-main :deep(.first-section) {
  border-top: none;
  padding-top: 52px;
}

.channel-main :deep(section[id]) {
  scroll-margin-top: 64px;
}

.next-channel-bar {
  border-top: 1.5px solid var(--ink);
  padding: 28px 32px;
  background: var(--paper);
}

.next-channel-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.channel-nav-card {
  padding: 18px 22px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  color: var(--ink);
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.channel-nav-card.is-prev {
  align-items: flex-start;
  text-align: left;
}

.channel-nav-card.is-next {
  align-items: flex-end;
  text-align: right;
}

.channel-nav-card:hover {
  background: var(--ink);
  color: var(--paper);
}

.nav-dir {
  font-size: 10.5px;
  letter-spacing: 0.08em;
  opacity: 0.78;
}

.nav-target {
  font-size: 15px;
  font-weight: 600;
}

@media (max-width: 900px) {
  .channel-banner {
    padding: 28px 20px 24px;
  }
  .banner-right {
    align-items: flex-start;
  }
  .next-channel-bar {
    padding: 24px 20px;
  }
}

@media (max-width: 560px) {
  .next-channel-inner {
    grid-template-columns: minmax(0, 1fr);
  }
  .channel-nav-card.is-next {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
