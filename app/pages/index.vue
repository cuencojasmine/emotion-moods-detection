<!-- app/pages/index.vue -->
<template>
  <v-main style="background: var(--sage-bg); min-height: 100vh;">

    <!-- ── Header ── -->
    <header class="app-header px-6 py-4 d-flex align-center justify-space-between">
      <div class="d-flex align-center" style="gap: 12px;">
        <div class="logo-icon">
          <v-icon size="22" color="white">mdi-emoticon-outline</v-icon>
        </div>
        <div>
          <div style="font-size: 1.1rem; font-weight: 700; color: var(--text-dark); letter-spacing: -0.01em;">
            MoodLens
          </div>
          <div style="font-size: 0.68rem; color: var(--text-soft); letter-spacing: 0.06em; text-transform: uppercase; font-weight: 500;">
            Emotion Detector
          </div>
        </div>
      </div>

      <div
        class="status-chip"
        :class="{ active: isDetecting }"
        :style="{
          background: isDetecting ? '#E8F5E9' : '#F5F5F5',
          color: isDetecting ? '#2E7D32' : '#757575',
        }"
      >
        <span class="status-dot" />
        {{ isDetecting ? 'Live Detection' : 'Standby' }}
      </div>
    </header>

    <!-- ── Main Grid ── -->
    <v-container fluid class="px-6 py-6" style="max-width: 1100px; margin: 0 auto;">
      <v-row :gutter="24">

        <!-- ── Left: Camera column ── -->
        <v-col cols="12" md="6">

          <!-- Camera card -->
          <v-card class="card-surface pa-5 mb-4">
            <div class="section-eyebrow mb-3">Live Feed</div>
            <EmotionCamera
              ref="cameraRef"
              :detecting="isDetecting"
              :load-progress="loadProgress"
              :is-loaded="isLoaded"
              :is-loading="isLoading"
              :camera-error="cameraError"
              @video-ready="onVideoReady"
              @canvas-ready="onCanvasReady"
            />

            <v-alert
              v-if="cameraError"
              type="error"
              variant="tonal"
              class="mt-4"
              density="compact"
              rounded="lg"
            >
              {{ cameraError }}
            </v-alert>

            <v-alert
              v-if="loadError"
              type="warning"
              variant="tonal"
              class="mt-4"
              rounded="lg"
            >
              <div style="font-weight: 600; margin-bottom: 6px;">⚠ Model files not found</div>
              <div style="font-size: 0.8rem; margin-bottom: 10px; opacity: 0.85; white-space: pre-line;">{{ loadError }}</div>
              <div style="font-size: 0.75rem; background: rgba(0,0,0,0.06); border-radius: 8px; padding: 10px 12px;">
                <div style="font-weight: 600; margin-bottom: 6px;">Run in your project root:</div>
                <div style="margin-bottom: 2px;"><strong>Windows (PowerShell):</strong></div>
                <code style="display:block; margin: 2px 0 8px; font-family: monospace;">.\download-models.ps1</code>
                <div style="margin-bottom: 2px;"><strong>Mac / Linux:</strong></div>
                <code style="display:block; margin: 2px 0; font-family: monospace;">bash download-models.sh</code>
              </div>
            </v-alert>
          </v-card>

          <!-- Control buttons -->
          <div class="d-flex mb-4" style="gap: 10px;">
            <v-btn
              v-if="!isDetecting"
              color="primary"
              size="large"
              :disabled="!isLoaded || !!cameraError"
              :loading="isLoading"
              prepend-icon="mdi-play"
              class="flex-grow-1"
              style="font-weight: 600; letter-spacing: 0.02em;"
              @click="startDetection"
            >
              Start Detection
            </v-btn>

            <v-btn
              v-else
              color="error"
              variant="tonal"
              size="large"
              prepend-icon="mdi-stop"
              class="flex-grow-1"
              style="font-weight: 600;"
              @click="stopDetection"
            >
              Stop
            </v-btn>

            <v-btn
              icon="mdi-refresh"
              variant="tonal"
              color="primary"
              size="large"
              :disabled="isDetecting"
              @click="restartCamera"
            />

            <v-btn
              icon="mdi-delete-outline"
              variant="tonal"
              color="grey"
              size="large"
              :disabled="!history.length"
              @click="clearHistory"
            />
          </div>

          <!-- Stats strip — only when detecting -->
          <Transition name="fade-slide">
            <div v-if="isDetecting" class="stats-strip">
              <div class="stat-item">
                <span class="stat-label">FPS</span>
                <span class="stat-value">{{ fps }}</span>
              </div>
              <div class="stat-divider" />
              <div class="stat-item">
                <span class="stat-label">Faces</span>
                <span class="stat-value">{{ faceCount }}</span>
              </div>
              <div class="stat-divider" />
              <div class="stat-item">
                <span class="stat-label">Confidence</span>
                <span class="stat-value">{{ confidencePct }}</span>
              </div>
            </div>
          </Transition>
        </v-col>

        <!-- ── Right: Analysis column ── -->
        <v-col cols="12" md="6">

          <!-- Current mood -->
          <v-card class="card-tinted pa-5 mb-4">
            <div class="section-eyebrow mb-4">Current Mood</div>

            <div v-if="currentResult" class="d-flex flex-column align-center" style="padding: 8px 0 4px;">
              <DominantBadge
                :dominant="currentResult.dominant"
                :score="currentResult.score"
              />
              <p class="mt-3 text-center" style="font-size: 0.83rem; color: var(--text-mid); margin: 12px 0 0;">
                {{ emotionConfig.getMeta(currentResult.dominant).description }}
              </p>
            </div>

            <div v-else class="text-center" style="padding: 28px 0; color: var(--text-soft); font-size: 0.85rem;">
              <v-icon size="40" color="#C8E6C9" style="display:block; margin: 0 auto 10px;">mdi-face-recognition</v-icon>
              Start the camera to detect your mood.
            </div>
          </v-card>

          <!-- Expression breakdown -->
          <v-card class="card-surface pa-5 mb-4">
            <div class="section-eyebrow mb-4">Expression Breakdown</div>

            <EmotionBars
              v-if="currentResult"
              :expressions="currentResult.expressions"
              :dominant="currentResult.dominant"
            />

            <div v-else class="text-center" style="padding: 20px 0; color: var(--text-soft); font-size: 0.85rem;">
              No data yet — start detection to see scores.
            </div>
          </v-card>

          <!-- Mood history -->
          <v-card class="card-surface pa-5">
            <div class="d-flex align-center justify-space-between mb-4">
              <div class="section-eyebrow" style="margin-bottom: 0;">Mood History</div>
              <v-chip size="x-small" color="primary" variant="tonal" style="font-family: 'DM Mono', monospace;">
                {{ history.length }} entries
              </v-chip>
            </div>

            <div style="max-height: 240px; overflow-y: auto; margin: 0 -4px; padding: 0 4px;">
              <EmotionHistory :entries="history" />
            </div>
          </v-card>

        </v-col>
      </v-row>
    </v-container>
  </v-main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useFaceApi } from '~/composables/useFaceApi'
