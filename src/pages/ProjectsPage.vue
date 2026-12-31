<script setup>
import { computed } from 'vue';
import PageShell from '../components/PageShell.vue';
import ProjectsSection from '../components/ProjectsSection.vue';
import NotesSection from '../components/NotesSection.vue';
import { FIELD_NOTES, SKILL_INFRA } from '../data/siteData.js';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  projects: { type: Array, required: true },
  activeProjectCategory: { type: String, required: true },
  visitorCount: { type: Number, default: 1 },
  quickNoteOpen: { type: Boolean, default: false },
  soundEnabled: { type: Boolean, default: true }
});

defineEmits([
  'toggle-lang',
  'navigate',
  'copy-email',
  'update:activeProjectCategory',
  'select-project',
  'select-note',
  'toggle-quick-note',
  'toggle-sound',
  'notify'
]);

const stats = computed(() => [
  {
    label: props.lang === 'zh' ? '实战项目' : 'PROJECTS',
    value: String(props.projects.length).padStart(2, '0')
  },
  {
    label: props.lang === 'zh' ? '蒸馏笔记' : 'NOTES',
    value: String(FIELD_NOTES.length).padStart(2, '0')
  },
  {
    label: props.lang === 'zh' ? '公开仓库' : 'REPOS',
    value: String(SKILL_INFRA.publicRepos.length).padStart(2, '0')
  }
]);

const quickJumps = computed(() => [
  { label: props.t.chProjectsJumpWork, targetId: 'projects' },
  { label: props.t.chProjectsJumpNotes, targetId: 'notes' }
]);
</script>

<template>
  <PageShell
    page-id="projects"
    :t="t"
    :kicker="t.chProjectsKicker"
    :title="t.chProjectsTitle"
    :description="t.chProjectsDesc"
    :stats="stats"
    :quick-jumps="quickJumps"
    :visitor-count="visitorCount"
    :quick-note-open="quickNoteOpen"
    :sound-enabled="soundEnabled"
    @toggle-lang="$emit('toggle-lang')"
    @navigate="(page, section) => $emit('navigate', page, section)"
    @copy-email="$emit('copy-email')"
    @toggle-quick-note="$emit('toggle-quick-note')"
    @toggle-sound="$emit('toggle-sound')"
    @notify="(msg) => $emit('notify', msg)"
  >
    <ProjectsSection
      class="first-section"
      :lang="lang"
      :t="t"
      :projects="projects"
      :active-category="activeProjectCategory"
      @update:active-category="(cat) => $emit('update:activeProjectCategory', cat)"
      @select-project="(p) => $emit('select-project', p)"
    />

    <NotesSection
      :lang="lang"
      :t="t"
      @select-note="(n) => $emit('select-note', n)"
    />
  </PageShell>
</template>
