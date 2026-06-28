// composables/useFaceApi.ts
/**
 * useFaceApi
 * Handles @vladmandic/face-api model loading and per-frame emotion detection.
 * Models are served from /public/models/ (run download-models.ps1 first).
 */

import { ref } from 'vue'

let faceapi: typeof import('@vladmandic/face-api') | null = null

export interface DetectionResult {
  dominant: string
  score: number
  expressions: Record<string, number>
  box: { x: number; y: number; width: number; height: number }
}

// The 6 files that must exist in /public/models/
const REQUIRED_MODEL_FILES = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_expression_model-weights_manifest.json',
  'face_expression_model-shard1',
  'face_landmark_68_tiny_model-weights_manifest.json',
  'face_landmark_68_tiny_model-shard1',
]

/**
 * Pre-flight check: fetch each manifest and confirm it's valid JSON.
 * Returns an error string if any file is missing or returns HTML (404).
 */
async function checkModelsExist(): Promise<string | null> {
  const manifestFiles = REQUIRED_MODEL_FILES.filter((f) => f.endsWith('.json'))
  for (const file of manifestFiles) {
    try {
      const res = await fetch(`/models/${file}`)
      const text = await res.text()
      if (!res.ok || text.trimStart().startsWith('<')) {
        return (
          `Model file not found: /public/models/${file}\n` +
          `Run the download script first:\n` +
          `  PowerShell: .\\download-models.ps1\n` +
          `  Bash/Mac:   bash download-models.sh`
        )
      }
      // Validate it's actually JSON
      JSON.parse(text)
    } catch {
      return (
        `Could not load /public/models/${file} — ` +
        `run download-models.ps1 (Windows) or download-models.sh (Mac/Linux) first.`
      )
    }
  }
  return null
}

export function useFaceApi() {
  const isLoaded = ref(false)
  const isLoading = ref(false)
  const loadError = ref<string | null>(null)
  const loadProgress = ref(0)

  async function loadModels(): Promise<void> {
    if (isLoaded.value || isLoading.value) return
    isLoading.value = true
    loadError.value = null
    loadProgress.value = 0

    try {
      // Step 1: verify files exist before face-api tries to parse them
      loadProgress.value = 5
      const preflightError = await checkModelsExist()
      if (preflightError) {
        loadError.value = preflightError
        return
      }

      // Step 2: dynamic import — only runs in browser
      loadProgress.value = 10
      faceapi = await import('@vladmandic/face-api')

      const MODEL_URL = '/models'

      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
      loadProgress.value = 40

      await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
      loadProgress.value = 80

      await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL)
      loadProgress.value = 100

      isLoaded.value = true
    } catch (err: unknown) {
      const e = err as { message?: string }
      // Give a friendlier message for the common HTML-instead-of-JSON error
      if (e?.message?.includes('<!DOCTYPE') || e?.message?.includes('not valid JSON')) {
        loadError.value =
          'Model files are missing from /public/models/. ' +
          'Run download-models.ps1 (Windows) or download-models.sh (Mac/Linux) to download them.'
      } else {
        loadError.value = e?.message ?? 'Unknown error loading models.'
      }
      console.error('[@vladmandic/face-api] Model load error:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function detect(
    videoEl: HTMLVideoElement
  ): Promise<DetectionResult | null> {
    if (!faceapi || !isLoaded.value) return null
    if (videoEl.readyState < 2) return null

    // inputSize 416 = more accurate at the cost of slightly more CPU
    // scoreThreshold 0.35 = picks up subtle/low-confidence expressions like sadness
    const options = new faceapi.TinyFaceDetectorOptions({
      inputSize: 416,
      scoreThreshold: 0.35,
    })

    const result = await faceapi
      .detectSingleFace(videoEl, options)
      .withFaceLandmarks(true)
      .withFaceExpressions()

    if (!result) return null

    const expObj = result.expressions as unknown as Record<string, number>

    let dominant = 'neutral'
    let topScore = 0
    for (const [key, val] of Object.entries(expObj)) {
      if (val > topScore) {
        topScore = val
        dominant = key
      }
    }

    const { x, y, width, height } = result.detection.box

    return {
      dominant,
      score: topScore,
      expressions: expObj,
      box: { x, y, width, height },
    }
  }

  return { isLoaded, isLoading, loadError, loadProgress, loadModels, detect }
}