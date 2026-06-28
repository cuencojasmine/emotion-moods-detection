// composables/useEmotionConfig.ts
/**
 * Maps each emotion label to display metadata.
 */

export interface EmotionMeta {
  label: string
  emoji: string
  color: string       // hex for the aura ring & bar
  textColor: string   // for badge text
  bgColor: string     // for badge background
  description: string
}

const EMOTION_MAP: Record<string, EmotionMeta> = {
  happy: {
    label: 'Happy',
    emoji: '😄',
    color: '#F4C542',
    textColor: '#5C4400',
    bgColor: '#FFF8DC',
    description: 'Positive energy detected',
  },
  sad: {
    label: 'Sad',
    emoji: '😔',
    color: '#5B8DB8',
    textColor: '#0D2137',
    bgColor: '#EBF4FB',
    description: 'Melancholy vibes',
  },
  angry: {
    label: 'Angry',
    emoji: '😠',
    color: '#C0392B',
    textColor: '#4A0000',
    bgColor: '#FDEDEC',
    description: 'High intensity detected',
  },
  fearful: {
    label: 'Fearful',
    emoji: '😨',
    color: '#8E44AD',
    textColor: '#2C0A40',
    bgColor: '#F5EEF8',
    description: 'Anxiety detected',
  },
  disgusted: {
    label: 'Disgusted',
    emoji: '🤢',
    color: '#27AE60',
    textColor: '#0A3A1A',
    bgColor: '#EAFAF1',
    description: 'Aversion signal',
  },
  surprised: {
    label: 'Surprised',
    emoji: '😲',
    color: '#E67E22',
    textColor: '#4A1F00',
    bgColor: '#FEF9E7',
    description: 'Unexpected stimulus',
  },
  neutral: {
    label: 'Neutral',
    emoji: '😐',
    color: '#618764',
    textColor: '#1B2E1C',
    bgColor: '#F0F7F0',
    description: 'Calm and composed',
  },
}

export function useEmotionConfig() {
  function getMeta(emotion: string): EmotionMeta {
    return EMOTION_MAP[emotion] ?? EMOTION_MAP['neutral'] as EmotionMeta
  }

  function getAllEmotions(): string[] {
    return Object.keys(EMOTION_MAP)
  }

  /**
   * Given a 0–1 score, return a color for the bar fill
   * blended between sage-mist and the emotion color.
   */
  function barColor(emotion: string, _score: number): string {
    return getMeta(emotion).color
  }

  return { getMeta, getAllEmotions, barColor, EMOTION_MAP }
}