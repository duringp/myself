<script setup>
import { computed, ref, onMounted } from 'vue';

const props = defineProps({
  visits: { type: Number, default: 0 },
  t: { type: Object, required: true },
  active: { type: Boolean, default: false }
});

defineEmits(['toggle-popover']);

const mountedSpin = ref(false);

const digits = computed(() => {
  const padded = String(Math.max(1, Number(props.visits || 1))).padStart(4, '0');
  return padded.split('').map((ch) => Number(ch) || 0);
});

onMounted(() => {
  requestAnimationFrame(() => {
    mountedSpin.value = true;
  });
});
</script>

<template>
  <button
    type="button"
    class="odometer-badge"
    :class="{ 'is-open': active }"
    :aria-expanded="String(active)"
    :aria-label="`${t.visitorBadgePrefix}${visits} ${t.visitorBadgePrompt}`"
    @click="$emit('toggle-popover')"
  >
    <span class="odo-default">
      <span class="odo-prefix">{{ t.visitorBadgePrefix }}</span>
      <span class="odo-digits" aria-hidden="true">
        <span
          v-for="(d, idx) in digits"
          :key="idx"
          class="odo-col"
        >
          <span
            class="odo-track"
            :style="{
              transform: mountedSpin ? `translateY(-${d * 10}%)` : 'translateY(0%)',
              transitionDelay: `${idx * 65}ms`
            }"
          >
            <span v-for="n in 10" :key="n - 1" class="odo-cell">{{ n - 1 }}</span>
          </span>
        </span>
      </span>
      <span class="odo-pen" aria-hidden="true">✎</span>
    </span>
    <span class="odo-hover-prompt" aria-hidden="true">{{ t.visitorBadgePrompt }}</span>
  </button>
</template>

<style scoped>
.odometer-badge {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 10px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  color: var(--ink);
  font-size: 11px;
  font-weight: 600;
  overflow: hidden;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
}

.odometer-badge:hover,
.odometer-badge.is-open {
  background: var(--ink);
  color: var(--paper);
}

.odometer-badge:active {
  transform: scale(0.97);
}

.odo-default {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
}

.odo-hover-prompt {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  transform: translateY(100%);
  opacity: 0;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
}

.odometer-badge:hover .odo-default {
  transform: translateY(-100%);
  opacity: 0;
}

.odometer-badge:hover .odo-hover-prompt {
  transform: translateY(0%);
  opacity: 1;
}

.odo-digits {
  display: inline-flex;
  align-items: center;
  font-variant-numeric: tabular-nums;
}

.odo-col {
  display: inline-block;
  height: 16px;
  line-height: 16px;
  overflow: hidden;
  width: 7.5px;
  text-align: center;
}

.odo-track {
  display: flex;
  flex-direction: column;
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.odo-cell {
  height: 16px;
  line-height: 16px;
}

.odo-pen {
  margin-left: 5px;
  opacity: 0.78;
}

@media (max-width: 560px) {
  .odo-prefix {
    display: none;
  }
  .odometer-badge {
    padding: 0 7px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .odo-track {
    transition: none;
  }
}
</style>
