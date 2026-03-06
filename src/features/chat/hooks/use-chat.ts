'use client'

import { useState, useRef, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useQuizStore } from '@/features/quiz/store'
import { useTrackEvent } from '@/features/events/hooks/use-track-event'
import { EVENT_TYPES } from '@/features/events/types'
import { fetchAnalysis } from '@/features/chat/api'
import type { ChatMessage, AnalysisResult } from '@/features/chat/types'
import { MAX_CHAT_MESSAGES_BEFORE_ANALYSIS } from '@/features/funnel/config/ai-twin.config'
import { ApiError } from '@/lib/errors'

const INTRO_MESSAGE: ChatMessage = {
  id: 'intro',
  role: 'assistant',
  content: "Hi, I'm your AI twin. I'm here to listen without judgment. Can you tell me about the last time you felt stressed? What was happening, and how did it make you feel?",
  createdAt: Date.now(),
}

const BOT_REPLIES: string[] = [
  "Thank you for sharing that. I can hear how much that affected you. What was going through your mind in that moment?",
  "That sounds really difficult. How long have you been carrying this?",
  "I appreciate you opening up. What do you think is the root of this feeling?",
  "You're doing great by reflecting on this. How does your body feel when you think about it now?",
  "This is important insight. Is there anything you wish someone understood about what you're going through?",
]

type UseChatResult = {
  messages: ChatMessage[]
  isAnalyzing: boolean
  analysisResult: AnalysisResult | null
  isAnalysisOpen: boolean
  sendMessage: (content: string) => Promise<void>
  closeAnalysis: () => void
}

export function useChat(): UseChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([INTRO_MESSAGE])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false)
  const userMessageCountRef = useRef(0)
  const lastMessageAtRef = useRef(Date.now())

  const { quizData } = useQuizStore()
  const { track } = useTrackEvent()

  const sendMessage = useCallback(async (content: string): Promise<void> => {
    const trimmedContent = content.trim()
    if (!trimmedContent) return

    const timeSincePrevious = Date.now() - lastMessageAtRef.current
    lastMessageAtRef.current = Date.now()
    userMessageCountRef.current += 1
    const messageCount = userMessageCountRef.current

    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: trimmedContent,
      createdAt: Date.now(),
    }

    setMessages((prev) => [...prev, userMessage])

    track(EVENT_TYPES.MESSAGE_SENT, {
      messageCount,
      messageLength: trimmedContent.length,
      timeSincePrevious,
    })

    if (messageCount < MAX_CHAT_MESSAGES_BEFORE_ANALYSIS) {
      const replyIndex = Math.min(messageCount - 1, BOT_REPLIES.length - 1)
      const botMessage: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: BOT_REPLIES[replyIndex],
        createdAt: Date.now(),
      }
      setMessages((prev) => [...prev, botMessage])
      return
    }

    setIsAnalyzing(true)

    try {
      const userMessages = [...messages, userMessage]
        .filter((m) => m.role === 'user')
        .map((m) => m.content)

      const result = await fetchAnalysis(userMessages, quizData)

      setAnalysisResult(result)
      setIsAnalysisOpen(true)
      track(EVENT_TYPES.ANALYSIS_SHOWN, {
        stressors: result.stressors,
        emotionalTone: result.emotionalTone,
        intensity: result.intensity,
      })
    } catch (err) {
      if (err instanceof ApiError) {
        const botMessage: ChatMessage = {
          id: uuidv4(),
          role: 'assistant',
          content: "I'm taking a moment to process everything you've shared. You've opened up beautifully.",
          createdAt: Date.now(),
        }
        setMessages((prev) => [...prev, botMessage])
      }
    } finally {
      setIsAnalyzing(false)
    }
  }, [messages, quizData, track])

  function closeAnalysis(): void {
    setIsAnalysisOpen(false)
    track(EVENT_TYPES.ANALYSIS_DISMISSED, {
      readDuration: Date.now() - lastMessageAtRef.current,
    })
  }

  return { messages, isAnalyzing, analysisResult, isAnalysisOpen, sendMessage, closeAnalysis }
}
