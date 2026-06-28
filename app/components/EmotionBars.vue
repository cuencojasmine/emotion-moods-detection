<!-- components/EmotionBars.vue -->
<template>
  <div class="emotion-bars">
    <div
      v-for="emotion in orderedEmotions"
      :key="emotion"
      class="emotion-row"
    >
      <div class="emotion-row-header">
        <span class="emotion-bar-label">
          {{ getMeta(emotion).emoji }}&nbsp;&nbsp;{{ getMeta(emotion).label }}
        </span>
        <span class="emotion-bar-value" :style="{ color: isTopEmotion(emotion) ? getMeta(emotion).color : '' }">
          {{ formatPct(expressions[emotion] ?? 0) }}
        </span>
      </div>
      <div class="emotion-bar-track">
        <div
          class="emotion-bar-fill"
          :style="{
            width: pct(expressions[emotion] ?? 0),
            background: barColor(emotion, expressions[emotion] ?? 0),
            opacity: isTopEmotion(emotion) ? 1 : 0.55,
          }"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useEmotionConfig } from '~/composables/useEmotionConfig'

const props = defineProps<{
  expressions: Record<string, number>
  dominant: string
}>()

const { getMeta, getAllEmotions, barColor } = useEmotionConfig()

const orderedEmotions = computed(() =>
  getAllEmotions().slice().sort(
    (a, b) => (props.expressions[b] ?? 0) - (props.expressions[a] ?? 0)
  )
)

function isTopEmotion(emotion: string) {
  return emotion === props.dominant
}

function pct(val: number) {
  return `${Math.round(val * 100)}%`
}

function formatPct(val: number) {
  return `${Math.round(val * 100)}%`
}
</script>

<style scoped>
.emotion-bars {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.emotion-row-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.emotion-bar-label {
  font-family: 'DM Sans', sans-serif;
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--text-dark);
}

.emotion-bar-value {
  font-family: 'DM Mono', monospace;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-soft);
  transition: color 0.4s ease;
}

.emotion-bar-track {
  border-radius: 99px;
  background: #E8F0E8;
  height: 7px;
  overflow: hidden;
}

.emotion-bar-fill {
  height: 100%;
  border-radius: 99px;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1), background 0.5s ease, opacity 0.4s ease;
}
</style>