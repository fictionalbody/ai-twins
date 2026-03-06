export type MessageRole = 'user' | 'assistant'

export type ChatMessage = {
  id: string
  role: MessageRole
  content: string
  createdAt: number
}

export type AnalysisResult = {
  stressors: string[]
  emotionalTone: string
  keyThemes: string[]
  recommendation: string
  intensity: 'low' | 'moderate' | 'high'
}

const INTENSITY_COLORS: Record<AnalysisResult['intensity'], string> = {
  low: 'text-emerald-400',
  moderate: 'text-amber-400',
  high: 'text-rose-400',
}

export { INTENSITY_COLORS }
