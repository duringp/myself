<script setup>
import { PROFILE } from '../data/siteData.js';

defineProps({
  t: { type: Object, required: true }
});

defineEmits(['copy-email', 'go-home']);
</script>

<template>
  <footer id="contact" class="site-footer">
    <section class="contact-band">
      <div class="contact-inner">
        <div>
          <div class="sec-kicker">{{ t.secContactKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secContactTitle }}</h2>
          <p class="contact-lead">{{ t.contactLead }}</p>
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
            <a href="#portfolio-top" class="ext-btn">{{ t.footerTop }}</a>
          </div>
        </div>
      </div>
    </section>

    <div class="footer-strip">
      <div>{{ t.footerBrand }}</div>
      <div class="footer-links">
        <button type="button" class="footer-action" @click="$emit('go-home')">
          {{ t.footerBackHome }}
        </button>
        <button type="button" class="footer-action" @click="$emit('copy-email')">
          {{ t.footerCopyEmail }} &gt;
        </button>
        <a href="#portfolio-top" class="footer-action">{{ t.footerTop }}</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1.5px solid var(--ink);
}

.contact-band {
  padding: 64px 32px;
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

.footer-strip {
  border-top: 1.5px solid var(--ink);
  padding: 24px 32px;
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
    padding: 48px 20px;
  }
  .contact-inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .footer-strip {
    padding: 20px;
  }
}
</style>
