<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';
import HeroStage from './components/HeroStage.vue';
import AboutPage from './pages/AboutPage.vue';
import ProjectsPage from './pages/ProjectsPage.vue';
import HonorsPage from './pages/HonorsPage.vue';
import PlaygroundPage from './pages/PlaygroundPage.vue';
import ProjectDrawer from './components/ProjectDrawer.vue';
import CertificateLightbox from './components/CertificateLightbox.vue';
import NoteReaderDrawer from './components/NoteReaderDrawer.vue';
import QuickNotePopover from './components/QuickNotePopover.vue';
import { PROFILE, I18N, JOURNEY_ITEMS, PROJECTS, HONORS } from './data/siteData.js';
import { parseRouteHash, formatRouteHash } from './utils/router.js';
import {
  createInitialVisitorState,
  loadAndRecordVisit,
  subscribeVisitorStore
} from './utils/visitorStore.js';
import {
  isSoundEnabled,
  setSoundEnabled,
  playStampSound
} from './utils/stampAudio.js';

const initialRoute =
  typeof window !== 'undefined'
    ? parseRouteHash(window.location.hash)
    : { page: 'home', section: null };

const currentPage = ref(initialRoute.page);
const pendingEnterSection = ref(null);

const lang = ref('zh');
const activeProjectCategory = ref('all');
const selectedProject = ref(null);
const selectedHonor = ref(null);
const selectedNote = ref(null);
const quickNoteOpen = ref(false);

const visitorState = ref(createInitialVisitorState());
const soundEnabled = ref(isSoundEnabled());

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const paused = ref(Boolean(prefersReducedMotion));
const bubbleIdx = ref(0);
const customBubbleText = ref('');

const emailCopied = ref(false);
const toastMessage = ref('');
const toastVisible = ref(false);

let bubbleInterval = null;
let copyTimer = null;
let toastTimer = null;
let unsubVisitor = null;

const t = computed(() => I18N[lang.value]);

const currentBubbleText = computed(() => {
  if (customBubbleText.value) return customBubbleText.value;
  const list = t.value.bubbles;
  const idx = ((bubbleIdx.value % list.length) + list.length) % list.length;
  return list[idx];
});

function showToast(msg) {
  toastMessage.value = msg;
  toastVisible.value = true;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastVisible.value = false;
  }, 2600);
}

function toggleQuickNote() {
  quickNoteOpen.value = !quickNoteOpen.value;
  if (quickNoteOpen.value) {
    playStampSound('switch');
  }
}

function toggleGlobalSound() {
  soundEnabled.value = !soundEnabled.value;
  setSoundEnabled(soundEnabled.value);
  if (soundEnabled.value) {
    playStampSound('switch');
  }
  showToast(soundEnabled.value ? t.value.dockTipSoundOn : t.value.dockTipSoundOff);
}

