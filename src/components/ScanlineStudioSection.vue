<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from 'vue';
import {
  STUDIO_DEFAULTS,
  drawBuiltinSampleToCanvas,
  convertSourceToScanlineCanvas
} from '../engine/imageToScanline.js';
import { playStampSound } from '../utils/stampAudio.js';

const props = defineProps({
  lang: { type: String, required: true },
  t: { type: Object, required: true }
});

const emit = defineEmits(['notify', 'attach-avatar']);

const ASPECT_PRESETS = [
  { id: '1:1', w: 960, h: 960, labelZh: '1:1 头像', labelEn: '1:1 AVATAR' },
  { id: '4:3', w: 1040, h: 780, labelZh: '4:3 卡片', labelEn: '4:3 CARD' },
  { id: '16:10', w: 1120, h: 700, labelZh: '16:10 横幅', labelEn: '16:10 WIDE' }
];

const BUILTIN_SAMPLES = [
  { id: 'sphere', zh: '体积光球体', en: '3D SPHERE' },
  { id: 'penguin', zh: '企鹅 Tuki', en: 'PENGUIN' },
  { id: 'chip', zh: 'MCU 芯片', en: 'MCU DIE' }
];

const previewCanvasRef = ref(null);
const fileInputRef = ref(null);
const webcamVideoRef = ref(null);

const state = reactive({
  ...STUDIO_DEFAULTS,
  activeSample: 'sphere',
  sourceLabel: '',
  isDragging: false,
  cameraActive: false,
  cameraError: ''
});

let currentSource = null; // HTMLCanvasElement | HTMLImageElement
let mediaStream = null;
let cameraRaf = null;
let uploadedObjectUrl = null;

function getExportDimensions() {
  return ASPECT_PRESETS.find((p) => p.id === state.aspect) || ASPECT_PRESETS[0];
}

function renderEngraving(sourceOverride = null) {
  const canvas = previewCanvasRef.value;
  if (!canvas) return;
  const src = sourceOverride || currentSource;
  if (!src) return;

  const dims = getExportDimensions();
  // Keep preview crisp at 640px base width; export renders at full 2x dims
  const previewW = 640;
  const previewH = Math.round((previewW * dims.h) / dims.w);
  if (canvas.width !== previewW || canvas.height !== previewH) {
    canvas.width = previewW;
    canvas.height = previewH;
  }

  convertSourceToScanlineCanvas(src, canvas, {
    lineCount: state.lineCount,
    contrast: state.contrast,
    whiteCut: state.whiteCut,
    inkWeight: state.inkWeight,
    invert: state.invert,
    curtain: state.curtain,
    watermark: state.watermark
  });
}

function loadBuiltinSample(sampleId) {
  stopCamera();
  state.activeSample = sampleId;
  state.sourceLabel = '';
  state.cameraError = '';
  const off = document.createElement('canvas');
  off.width = 520;
  off.height = 520;
  drawBuiltinSampleToCanvas(off, sampleId);
  currentSource = off;
  renderEngraving();
}

function loadImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    state.cameraError = props.t.studioInvalidFile;
    return;
  }
  stopCamera();
  state.cameraError = '';
  if (uploadedObjectUrl) {
    URL.revokeObjectURL(uploadedObjectUrl);
  }
  uploadedObjectUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    currentSource = img;
    state.activeSample = 'custom';
    state.sourceLabel = file.name || 'pasted-image';
    renderEngraving();
    emit('notify', props.t.studioLoadedToast);
  };
  img.onerror = () => {
    state.cameraError = props.t.studioInvalidFile;
  };
  img.src = uploadedObjectUrl;
}

function onFileChange(e) {
  const file = e.target.files?.[0];
  if (file) loadImageFile(file);
  e.target.value = '';
}

function onDrop(e) {
  e.preventDefault();
  state.isDragging = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) loadImageFile(file);
}

function onPaste(e) {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        loadImageFile(file);
        break;
      }
    }
  }
}

