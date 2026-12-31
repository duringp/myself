<script setup>
import { PROFILE } from '../data/siteData.js';
import { triggerPixelBurst } from '../utils/pixelBurst.js';
import { playStampSound } from '../utils/stampAudio.js';

const props = defineProps({
  t: { type: Object, required: true }
});

const emit = defineEmits(['copy-email', 'go-home', 'notify']);

const MARQUEE_ITEMS = [
  'STM32F469 <10MS INT8',
  '64KB CCM-RAM ZERO CACHE',
  'CELLPORT 12/12 AGV TWIN',
  '708 LAB 55/55 SQLITE TESTS',
  'MINIMAX-H3 60FPS MASTER',
  'ROOKERY SCANLINE ENGINE'
];

function scrollToTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function triggerSurprise(index, event) {
  const rect = event.currentTarget?.getBoundingClientRect();
  const cx = event.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
  const cy = event.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);
  triggerPixelBurst(cx, cy);
  playStampSound(index === 0 ? 'peep' : index === 1 ? 'switch' : 'chime');

  const messages = [
    props.t.footerSurprise1,
    props.t.footerSurprise2,
    props.t.footerSurprise3
  ];
  emit('notify', messages[index] || messages[0]);
}
</script>

<template>
  <footer id="contact" class="site-footer">
    <section class="contact-band">
      <div class="contact-inner">
        <div>
          <div class="sec-kicker">{{ t.secContactKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secContactTitle }}</h2>
          <p class="contact-lead">{{ t.contactLead }}</p>

          <!-- Interactive Surprise Stamps inspired by Shelby's Desk -->
          <div class="surprise-row">
            <span class="surprise-hint">{{ t.footerSurpriseHint }}</span>
            <div class="surprise-stamps">
              <button
                type="button"
                class="surprise-btn"
                aria-label="Penguin surprise stamp"
                @click="triggerSurprise(0, $event)"
              >
                <svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                  <rect x="4" y="2" width="8" height="12" fill="currentColor" />
                  <rect x="5" y="4" width="2" height="2" fill="var(--paper)" />
                  <rect x="9" y="4" width="2" height="2" fill="var(--paper)" />
                  <rect x="6" y="7" width="4" height="5" fill="var(--paper)" />
                </svg>
              </button>
              <button
                type="button"
                class="surprise-btn"
                aria-label="STM32 hardware surprise stamp"
                @click="triggerSurprise(1, $event)"
              >
                <svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                  <rect x="4" y="4" width="8" height="8" fill="currentColor" />
                  <rect x="6" y="6" width="4" height="4" fill="var(--paper)" />
                  <rect x="6" y="1" width="1.5" height="3" fill="currentColor" />
                  <rect x="8.5" y="1" width="1.5" height="3" fill="currentColor" />
                  <rect x="6" y="12" width="1.5" height="3" fill="currentColor" />
                  <rect x="8.5" y="12" width="1.5" height="3" fill="currentColor" />
                </svg>
              </button>
              <button
                type="button"
                class="surprise-btn"
                aria-label="Scanline surprise stamp"
                @click="triggerSurprise(2, $event)"
              >
                <svg width="20" height="20" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
                  <rect x="1" y="2" width="14" height="1.5" fill="currentColor" />
                  <rect x="3" y="5.5" width="12" height="2" fill="currentColor" />
                  <rect x="1" y="9" width="14" height="2.2" fill="currentColor" />
                  <rect x="4" y="12.5" width="11" height="1.5" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div class="contact-actions">
          <div class="email-box">
            <span class="email-addr">{{ PROFILE.email }}</span>
            <button type="button" class="btn-solid" @click="$emit('copy-email')">
              {{ t.copyInlineBtn }}
            </button>
          </div>
          <div class="ext-row">
            <button type="button" class="ext-btn" @click="$emit('go-home')">
              {{ t.footerBackHome }}
            </button>
            <a :href="PROFILE.githubUrl" target="_blank" rel="noopener noreferrer" class="ext-btn">
              {{ t.footerGithub }}
            </a>
            <a :href="PROFILE.liveStoreUrl" target="_blank" rel="noopener noreferrer" class="ext-btn">
              {{ t.footerStore }}
            </a>
            <button type="button" class="ext-btn" @click="scrollToTop">
              {{ t.footerTop }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Infinite Rookery Achievement Ticker -->
    <div class="ticker-band" aria-hidden="true">
      <div class="ticker-track">
        <div v-for="rep in 2" :key="rep" class="ticker-group">
          <span v-for="item in MARQUEE_ITEMS" :key="`${rep}-${item}`" class="ticker-item">
            <span class="ticker-star">✦</span>
            <span>{{ item }}</span>
          </span>
        </div>
      </div>
    </div>

    <div class="footer-strip">
      <div>{{ t.footerBrand }}</div>
      <div class="footer-links">
        <button type="button" class="footer-action" @click="$emit('go-home')">
          {{ t.footerBackHome }}
        </button>
        <button type="button" class="footer-action" @click="$emit('copy-email')">
          {{ t.footerCopyEmail }} &gt;
        </button>
        <button type="button" class="footer-action" @click="scrollToTop">
          {{ t.footerTop }}
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1.5px solid var(--ink);
}

.contact-band {
  padding: 58px 32px;
  background: var(--bubble-bg);
}

.contact-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
  gap: 32px;
  align-items: center;
}

.contact-lead {
  margin: 14px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--body-ink);
  max-width: 540px;
}

.surprise-row {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.surprise-hint {
  font-size: 11px;
  color: var(--muted-ink);
}

.surprise-stamps {
  display: inline-flex;
  gap: 8px;
}

.surprise-btn {
  width: 38px;
  height: 38px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.18s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.18s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
}

.surprise-btn:hover {
  background: var(--ink);
  color: var(--paper);
  transform: translateY(-2px);
}

.surprise-btn:active {
  transform: scale(0.92);
}

.contact-actions {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.email-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
}

.email-addr {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}

.btn-solid {
  padding: 8px 14px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 11.5px;
  font-weight: 500;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.btn-solid:hover {
  background: transparent;
  color: var(--ink);
}

.ext-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ext-btn {
  padding: 8px 14px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11.5px;
  font-weight: 500;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.ext-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.ticker-band {
  border-top: 1.5px solid var(--ink);
  background: var(--ink);
  color: var(--paper);
  overflow: hidden;
  padding: 9px 0;
}

@keyframes marqueeScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.ticker-track {
  display: flex;
  width: max-content;
  animation: marqueeScroll 28s linear infinite;
}

.ticker-band:hover .ticker-track {
  animation-play-state: paused;
}

.ticker-group {
  display: flex;
  align-items: center;
  gap: 28px;
  padding-right: 28px;
}

.ticker-item {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.ticker-star {
  opacity: 0.65;
}

.footer-strip {
  border-top: 1.5px solid var(--ink);
  padding: 24px 32px 76px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  font-size: 11.5px;
  color: var(--muted-ink);
  background: var(--paper);
}

.footer-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
}

.footer-action {
  font-size: 11.5px;
  color: var(--muted-ink);
  transition: color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.footer-action:hover {
  color: var(--ink);
  text-decoration: underline;
  text-underline-offset: 4px;
}

@media (max-width: 900px) {
  .contact-band {
    padding: 44px 20px;
  }
  .contact-inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .footer-strip {
    padding: 20px 20px 76px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ticker-track {
    animation: none;
  }
}
</style>
