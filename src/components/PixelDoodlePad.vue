<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({
  t: { type: Object, required: true },
  height: { type: Number, default: 148 }
});

const emit = defineEmits(['change']);

const canvasRef = ref(null);
const brushSize = ref(3);
const hasInk = ref(false);

let drawing = false;
let lastX = 0;
let lastY = 0;

const LOGICAL_W = 320;
const LOGICAL_H = 160;

function resetCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#E6ECEF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Crisp blueprint dot guide (very subtle so exported doodle looks like Rookery graph paper)
  ctx.fillStyle = 'rgba(17, 23, 38, 0.14)';
  for (let y = 16; y < canvas.height; y += 16) {
    for (let x = 16; x < canvas.width; x += 16) {
      ctx.fillRect(x, y, 1, 1);
    }
  }
  hasInk.value = false;
  emit('change', false);
}

function getCanvasPoint(e) {
  const canvas = canvasRef.value;
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * canvas.width,
    y: ((e.clientY - rect.top) / rect.height) * canvas.height
  };
}

function onPointerDown(e) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  try {
    canvas.setPointerCapture?.(e.pointerId);
  } catch {
    // Ignore capture errors on synthetic or unsupported pointers
  }
  drawing = true;
  const pt = getCanvasPoint(e);
  lastX = pt.x;
  lastY = pt.y;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#111726';
  const r = brushSize.value * 0.5;
  ctx.fillRect(Math.round(pt.x - r), Math.round(pt.y - r), brushSize.value, brushSize.value);
  if (!hasInk.value) {
    hasInk.value = true;
    emit('change', true);
  }
}

function onPointerMove(e) {
  if (!drawing || !canvasRef.value) return;
  const pt = getCanvasPoint(e);
  const ctx = canvasRef.value.getContext('2d');
  ctx.strokeStyle = '#111726';
  ctx.lineWidth = brushSize.value;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(pt.x, pt.y);
  ctx.stroke();
  lastX = pt.x;
  lastY = pt.y;
}

function onPointerUp(e) {
  if (!drawing) return;
  drawing = false;
  try {
    canvasRef.value?.releasePointerCapture?.(e.pointerId);
  } catch {
    // Ignore release errors
  }
}

function exportDoodle() {
  if (!hasInk.value || !canvasRef.value) return '';
  return canvasRef.value.toDataURL('image/png');
}

function drawTestStroke() {
  // Helper for keyboard/accessibility or scripted tests
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#111726';
  ctx.lineWidth = brushSize.value;
  ctx.beginPath();
  ctx.moveTo(40, 80);
  ctx.lineTo(140, 40);
  ctx.lineTo(240, 100);
  ctx.stroke();
  hasInk.value = true;
  emit('change', true);
}

defineExpose({
  clear: resetCanvas,
  exportDoodle,
  hasInk,
  drawTestStroke
});

onMounted(() => {
  resetCanvas();
});
</script>

<template>
  <div class="doodle-pad-wrap">
    <div class="doodle-toolbar">
      <div class="brush-group">
        <button
          type="button"
          class="doodle-tool"
          :class="{ 'is-active': brushSize === 3 }"
          @click="brushSize = 3"
        >
          ▪ {{ t.doodleThinBtn }}
        </button>
        <button
          type="button"
          class="doodle-tool"
          :class="{ 'is-active': brushSize === 7 }"
          @click="brushSize = 7"
        >
          ■ {{ t.doodleThickBtn }}
        </button>
      </div>
      <button type="button" class="doodle-clear" @click="resetCanvas">
        {{ t.doodleClearBtn }}
      </button>
    </div>

    <canvas
      ref="canvasRef"
      :width="LOGICAL_W"
      :height="LOGICAL_H"
      class="doodle-canvas"
      :style="{ height: `${height}px` }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    ></canvas>

    <div class="doodle-hint">{{ t.doodleHint }}</div>
  </div>
</template>

<style scoped>
.doodle-pad-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.doodle-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.brush-group {
  display: inline-flex;
  gap: 6px;
}

.doodle-tool {
  padding: 4px 9px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 10.5px;
  font-weight: 600;
  transition:
    background 0.16s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.16s cubic-bezier(0.22, 1, 0.36, 1);
}

.doodle-tool.is-active,
.doodle-tool:hover {
  background: var(--ink);
  color: var(--paper);
}

.doodle-clear {
  font-size: 10.5px;
  color: var(--muted-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.doodle-clear:hover {
  color: var(--ink);
}

.doodle-canvas {
  width: 100%;
  display: block;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  cursor: crosshair;
  touch-action: none;
}

.doodle-hint {
  font-size: 10.5px;
  color: var(--muted-ink);
  line-height: 1.45;
}
</style>