function stopCamera() {
  if (cameraRaf !== null) {
    cancelAnimationFrame(cameraRaf);
    cameraRaf = null;
  }
  if (mediaStream) {
    for (const track of mediaStream.getTracks()) {
      track.stop();
    }
    mediaStream = null;
  }
  if (webcamVideoRef.value) {
    webcamVideoRef.value.srcObject = null;
  }
  state.cameraActive = false;
}

async function toggleCamera() {
  if (state.cameraActive) {
    // Capture current frame into a static canvas snapshot
    const video = webcamVideoRef.value;
    if (video && video.videoWidth > 0) {
      const snap = document.createElement('canvas');
      snap.width = video.videoWidth;
      snap.height = video.videoHeight;
      const sctx = snap.getContext('2d');
      // Mirror horizontally like a natural selfie camera
      sctx.translate(snap.width, 0);
      sctx.scale(-1, 1);
      sctx.drawImage(video, 0, 0);
      currentSource = snap;
      state.activeSample = 'camera';
      state.sourceLabel = 'camera-snapshot.png';
      playStampSound('shutter');
      emit('notify', props.t.studioShutterToast);
    }
    stopCamera();
    renderEngraving();
    return;
  }

  state.cameraError = '';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    state.cameraError = props.t.studioCameraUnsupported;
    return;
  }

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
      audio: false
    });
    const video = webcamVideoRef.value;
    if (!video) return;
    video.srcObject = mediaStream;
    await video.play();
    state.cameraActive = true;

    const mirrorCanvas = document.createElement('canvas');
    const tickCamera = () => {
      if (!state.cameraActive || !webcamVideoRef.value) return;
      const v = webcamVideoRef.value;
      if (v.readyState >= 2 && v.videoWidth > 0) {
        if (mirrorCanvas.width !== v.videoWidth || mirrorCanvas.height !== v.videoHeight) {
          mirrorCanvas.width = v.videoWidth;
          mirrorCanvas.height = v.videoHeight;
        }
        const mctx = mirrorCanvas.getContext('2d');
        mctx.save();
        mctx.translate(mirrorCanvas.width, 0);
        mctx.scale(-1, 1);
        mctx.drawImage(v, 0, 0);
        mctx.restore();
        renderEngraving(mirrorCanvas);
      }
      cameraRaf = requestAnimationFrame(tickCamera);
    };
    cameraRaf = requestAnimationFrame(tickCamera);
  } catch {
    stopCamera();
    state.cameraError = props.t.studioCameraDenied;
  }
}

function downloadHighResPng() {
  const src = state.cameraActive && webcamVideoRef.value ? webcamVideoRef.value : currentSource;
  if (!src) return;

  const dims = getExportDimensions();
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = dims.w;
  exportCanvas.height = dims.h;

  convertSourceToScanlineCanvas(src, exportCanvas, {
    lineCount: state.lineCount,
    contrast: state.contrast,
    whiteCut: state.whiteCut,
    inkWeight: state.inkWeight,
    invert: state.invert,
    curtain: state.curtain,
    watermark: state.watermark
  });

  const link = document.createElement('a');
  const suffix = state.invert ? 'night' : 'day';
  link.download = `duringp-rookery-scanline-${suffix}-${dims.w}x${dims.h}.png`;
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
  playStampSound('shutter');
  emit('notify', props.t.studioExportToast);
}

function attachAvatarToGuestbook() {
  const src = state.cameraActive && webcamVideoRef.value ? webcamVideoRef.value : currentSource;
  if (!src) return;

  const avatarCanvas = document.createElement('canvas');
  avatarCanvas.width = 96;
  avatarCanvas.height = 96;
  const thumbLines = Math.min(40, Math.max(24, Math.round(state.lineCount * 0.48)));

  convertSourceToScanlineCanvas(src, avatarCanvas, {
    lineCount: thumbLines,
    contrast: state.contrast,
    whiteCut: state.whiteCut,
    inkWeight: state.inkWeight,
    invert: state.invert,
    curtain: false,
    watermark: false
  });

  const dataUrl = avatarCanvas.toDataURL('image/png');
  playStampSound('stamp');
  emit('attach-avatar', dataUrl);
  emit('notify', props.t.studioAttachToast);
}

