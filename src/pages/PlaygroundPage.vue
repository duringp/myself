<script setup>
import { ref, computed } from 'vue';
import PageShell from '../components/PageShell.vue';
import LabBenchSection from '../components/LabBenchSection.vue';
import ScanlineStudioSection from '../components/ScanlineStudioSection.vue';
import VisitorStampSection from '../components/VisitorStampSection.vue';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true },
  visitorCount: { type: Number, default: 1 },
  quickNoteOpen: { type: Boolean, default: false },
  soundEnabled: { type: Boolean, default: true }
});

defineEmits([
  'toggle-lang',
  'navigate',
  'copy-email',
  'notify',
  'toggle-quick-note',
  'toggle-sound'
]);

const attachedAvatar = ref('');
const visitorSectionRef = ref(null);

const stats = computed(() => [
  { label: props.lang === 'zh' ? '可拖拽桌面' : 'LAB BENCH', value: '05' },
  { label: props.lang === 'zh' ? '蚀刻引擎' : 'ENGINE', value: 'LOCAL' },
  { label: props.lang === 'zh' ? '涂鸦×头像' : 'LINKED', value: 'SYNC' }
]);

const quickJumps = computed(() => [
  { label: props.t.chPlaygroundJumpBench, targetId: 'bench' },
  { label: props.t.chPlaygroundJumpLab, targetId: 'lab' },
  { label: props.t.chPlaygroundJumpWall, targetId: 'guestbook' }
]);

function scrollToId(id) {
  if (typeof document === 'undefined') return;
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

function onAttachAvatar(dataUrl) {
  attachedAvatar.value = dataUrl || '';
  scrollToId('guestbook');
  setTimeout(() => {
    visitorSectionRef.value?.focusComposer();
  }, 260);
}
</script>

<template>
  <PageShell
    page-id="playground"
    :t="t"
    :kicker="t.chPlaygroundKicker"
    :title="t.chPlaygroundTitle"
    :description="t.chPlaygroundDesc"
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
    <LabBenchSection
      class="first-section"
      :lang="lang"
      :t="t"
      @notify="(msg) => $emit('notify', msg)"
      @jump-to-wall="scrollToId('guestbook')"
    />

    <ScanlineStudioSection
      :lang="lang"
      :t="t"
      @notify="(msg) => $emit('notify', msg)"
      @attach-avatar="onAttachAvatar"
    />

    <VisitorStampSection
      ref="visitorSectionRef"
      :lang="lang"
      :t="t"
      :attached-avatar="attachedAvatar"
      @clear-avatar="attachedAvatar = ''"
      @jump-to-studio="scrollToId('lab')"
      @notify="(msg) => $emit('notify', msg)"
    />
  </PageShell>
</template>