async function applyRoute(page, section = null, { updateHash = true, smooth = true } = {}) {
  const prevPage = currentPage.value;
  selectedProject.value = null;
  selectedHonor.value = null;
  selectedNote.value = null;
  quickNoteOpen.value = false;

  currentPage.value = page;

  if (updateHash && typeof window !== 'undefined') {
    const nextHash = formatRouteHash(page, section);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  }

  if (prevPage !== page) {
    pendingEnterSection.value = page !== 'home' ? section : null;
    return;
  }

  await nextTick();
  if (typeof window === 'undefined') return;

  if (page === 'home') {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  if (section) {
    const target = document.getElementById(section);
    if (target) {
      target.scrollIntoView({
        behavior: smooth ? 'smooth' : 'instant'
      });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
}

function onPageEnter() {
  if (typeof window === 'undefined') return;
  const sec = pendingEnterSection.value;
  pendingEnterSection.value = null;
  if (currentPage.value !== 'home' && sec) {
    const target = document.getElementById(sec);
    if (target) {
      target.scrollIntoView({ behavior: 'instant' });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function handleNavigate(page, section = null) {
  applyRoute(page, section, { updateHash: true, smooth: true });
}

function onHashOrPopState() {
  const parsed = parseRouteHash(window.location.hash);
  applyRoute(parsed.page, parsed.section, { updateHash: false, smooth: false });
}

function toggleLang() {
  lang.value = lang.value === 'zh' ? 'en' : 'zh';
  customBubbleText.value = '';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : 'en';
  }
}

function cycleBubble() {
  customBubbleText.value = '';
  const len = t.value.bubbles.length;
  bubbleIdx.value = (bubbleIdx.value + 1) % len;
}

function togglePause() {
  paused.value = !paused.value;
}

async function copyEmail() {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(PROFILE.email);
    }
  } catch {
    // Silent fallback when clipboard API is restricted
  }
  playStampSound('switch');
  emailCopied.value = true;
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    emailCopied.value = false;
  }, 2400);
  showToast(t.value.copiedToast);
}

function broadcastProjectToBubble(project) {
  customBubbleText.value = lang.value === 'zh' ? project.bubbleZh : project.bubbleEn;
}

function openProjectSpec(project) {
  selectedHonor.value = null;
  selectedNote.value = null;
  selectedProject.value = project;
  broadcastProjectToBubble(project);
}

function openProjectById(projectId) {
  const found = PROJECTS.find((p) => p.id === projectId);
  if (found) openProjectSpec(found);
}

function openHonorLightbox(honor) {
  selectedProject.value = null;
  selectedNote.value = null;
  selectedHonor.value = honor;
}

function openHonorById(honorId) {
  const found = HONORS.find((h) => h.id === honorId);
  if (found) openHonorLightbox(found);
}

function openNoteReader(note) {
  selectedProject.value = null;
  selectedHonor.value = null;
  selectedNote.value = note;
}

function pingProjectFromDrawer(project) {
  broadcastProjectToBubble(project);
  playStampSound('peep');
  showToast(t.value.drawerPingedToast);
}

onMounted(async () => {
  window.addEventListener('hashchange', onHashOrPopState);
  window.addEventListener('popstate', onHashOrPopState);

  unsubVisitor = subscribeVisitorStore(({ state }) => {
    visitorState.value = state;
  });
  const loaded = await loadAndRecordVisit();
  visitorState.value = loaded.state;

  if (initialRoute.page !== 'home' && initialRoute.section) {
    nextTick(() => {
      const target = document.getElementById(initialRoute.section);
      if (target) target.scrollIntoView({ behavior: 'instant' });
    });
  }

  bubbleInterval = setInterval(() => {
    if (!paused.value) {
      customBubbleText.value = '';
      bubbleIdx.value = (bubbleIdx.value + 1) % t.value.bubbles.length;
    }
  }, 4800);
});

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', onHashOrPopState);
  window.removeEventListener('popstate', onHashOrPopState);
  if (unsubVisitor) unsubVisitor();
  if (bubbleInterval) clearInterval(bubbleInterval);
  if (copyTimer) clearTimeout(copyTimer);
  if (toastTimer) clearTimeout(toastTimer);
});
</script>

