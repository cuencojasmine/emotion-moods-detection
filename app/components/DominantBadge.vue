<!-- components/DominantBadge.vue -->
<template>
  <Transition name="badge-swap" mode="out-in">
    <div
      :key="dominant"
      class="dominant-badge"
      :style="{
        background: meta.bgColor,
        color: meta.textColor,
        border: `1.5px solid ${meta.color}55`,
      }"
    >
      <span style="font-size: 1.5rem; line-height: 1;">{{ meta.emoji }}</span>
      <span>{{ meta.label }}</span>
      <span
        style="
          font-size: 0.72rem;
          font-weight: 400;
          opacity: 0.7;
          margin-left: 4px;
          font-family: 'DM Mono', monospace;
        "
      >
        {{ scorePct }}
      </span>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useEmotionConfig } from '~/composables/useEmotionConfig'

const props = defineProps<{
  dominant: string
  score: number
}>()

const { getMeta } = useEmotionConfig()

const meta = computed(() => getMeta(props.dominant))
const scorePct = computed(() => `${Math.round(props.score * 100)}%`)
</script>

<style scoped>
.badge-swap-enter-active,
.badge-swap-leave-active {
  transition: all 0.3s ease;
}
.badge-swap-enter-from {
  opacity: 0;
  transform: translateY(-6px) scale(0.95);
}
.badge-swap-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.95);
}
</style>