import type { DetectionResult } from '~/composables/useFaceApi'
import { useEmotionConfig } from '~/composables/useEmotionConfig'
import type { HistoryEntry } from '~/components/EmotionHistory.vue'

const { isLoaded, isLoading, loadError, loadProgress, loadModels, detect } = useFaceApi()
const emotionConfig = useEmotionConfig()

const cameraRef = ref<{ setEmotion: (e: string) => void } | null>(null)
const videoEl = ref<HTMLVideoElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)
const stream = ref<MediaStream | null>(null)

const isDetecting = ref(false)
const cameraError = ref<string | null>(null)
const currentResult = ref<DetectionResult | null>(null)
const history = ref<HistoryEntry[]>([])

const fps = ref(0)
const faceCount = ref(0)
const confidencePct = computed(() =>
  currentResult.value ? `${Math.round(currentResult.value.score * 100)}%` : '—'
)

let animFrameId: number | null = null
let lastFrameTime = 0
let frameCount = 0
let fpsInterval: ReturnType<typeof setInterval> | null = null

function onVideoReady(el: HTMLVideoElement) { videoEl.value = el }
function onCanvasReady(el: HTMLCanvasElement) { canvasEl.value = el }

async function startCamera() {
  cameraError.value = null
  try {
    stream.value = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    })
    if (videoEl.value) {
      videoEl.value.srcObject = stream.value
      await videoEl.value.play()
    }
  } catch (err: unknown) {
    const e = err as { name?: string; message?: string }
    cameraError.value =
      e?.name === 'NotAllowedError'
        ? 'Camera permission denied. Please allow camera access and reload.'
        : `Camera error: ${e?.message ?? String(err)}`
  }
}

async function restartCamera() {
  stopDetection()
  stopStream()
  await startCamera()
}

