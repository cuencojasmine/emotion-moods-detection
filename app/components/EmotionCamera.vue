<!-- components/EmotionCamera.vue -->
<template>
  <div class="camera-wrapper" :style="wrapperStyle">
    <!-- Aura ring -->
    <div
      class="aura-ring"
      :class="{ active: detecting }"
      :style="auraStyle"
    />

    <!-- Video -->
    <video
      ref="videoRef"
      class="video-feed"
      autoplay
      muted
      playsinline
    />

    <!-- Canvas overlay (face box + landmarks) -->
    <canvas ref="canvasRef" class="overlay-canvas" />

    <!-- Model loading overlay -->
    <Transition name="fade">
      <div v-if="showOverlay" class="model-loading-overlay">
        <v-progress-circular
          :model-value="loadProgress"
          :indeterminate="loadProgress === 0"
          color="#C8E6C9"
          size="52"
          width="3"
        />
        <span class="model-loading-text">{{ overlayMessage }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import type { DetectionResult } from '~/composables/useFaceApi'
import { useEmotionConfig } from '~/composables/useEmotionConfig'

const props = defineProps<{
  detecting: boolean
  loadProgress: number
  isLoaded: boolean
  isLoading: boolean
  cameraError: string | null
}>()

const emit = defineEmits<{
  (e: 'detection', result: DetectionResult | null): void
  (e: 'video-ready', el: HTMLVideoElement): void
  (e: 'canvas-ready', el: HTMLCanvasElement): void
}>()

// Track current dominant emotion for the aura
const currentEmotion = ref('neutral')
const { getMeta } = useEmotionConfig()

const videoRef = ref<HTMLVideoElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const showOverlay = computed(
  () => props.isLoading || (!props.isLoaded && !props.cameraError)
)

const overlayMessage = computed(() => {
  if (props.isLoading) {
    if (props.loadProgress < 40) return 'Loading face detector…'
    if (props.loadProgress < 80) return 'Loading expression model…'
    if (props.loadProgress < 100) return 'Loading landmarks…'
    return 'Almost ready…'
  }
  return 'Initialising…'
})

const auraStyle = computed(() => {
  const meta = getMeta(currentEmotion.value)
  return {
    boxShadow: `0 0 0 4px ${meta.color}44, 0 0 32px 8px ${meta.color}33`,
    borderColor: meta.color,
  }
})

// Wrapper sizing matches video aspect ratio
const wrapperStyle = computed(() => ({
  width: '100%',
  maxWidth: '480px',
  aspectRatio: '4 / 3',
}))

// Expose a method so the parent can update the dominant emotion
function setEmotion(emotion: string) {
  currentEmotion.value = emotion
}

defineExpose({ setEmotion, videoRef, canvasRef })

onMounted(() => {
  if (videoRef.value) emit('video-ready', videoRef.value)
  if (canvasRef.value) emit('canvas-ready', canvasRef.value)
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>