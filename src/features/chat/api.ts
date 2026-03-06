import type { AnalysisResult } from './types'
import type { QuizData } from '@/features/quiz/types'
import { ApiError } from '@/lib/errors'

export async function fetchAnalysis(
  messages: string[],
  quizData: QuizData,
): Promise<AnalysisResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, quizData }),
  })

  if (!response.ok) {
    throw new ApiError('Analysis request failed', response.status, '/api/analyze')
  }

  return response.json() as Promise<AnalysisResult>
}