function stopStream() {
  stream.value?.getTracks().forEach((t) => t.stop())
  stream.value = null
}

async function startDetection() {
  if (!isLoaded.value || !videoEl.value) return
  isDetecting.value = true
  frameCount = 0
  lastFrameTime = performance.now()

  fpsInterval = setInterval(() => {
    fps.value = frameCount
    frameCount = 0
  }, 1000)

  loop()
}

function stopDetection() {
  isDetecting.value = false
  if (animFrameId !== null) { cancelAnimationFrame(animFrameId); animFrameId = null }
  if (fpsInterval) { clearInterval(fpsInterval); fpsInterval = null }
  fps.value = 0
  faceCount.value = 0
  clearCanvas()
}

async function loop() {
  if (!isDetecting.value || !videoEl.value) return

  const now = performance.now()
  const elapsed = now - lastFrameTime

  // ~8 fps — slower and more deliberate, reduces jitter on subtle emotions
  if (elapsed >= 125) {
    lastFrameTime = now
    frameCount++

    const result = await detect(videoEl.value)

    if (result) {
      faceCount.value = 1
      currentResult.value = result
      cameraRef.value?.setEmotion(result.dominant)
      drawOverlay(result)
      pushHistory(result)
    } else {
      faceCount.value = 0
      clearCanvas()
    }
  }

  animFrameId = requestAnimationFrame(loop)
}

function drawOverlay(result: DetectionResult) {
  if (!canvasEl.value || !videoEl.value) return
  const video = videoEl.value
  const canvas = canvasEl.value

  canvas.width = video.videoWidth
  canvas.height = video.videoHeight

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const { x, y, width, height } = result.box
  const meta = emotionConfig.getMeta(result.dominant)

  // Face box
  ctx.strokeStyle = meta.color
  ctx.lineWidth = 2.5
  ctx.shadowColor = meta.color
  ctx.shadowBlur = 12
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 8)
  ctx.stroke()

  // Label pill
  const label = `${meta.emoji} ${meta.label}`
  ctx.font = 'bold 13px DM Sans, sans-serif'
  const tw = ctx.measureText(label).width
  const lx = x
  const ly = y > 30 ? y - 28 : y + height + 6

  ctx.shadowBlur = 0
  ctx.fillStyle = meta.color
  ctx.beginPath()
  ctx.roundRect(lx, ly, tw + 18, 24, 6)
  ctx.fill()

  ctx.fillStyle = meta.textColor
  ctx.fillText(label, lx + 9, ly + 16)
}

function clearCanvas() {
  if (!canvasEl.value) return
  canvasEl.value.getContext('2d')?.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height)
}

// History — debounced, only records changes
const HISTORY_DEBOUNCE_MS = 3000
let lastHistoryPush = 0

function pushHistory(result: DetectionResult) {
  const now = Date.now()
  if (now - lastHistoryPush < HISTORY_DEBOUNCE_MS) return
  if (history.value[0]?.label === emotionConfig.getMeta(result.dominant).label) return

  lastHistoryPush = now
  const meta = emotionConfig.getMeta(result.dominant)
  history.value.unshift({
    id: `${now}`,
    emoji: meta.emoji,
    label: meta.label,
    color: meta.color,
    score: result.score,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  })
  if (history.value.length > 30) history.value.pop()
}

function clearHistory() { history.value = [] }

onMounted(async () => {
  await loadModels()
  await startCamera()
})

onBeforeUnmount(() => {
  stopDetection()
  stopStream()
})
</script>

<style scoped>
.app-header {
  background: white;
  border-bottom: 1px solid #dde8dd;
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #618764, #3d5c40);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ── Stats strip ── */
.stats-strip {
  display: flex;
  align-items: center;
  gap: 0;
  background: white;
  border: 1px solid #dde8dd;
  border-radius: 12px;
  padding: 10px 20px;
  margin-top: 4px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  gap: 2px;
}

.stat-label {
  font-family: 'DM Mono', monospace;
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-soft);
}

.stat-value {
  font-family: 'DM Mono', monospace;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-dark);
}

.stat-divider {
  width: 1px;
  height: 28px;
  background: #dde8dd;
  flex-shrink: 0;
}

/* ── Transition ── */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

code {
  font-family: 'DM Mono', monospace;
  font-size: 0.78em;
  background: #eaf2ea;
  padding: 1px 5px;
  border-radius: 4px;
  color: var(--sage-dark);
}
</style>