<script setup>
import TopNav from './TopNav.vue';
import AboutSection from './AboutSection.vue';
import JourneySection from './JourneySection.vue';
import ProjectsSection from './ProjectsSection.vue';
import HonorsSection from './HonorsSection.vue';
import NotesSection from './NotesSection.vue';
import SiteFooter from './SiteFooter.vue';
import { PROFILE } from '../data/siteData.js';

defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  activeSection: { type: String, default: 'about' },
  activeProjectCategory: { type: String, required: true },
  journeyItems: { type: Array, required: true },
  projects: { type: Array, required: true },
  honors: { type: Array, required: true }
});

defineEmits([
  'toggle-lang',
  'navigate',
  'copy-email',
  'update:activeProjectCategory',
  'select-project',
  'open-project-id',
  'select-honor',
  'open-honor-id',
  'select-note'
]);
</script>

<template>
  <div id="portfolio-top" class="portfolio-page">
    <TopNav
      :t="t"
      :github-url="PROFILE.githubUrl"
      current-page="portfolio"
      :active-section="activeSection"
      :sticky="true"
      @toggle-lang="$emit('toggle-lang')"
      @navigate="(page, section) => $emit('navigate', page, section)"
    />

    <main id="main-content" class="portfolio-main">
      <AboutSection
        class="first-section"
        :lang="lang"
        :t="t"
        @copy-email="$emit('copy-email')"
      />

      <JourneySection
        :lang="lang"
        :t="t"
        :items="journeyItems"
        @open-project="(id) => $emit('open-project-id', id)"
        @open-honor="(id) => $emit('open-honor-id', id)"
      />

      <ProjectsSection
        :lang="lang"
        :t="t"
        :projects="projects"
        :active-category="activeProjectCategory"
        @update:active-category="(cat) => $emit('update:activeProjectCategory', cat)"
        @select-project="(p) => $emit('select-project', p)"
      />

      <HonorsSection
        :lang="lang"
        :t="t"
        :honors="honors"
        @select-honor="(h) => $emit('select-honor', h)"
        @open-project="(id) => $emit('open-project-id', id)"
      />

      <NotesSection
        :lang="lang"
        :t="t"
        @select-note="(n) => $emit('select-note', n)"
      />
    </main>

    <SiteFooter
      :t="t"
      @copy-email="$emit('copy-email')"
      @go-home="$emit('navigate', 'home')"
    />
  </div>
</template>

<style scoped>
.portfolio-page {
  min-height: 100vh;
  background: var(--paper);
}

/* Remove redundant top border directly under sticky TopNav */
.portfolio-main :deep(.first-section) {
  border-top: none;
  padding-top: 56px;
}

.portfolio-main :deep(section[id]) {
  scroll-margin-top: 64px;
}
</style>
