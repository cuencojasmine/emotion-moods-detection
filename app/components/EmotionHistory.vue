<!-- components/EmotionHistory.vue -->
<template>
  <div>
    <p v-if="!entries.length" class="text-center text-sm" style="color: var(--text-soft); padding: 16px 0;">
      Emotion history will appear here once detection starts.
    </p>

    <TransitionGroup name="history" tag="div">
      <div
        v-for="entry in entries"
        :key="entry.id"
        class="history-entry"
      >
        <span class="history-emoji">{{ entry.emoji }}</span>
        <span style="font-size: 0.84rem; color: var(--text-dark); font-weight: 500;">
          {{ entry.label }}
        </span>
        <span
          class="history-bar"
          :style="{
            flex: 1,
            height: '4px',
            borderRadius: '99px',
            background: entry.color,
            opacity: entry.score,
            marginLeft: '4px',
          }"
        />
        <span class="history-time">{{ entry.time }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface HistoryEntry {
  id: string
  emoji: string
  label: string
  color: string
  score: number
  time: string
}

defineProps<{
  entries: HistoryEntry[]
}>()
</script>

<style scoped>
.history-enter-active {
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}
.history-enter-from {
  opacity: 0;
  transform: translateX(-12px);
}
</style>