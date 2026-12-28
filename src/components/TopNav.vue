<script setup>
defineProps({
  t: { type: Object, required: true },
  githubUrl: { type: String, required: true },
  currentPage: { type: String, default: 'home' },
  activeSection: { type: String, default: '' },
  sticky: { type: Boolean, default: false }
});

defineEmits(['toggle-lang', 'navigate']);
</script>

<template>
  <header class="top-nav" :class="{ 'is-sticky': sticky }">
    <div class="nav-brand-group">
      <button
        type="button"
        class="brand-mark"
        :aria-label="t.navHomeAria"
        @click="$emit('navigate', 'home')"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#111726" />
          <rect x="6" y="10" width="2.4" height="2.4" fill="#E6ECEF" />
          <rect x="15.6" y="10" width="2.4" height="2.4" fill="#E6ECEF" />
          <rect x="10.8" y="12" width="2.4" height="2" fill="#E6ECEF" />
        </svg>
      </button>

      <button
        v-if="currentPage === 'portfolio'"
        type="button"
        class="back-home-btn"
        @click="$emit('navigate', 'home')"
      >
        {{ t.navBackHome }}
      </button>
    </div>

    <nav class="nav-links" aria-label="Primary">
      <button
        type="button"
        class="nav-item"
        :class="{ 'is-current': currentPage === 'home' }"
        @click="$emit('navigate', 'home')"
      >
        {{ t.navHome }}
      </button>
      <button
        type="button"
        class="nav-item"
        :class="{ 'is-current': currentPage === 'portfolio' && (!activeSection || activeSection === 'about') }"
        @click="$emit('navigate', 'portfolio', 'about')"
      >
        {{ t.navAbout }}
      </button>
      <button
        type="button"
        class="nav-item"
        :class="{ 'is-current': currentPage === 'portfolio' && activeSection === 'journey' }"
        @click="$emit('navigate', 'portfolio', 'journey')"
      >
        {{ t.navJourney }}
      </button>
      <button
        type="button"
        class="nav-item"
        :class="{ 'is-current': currentPage === 'portfolio' && activeSection === 'projects' }"
        @click="$emit('navigate', 'portfolio', 'projects')"
      >
        {{ t.navProj }}
      </button>
      <button
        type="button"
        class="nav-item"
        :class="{ 'is-current': currentPage === 'portfolio' && activeSection === 'honors' }"
        @click="$emit('navigate', 'portfolio', 'honors')"
      >
        {{ t.navHonors }}
      </button>
      <button
        type="button"
        class="nav-item"
        :class="{ 'is-current': currentPage === 'portfolio' && activeSection === 'notes' }"
        @click="$emit('navigate', 'portfolio', 'notes')"
      >
        {{ t.navNotes }}
      </button>
      <button type="button" class="nav-item lang-btn" @click="$emit('toggle-lang')">
        {{ t.langSwitchLabel }}
      </button>
      <a :href="githubUrl" target="_blank" rel="noopener noreferrer" class="nav-item">
        GitHub
      </a>
    </nav>
  </header>
</template>

<style scoped>
.top-nav {
  position: relative;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 24px;
}

.top-nav.is-sticky {
  position: sticky;
  top: 0;
  padding: 16px 32px;
  background: var(--paper);
  border-bottom: 1.5px solid var(--ink);
}

.nav-brand-group {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.back-home-btn {
  padding: 4px 10px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  color: var(--ink);
  font-size: 11px;
  font-weight: 600;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.back-home-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.nav-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
  font-size: 12px;
  color: var(--muted-ink);
}

.nav-item {
  font-size: inherit;
  color: inherit;
  transition: color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-item:hover {
  color: var(--ink);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.nav-item.is-current {
  color: var(--ink);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}

@media (max-width: 900px) {
  .top-nav,
  .top-nav.is-sticky {
    padding: 16px 20px;
  }
  .nav-links {
    gap: 12px;
    font-size: 11px;
  }
}

@media (max-width: 420px) {
  .nav-links {
    gap: 9px;
    font-size: 10.5px;
  }
  .back-home-btn {
    display: none;
  }
}
</style>