function resetSettings() {
  state.lineCount = STUDIO_DEFAULTS.lineCount;
  state.contrast = STUDIO_DEFAULTS.contrast;
  state.whiteCut = STUDIO_DEFAULTS.whiteCut;
  state.inkWeight = STUDIO_DEFAULTS.inkWeight;
  state.invert = STUDIO_DEFAULTS.invert;
  state.curtain = STUDIO_DEFAULTS.curtain;
  state.watermark = STUDIO_DEFAULTS.watermark;
  state.aspect = STUDIO_DEFAULTS.aspect;
}

watch(
  () => [
    state.lineCount,
    state.contrast,
    state.whiteCut,
    state.inkWeight,
    state.invert,
    state.curtain,
    state.watermark,
    state.aspect
  ],
  () => {
    if (!state.cameraActive) {
      renderEngraving();
    }
  }
);

onMounted(() => {
  loadBuiltinSample('sphere');
  window.addEventListener('paste', onPaste);
});

onBeforeUnmount(() => {
  window.removeEventListener('paste', onPaste);
  stopCamera();
  if (uploadedObjectUrl) {
    URL.revokeObjectURL(uploadedObjectUrl);
  }
});
</script>

<template>
  <section id="lab" class="section-block">
    <div class="section-inner">
      <div class="sec-header">
        <div>
          <div class="sec-kicker">{{ t.secStudioKicker }}</div>
          <h2 class="sec-pixel-title">{{ t.secStudioTitle }}</h2>
        </div>
        <div class="privacy-badge">▪ {{ t.studioPrivacyBadge }}</div>
      </div>

      <p class="studio-intro">{{ t.studioIntro }}</p>

      <div class="studio-grid">
        <!-- Left Interactive Drop-Zone & Live Scanline Canvas -->
        <div class="stage-col">
          <div
            class="drop-stage"
            :class="{
              'is-dragging': state.isDragging,
              'is-night': state.invert
            }"
            @dragover.prevent="state.isDragging = true"
            @dragleave.prevent="state.isDragging = false"
            @drop="onDrop"
          >
            <canvas
              ref="previewCanvasRef"
              class="engraving-canvas"
              @click="!state.cameraActive && fileInputRef?.click()"
            ></canvas>

            <video
              ref="webcamVideoRef"
              class="sr-only"
              playsinline
              muted
            ></video>

            <div v-if="state.isDragging" class="drop-overlay">
              <span>{{ t.studioDropOverlay }}</span>
            </div>

            <div class="stage-corner-tag">
              <span v-if="state.cameraActive">● LIVE CAM</span>
              <span v-else-if="state.sourceLabel">{{ state.sourceLabel }}</span>
              <span v-else>{{ t.studioDemoTag }} // {{ state.activeSample.toUpperCase() }}</span>
            </div>
          </div>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/*"
            class="sr-only"
            @change="onFileChange"
          />

          <div class="source-bar">
            <button
              type="button"
              class="src-btn is-primary-src"
              @click="fileInputRef?.click()"
            >
              {{ t.studioUploadBtn }}
            </button>
            <button
              type="button"
              class="src-btn"
              :class="{ 'is-active': state.cameraActive }"
              @click="toggleCamera"
            >
              {{ state.cameraActive ? t.studioShutterBtn : t.studioCameraBtn }}
            </button>
            <button
              v-if="state.cameraActive"
              type="button"
              class="src-btn"
              @click="stopCamera"
            >
              {{ t.studioStopCamBtn }}
            </button>

            <div class="sample-group">
              <span class="sample-label">{{ t.studioSampleLabel }}:</span>
              <button
                v-for="s in BUILTIN_SAMPLES"
                :key="s.id"
                type="button"
                class="sample-chip"
                :class="{ 'is-active': state.activeSample === s.id && !state.cameraActive }"
                @click="loadBuiltinSample(s.id)"
              >
                {{ lang === 'zh' ? s.zh : s.en }}
              </button>
            </div>
          </div>

          <div v-if="state.cameraError" class="inline-error" role="alert">
            {{ state.cameraError }}
          </div>
        </div>

        <!-- Right Tactile Parameter Controls -->
        <aside class="controls-panel">
          <div class="panel-head">
            <span>ENGRAVING PARAMETERS</span>
            <button type="button" class="reset-btn" @click="resetSettings">
              {{ t.studioResetBtn }}
            </button>
          </div>

          <div class="control-group">
            <div class="slider-row">
              <label for="sl-lines">{{ t.studioLinesLabel }}</label>
              <span class="slider-val">{{ state.lineCount }} LINES</span>
            </div>
            <input
              id="sl-lines"
              v-model.number="state.lineCount"
              type="range"
              min="36"
              max="112"
              step="2"
              class="rookery-range"
            />
          </div>

          <div class="control-group">
            <div class="slider-row">
              <label for="sl-contrast">{{ t.studioContrastLabel }}</label>
              <span class="slider-val">{{ state.contrast.toFixed(2) }}×</span>
            </div>
            <input
              id="sl-contrast"
              v-model.number="state.contrast"
              type="range"
              min="0.80"
              max="2.10"
              step="0.04"
              class="rookery-range"
            />
          </div>

          <div class="control-group">
            <div class="slider-row">
              <label for="sl-whitecut">{{ t.studioWhiteCutLabel }}</label>
              <span class="slider-val">{{ Math.round(state.whiteCut * 100) }}%</span>
            </div>
            <input
              id="sl-whitecut"
              v-model.number="state.whiteCut"
              type="range"
              min="0.70"
              max="0.96"
              step="0.01"
              class="rookery-range"
            />
          </div>

          <div class="control-group">
            <div class="ctrl-label">{{ t.studioAspectLabel }}</div>
            <div class="seg-row">
              <button
                v-for="ap in ASPECT_PRESETS"
                :key="ap.id"
                type="button"
                class="seg-btn"
                :class="{ 'is-active': state.aspect === ap.id }"
                @click="state.aspect = ap.id"
              >
                {{ lang === 'zh' ? ap.labelZh : ap.labelEn }}
              </button>
            </div>
          </div>

          <div class="control-group">
            <div class="ctrl-label">{{ t.studioStyleLabel }}</div>
            <div class="toggle-grid">
              <button
                type="button"
                class="toggle-box"
                :class="{ 'is-on': state.invert }"
                :aria-pressed="String(state.invert)"
                @click="state.invert = !state.invert"
              >
                <span>{{ state.invert ? t.studioModeNight : t.studioModeDay }}</span>
                <span class="toggle-state">[{{ state.invert ? 'ON' : 'OFF' }}]</span>
              </button>

              <button
                type="button"
                class="toggle-box"
                :class="{ 'is-on': state.curtain }"
                :aria-pressed="String(state.curtain)"
                @click="state.curtain = !state.curtain"
              >
                <span>{{ t.studioCurtainToggle }}</span>
                <span class="toggle-state">[{{ state.curtain ? 'ON' : 'OFF' }}]</span>
              </button>

              <button
                type="button"
                class="toggle-box"
                :class="{ 'is-on': state.watermark }"
                :aria-pressed="String(state.watermark)"
                @click="state.watermark = !state.watermark"
              >
                <span>{{ t.studioWatermarkToggle }}</span>
                <span class="toggle-state">[{{ state.watermark ? 'ON' : 'OFF' }}]</span>
              </button>
            </div>
          </div>

          <div class="export-footer">
            <button
              type="button"
              class="btn-download"
              @click="downloadHighResPng"
            >
              {{ t.studioDownloadBtn }} ↓
            </button>
            <button
              type="button"
              class="btn-attach"
              @click="attachAvatarToGuestbook"
            >
              {{ t.studioAttachBtn }}
            </button>
            <div class="export-tip">{{ t.studioPasteTip }}</div>
          </div>
        </aside>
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
  margin-bottom: 14px;
}

.privacy-badge {
  font-size: 11px;
  color: var(--ink);
  padding: 4px 10px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
}

.studio-intro {
  margin: 0 0 28px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--body-ink);
  max-width: 720px;
}

.studio-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(300px, 0.85fr);
  gap: 28px;
  align-items: start;
}

.stage-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.drop-stage {
  position: relative;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 360px;
  transition: background 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.drop-stage.is-night {
  background: var(--ink);
}

.drop-stage.is-dragging {
  outline: 2px dashed var(--ink);
  outline-offset: -8px;
}

.engraving-canvas {
  display: block;
  width: 100%;
  height: auto;
  max-height: 540px;
  object-fit: contain;
  cursor: pointer;
}

.drop-overlay {
  position: absolute;
  inset: 0;
  background: rgba(230, 236, 239, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 0.04em;
}

.stage-corner-tag {
  position: absolute;
  left: 12px;
  top: 12px;
  padding: 3px 8px;
  border: 1px solid var(--ink);
  background: var(--paper);
  color: var(--ink);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  pointer-events: none;
}

.source-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.src-btn {
  padding: 8px 13px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11.5px;
  font-weight: 600;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.src-btn.is-primary-src,
.src-btn.is-active,
.src-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.src-btn.is-primary-src:hover {
  background: transparent;
  color: var(--ink);
}

.sample-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.sample-label {
  font-size: 11px;
  color: var(--muted-ink);
}

.sample-chip {
  padding: 5px 9px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11px;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.sample-chip.is-active,
.sample-chip:hover {
  background: var(--ink);
  color: var(--paper);
}

.inline-error {
  padding: 10px 14px;
  border: 1.5px solid var(--ink);
  background: var(--bubble-bg);
  font-size: 12px;
  color: var(--ink);
}

.controls-panel {
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--bubble-bg);
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--rule);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--ink);
}

.reset-btn {
  font-size: 11px;
  color: var(--muted-ink);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.reset-btn:hover {
  color: var(--ink);
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slider-row,
.ctrl-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  color: var(--ink);
  font-weight: 500;
}

.slider-val {
  font-size: 11px;
  color: var(--muted-ink);
  font-variant-numeric: tabular-nums;
}

.rookery-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 2px;
  background: var(--ink);
  outline: none;
  margin: 6px 0;
}

.rookery-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  background: var(--ink);
  border: 1.5px solid var(--ink);
  border-radius: 1px;
  cursor: pointer;
}

.rookery-range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  background: var(--ink);
  border: 1.5px solid var(--ink);
  border-radius: 1px;
  cursor: pointer;
}

.seg-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1.5px solid var(--ink);
  border-left: 1.5px solid var(--ink);
}

.seg-btn {
  padding: 8px 6px;
  border-right: 1.5px solid var(--ink);
  border-bottom: 1.5px solid var(--ink);
  background: var(--paper);
  color: var(--ink);
  font-size: 11px;
  font-weight: 500;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.seg-btn.is-active,
.seg-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.toggle-grid {
  display: grid;
  gap: 8px;
}

.toggle-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 9px 12px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 11.5px;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.toggle-box.is-on {
  background: var(--ink);
  color: var(--paper);
}

.toggle-state {
  font-size: 10.5px;
  font-weight: 600;
}

.export-footer {
  padding-top: 14px;
  border-top: 1px solid var(--rule);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn-download {
  width: 100%;
  padding: 12px 16px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: var(--paper);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.btn-download:hover {
  background: var(--paper);
  color: var(--ink);
}

.btn-download:active,
.btn-attach:active {
  transform: translateY(1px);
}

.btn-attach {
  width: 100%;
  padding: 10px 16px;
  border: 1.5px solid var(--ink);
  border-radius: 2px;
  background: var(--paper);
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  transition:
    background 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.btn-attach:hover {
  background: var(--ink);
  color: var(--paper);
}

.export-tip {
  font-size: 11px;
  color: var(--muted-ink);
  line-height: 1.5;
}

@media (max-width: 960px) {
  .studio-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .sample-group {
    margin-left: 0;
  }
}

@media (max-width: 900px) {
  .section-block {
    padding: 48px 20px;
  }
  .controls-panel {
    padding: 18px;
  }
}
</style>
