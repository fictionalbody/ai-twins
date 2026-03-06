import type { QuizData, Personality, TherapyStyle, PrimaryGoal, CurrentMood } from '@/features/quiz/types'

type PersonalFeedback = {
  emoji: string
  headline: string
  description: string
  traits: string[]
}

const PERSONALITY_LABELS: Record<Personality, string> = {
  supportive: 'Supportive',
  analytical: 'Analytical',
  motivational: 'Motivational',
  empathetic: 'Empathetic',
}

const THERAPY_LABELS: Record<TherapyStyle, string> = {
  cbt: 'CBT',
  mindfulness: 'Mindfulness',
  'solution-focused': 'Solution-Focused',
  somatic: 'Somatic',
}

const PERSONALITY_TRAITS: Record<Personality, string[]> = {
  supportive: [
    'Always validates your feelings first',
    'Gently challenges negative self-talk',
    'Celebrates every small win with you',
  ],
  analytical: [
    'Helps you spot recurring thought patterns',
    'Breaks big problems into clear steps',
    'Tracks your progress with data',
  ],
  motivational: [
    'Turns insight into immediate action',
    'Keeps you accountable between sessions',
    'Reignites your sense of purpose',
  ],
  empathetic: [
    'Makes you feel truly heard',
    'Connects emotions to deeper needs',
    'Creates a judgment-free space',
  ],
}

const GOAL_DESCRIPTIONS: Record<PrimaryGoal, string> = {
  'manage-stress': 'reduce stress and find calm in daily life',
  'relationships': 'build deeper, more meaningful connections',
  'confidence': 'unlock your full potential and self-worth',
  'anxiety': 'quiet the anxious mind and feel free again',
}

export function generatePersonalFeedback(quizData: QuizData): PersonalFeedback {
  const personality = quizData.personality ?? 'empathetic'
  const therapy = quizData.therapyStyle ?? 'mindfulness'
  const goal = quizData.goal ?? 'manage-stress'
  const name = quizData.name || 'You'

  const goalDesc = GOAL_DESCRIPTIONS[goal as PrimaryGoal]
  const personalityLabel = PERSONALITY_LABELS[personality as Personality]
  const therapyLabel = THERAPY_LABELS[therapy as TherapyStyle]

  const EMOJI_MAP: Record<Personality, string> = {
    supportive: '🤗',
    analytical: '🧠',
    motivational: '🔥',
    empathetic: '💜',
  }

  return {
    emoji: EMOJI_MAP[personality as Personality],
    headline: `${name}, meet your ${personalityLabel} twin`,
    description: `Based on your answers, we've created a ${personalityLabel} AI twin trained in ${therapyLabel} therapy — perfectly matched to help you ${goalDesc}. You're in the right place.`,
    traits: PERSONALITY_TRAITS[personality as Personality],
  }
}
