<script setup>
import { computed } from 'vue';
import PageShell from '../components/PageShell.vue';
import HonorsSection from '../components/HonorsSection.vue';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  honors: { type: Array, required: true },
  visitorCount: { type: Number, default: 1 },
  quickNoteOpen: { type: Boolean, default: false },
  soundEnabled: { type: Boolean, default: true }
});

defineEmits([
  'toggle-lang',
  'navigate',
  'copy-email',
  'select-honor',
  'open-project-id',
  'toggle-quick-note',
  'toggle-sound',
  'notify'
]);

const stats = computed(() => [
  {
    label: props.lang === 'zh' ? '全部荣誉' : 'TOTAL',
    value: String(props.honors.length).padStart(2, '0')
  },
  {
    label: props.lang === 'zh' ? '国家级' : 'NATIONAL',
    value: String(props.honors.filter((h) => h.level === 'national').length).padStart(2, '0')
  },
  {
    label: props.lang === 'zh' ? '省级' : 'PROVINCIAL',
    value: String(props.honors.filter((h) => h.level === 'provincial').length).padStart(2, '0')
  },
  {
    label: props.lang === 'zh' ? '校级/实验室' : 'CAMPUS',
    value: String(props.honors.filter((h) => h.level === 'university').length).padStart(2, '0')
  }
]);
</script>

<template>
  <PageShell
    page-id="honors"
    :t="t"
    :kicker="t.chHonorsKicker"
    :title="t.chHonorsTitle"
    :description="t.chHonorsDesc"
    :stats="stats"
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
    <HonorsSection
      class="first-section"
      :lang="lang"
      :t="t"
      :honors="honors"
      @select-honor="(h) => $emit('select-honor', h)"
      @open-project="(id) => $emit('open-project-id', id)"
    />
  </PageShell>
</template>
