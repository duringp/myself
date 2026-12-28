<script setup>
import MediaFrame from './MediaFrame.vue';
import { PROFILE, ABOUT_DATA } from '../data/siteData.js';

defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true }
});

defineEmits(['copy-email']);
</script>

<template>
  <section id="about" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secAboutKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secAboutTitle }}</h2>
        </div>
        <div class="about-role-tag">
          {{ lang === 'zh' ? PROFILE.roleZh : PROFILE.roleEn }}
        </div>
      </div>

      <div class="about-top-grid">
        <figure class="portrait-card">
          <MediaFrame
            :slot-key="PROFILE.portraitSlot"
            :hint-path="PROFILE.portraitHint"
            :alt="lang === 'zh' ? PROFILE.displayNameZh : PROFILE.displayNameEn"
            :empty-title="t.portraitEmptyTitle"
            :drop-prefix="t.mediaDropPrefix"
            :color-tip="t.mediaColorTip"
            aspect-ratio="4 / 5"
            :fallback-first-in-folder="true"
          />
          <figcaption class="portrait-caption">
            <span>{{ t.portraitCaption }}</span>
            <span class="sq-dot" aria-hidden="true"></span>
          </figcaption>
        </figure>

        <div class="about-main-col">
          <p class="about-lead">
            {{ lang === 'zh' ? ABOUT_DATA.leadZh : ABOUT_DATA.leadEn }}
          </p>
          <p class="about-story">
            {{ lang === 'zh' ? ABOUT_DATA.storyZh : ABOUT_DATA.storyEn }}
          </p>

          <dl class="facts-grid">
            <div v-for="fact in ABOUT_DATA.facts" :key="fact.labelEn" class="fact-cell">
              <dt>{{ lang === 'zh' ? fact.labelZh : fact.labelEn }}</dt>
              <dd>
                <template v-if="fact.copyable">
                  <button
                    type="button"
                    class="fact-copy-btn"
                    @click="$emit('copy-email')"
                  >
                    <span>{{ fact.valueZh }}</span>
                    <span class="fact-copy-tag">[{{ t.copyInlineBtn }}]</span>
                  </button>
                </template>
                <template v-else>
                  {{ lang === 'zh' ? fact.valueZh : fact.valueEn }}
                </template>
              </dd>
            </div>
          </dl>

          <div class="now-box">
            <div class="now-head">
              <span class="now-title-wrap">
                <span class="now-pulse-sq" aria-hidden="true"></span>
                <span>{{ lang === 'zh' ? ABOUT_DATA.nowTitleZh : ABOUT_DATA.nowTitleEn }}</span>
              </span>
              <span class="now-date">UPDATED // {{ ABOUT_DATA.nowUpdated }}</span>
            </div>
            <ul class="now-list">
              <li v-for="(item, idx) in ABOUT_DATA.nowItems" :key="idx">
                <span aria-hidden="true">▪</span>
                <span>{{ lang === 'zh' ? item.zh : item.en }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="cap-block">
        <div class="cap-heading">{{ t.capabilitiesHeading }}</div>
        <div class="cap-grid">
          <article v-for="cap in ABOUT_DATA.capabilities" :key="cap.code" class="cap-cell">
            <div class="cap-top">
              <span class="cap-code">{{ cap.code }}</span>
              <h3 class="cap-title">{{ lang === 'zh' ? cap.titleZh : cap.titleEn }}</h3>
            </div>
            <ul class="cap-list">
              <li
                v-for="(skill, idx) in lang === 'zh' ? cap.itemsZh : cap.itemsEn"
                :key="idx"
              >
                <span aria-hidden="true">—</span>
                <span>{{ skill }}</span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section-block {
  border-top: 1.5px solid var(--ink);
  padding: 72px 32px;
}

.section-inner {
  max-width: 1280px;
  margin: 0 auto;
}

.sec-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 32px;
}

.about-role-tag {
  font-size: 11.5px;
  color: var(--ink);
  padding: 4px 10px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
}

.about-top-grid {
  display: grid;
  grid-template-columns: 276px minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}

.portrait-card {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.portrait-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--muted-ink);
  letter-spacing: 0.04em;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--rule);
}

.about-main-col {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.about-lead {
  margin: 0;
  font-size: 16px;
  line-height: 1.6;
  font-weight: 600;
  color: var(--ink);
}

.about-story {
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--body-ink);
}

.facts-grid {
  margin: 4px 0 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.fact-cell {
  padding: 12px 14px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--paper);
}

.fact-cell dt {
  font-size: 10.5px;
  color: var(--muted-ink);
  letter-spacing: 0.06em;
  margin-bottom: 4px;
}

.fact-cell dd {
  margin: 0;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ink);
}

.fact-copy-btn {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: inherit;
  font-weight: inherit;
  color: var(--ink);
  text-align: left;
}

.fact-copy-btn:hover .fact-copy-tag {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.fact-copy-tag {
  font-size: 11px;
  color: var(--muted-ink);
}

.now-box {
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  padding: 18px 20px;
}

.now-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--ink);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--rule);
}

.now-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

@keyframes nowBlink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.2; }
}

.now-pulse-sq {
  display: inline-block;
  width: 7px;
  height: 7px;
  background: var(--ink);
  animation: nowBlink 1.6s steps(1) infinite;
}

.now-date {
  font-weight: 400;
  color: var(--muted-ink);
}

.now-list {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.now-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--body-ink);
}

.cap-block {
  margin-top: 40px;
}

.cap-heading {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--muted-ink);
  margin-bottom: 14px;
}

.cap-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.cap-cell {
  padding: 20px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--paper);
}

.cap-top {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--rule);
  margin-bottom: 12px;
}

.cap-code {
  display: block;
  font-size: 10.5px;
  color: var(--muted-ink);
  letter-spacing: 0.06em;
  margin-bottom: 4px;
}

.cap-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}

.cap-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.cap-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--body-ink);
}

@media (max-width: 1060px) {
  .cap-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
  .about-top-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .portrait-card {
    max-width: 260px;
  }
  .facts-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 560px) {
  .cap-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .now-pulse-sq {
    animation: none;
  }
}
</style>