<template>
  <div>
    <a href="#main-content" class="skip-link">{{ t.skipToContent }}</a>

    <Transition name="page-fade" mode="out-in" @enter="onPageEnter">
      <HeroStage
        v-if="currentPage === 'home'"
        key="page-home"
        :t="t"
        :bubble-text="currentBubbleText"
        :bubble-index="bubbleIdx"
        :bubble-total="t.bubbles.length"
        :visitor-count="visitorState.visits"
        :quick-note-open="quickNoteOpen"
        :paused="paused"
        :email-copied="emailCopied"
        @toggle-lang="toggleLang"
        @copy-email="copyEmail"
        @cycle-bubble="cycleBubble"
        @toggle-pause="togglePause"
        @navigate="handleNavigate"
        @toggle-quick-note="toggleQuickNote"
      />

      <AboutPage
        v-else-if="currentPage === 'about'"
        key="page-about"
        :lang="lang"
        :t="t"
        :journey-items="JOURNEY_ITEMS"
        :visitor-count="visitorState.visits"
        :quick-note-open="quickNoteOpen"
        :sound-enabled="soundEnabled"
        @toggle-lang="toggleLang"
        @navigate="handleNavigate"
        @copy-email="copyEmail"
        @open-project-id="openProjectById"
        @open-honor-id="openHonorById"
        @toggle-quick-note="toggleQuickNote"
        @toggle-sound="toggleGlobalSound"
        @notify="showToast"
      />

      <ProjectsPage
        v-else-if="currentPage === 'projects'"
        key="page-projects"
        :lang="lang"
        :t="t"
        :projects="PROJECTS"
        v-model:active-project-category="activeProjectCategory"
        :visitor-count="visitorState.visits"
        :quick-note-open="quickNoteOpen"
        :sound-enabled="soundEnabled"
        @toggle-lang="toggleLang"
        @navigate="handleNavigate"
        @copy-email="copyEmail"
        @select-project="openProjectSpec"
        @select-note="openNoteReader"
        @toggle-quick-note="toggleQuickNote"
        @toggle-sound="toggleGlobalSound"
        @notify="showToast"
      />

      <HonorsPage
        v-else-if="currentPage === 'honors'"
        key="page-honors"
        :lang="lang"
        :t="t"
        :honors="HONORS"
        :visitor-count="visitorState.visits"
        :quick-note-open="quickNoteOpen"
        :sound-enabled="soundEnabled"
        @toggle-lang="toggleLang"
        @navigate="handleNavigate"
        @copy-email="copyEmail"
        @select-honor="openHonorLightbox"
        @open-project-id="openProjectById"
        @toggle-quick-note="toggleQuickNote"
        @toggle-sound="toggleGlobalSound"
        @notify="showToast"
      />

      <PlaygroundPage
        v-else
        key="page-playground"
        :lang="lang"
        :t="t"
        :visitor-count="visitorState.visits"
        :quick-note-open="quickNoteOpen"
        :sound-enabled="soundEnabled"
        @toggle-lang="toggleLang"
        @navigate="handleNavigate"
        @copy-email="copyEmail"
        @toggle-quick-note="toggleQuickNote"
        @toggle-sound="toggleGlobalSound"
        @notify="showToast"
      />
    </Transition>

    <QuickNotePopover
      :open="quickNoteOpen"
      :lang="lang"
      :t="t"
      :visitor-state="visitorState"
      @close="quickNoteOpen = false"
      @notify="showToast"
      @open-guestbook="handleNavigate('playground', 'guestbook')"
    />

    <ProjectDrawer
      :project="selectedProject"
      :lang="lang"
      :t="t"
      @close="selectedProject = null"
      @ping-terminal="pingProjectFromDrawer"
    />

    <CertificateLightbox
      :honor="selectedHonor"
      :all-honors="HONORS"
      :lang="lang"
      :t="t"
      @close="selectedHonor = null"
      @navigate="selectedHonor = $event"
      @open-project="openProjectById"
    />

    <NoteReaderDrawer
      :note="selectedNote"
      :lang="lang"
      :t="t"
      @close="selectedNote = null"
    />

    <div
      class="toast-bar"
      :class="{ 'is-on': toastVisible }"
      role="status"
      aria-live="polite"
    >
      {{ toastMessage }}
    </div>
  </div>
</template>

<style scoped>
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}

.toast-bar {
  position: fixed;
  left: 32px;
  bottom: 70px;
  z-index: 150;
  background: var(--ink);
  color: var(--paper);
  border: 1.5px solid var(--ink);
  padding: 8px 14px;
  border-radius: 2px;
  font-size: 11.5px;
  opacity: 0;
  transform: translateY(6px);
  pointer-events: none;
  transition:
    opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.toast-bar.is-on {
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 900px) {
  .toast-bar {
    left: 20px;
    bottom: 66px;
  }
}
</style>
