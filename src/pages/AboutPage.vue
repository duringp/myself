<script setup>
import { computed } from 'vue';
import PageShell from '../components/PageShell.vue';
import AboutSection from '../components/AboutSection.vue';
import JourneySection from '../components/JourneySection.vue';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  journeyItems: { type: Array, required: true },
  visitorCount: { type: Number, default: 1 },
  quickNoteOpen: { type: Boolean, default: false },
  soundEnabled: { type: Boolean, default: true }
});

defineEmits([
  'toggle-lang',
  'navigate',
  'copy-email',
  'open-project-id',
  'open-honor-id',
  'toggle-quick-note',
  'toggle-sound',
  'notify'
]);

const stats = computed(() => [
  { label: props.lang === 'zh' ? '实验室' : 'LAB', value: '708' },
  {
    label: props.lang === 'zh' ? '历程节点' : 'MILESTONES',
    value: String(props.journeyItems.length).padStart(2, '0')
  },
  { label: props.lang === 'zh' ? '能力维度' : 'CAP AXES', value: '04' }
]);

const quickJumps = computed(() => [
  { label: props.t.chAboutJumpProfile, targetId: 'about' },
  { label: props.t.chAboutJumpJourney, targetId: 'journey' }
]);
</script>

<template>
  <PageShell
    page-id="about"
    :t="t"
    :kicker="t.chAboutKicker"
    :title="t.chAboutTitle"
    :description="t.chAboutDesc"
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
  </PageShell>
</template>
