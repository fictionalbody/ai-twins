'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Zap } from 'lucide-react'
import { useQuizStore } from '@/features/quiz/store'
import { useTrackEvent } from '@/features/events/hooks/use-track-event'
import { EVENT_TYPES } from '@/features/events/types'

const PLAN_FEATURES = [
  'Unlimited AI twin sessions',
  'Daily mood & progress tracking',
  'Personalized therapy exercises',
  'Crisis support 24/7',
  'Voice message support',
  'Export session summaries',
]

type Props = { funnelSlug: string }

export function PaywallView({ funnelSlug: _ }: Props) {
  const { quizData } = useQuizStore()
  const { track } = useTrackEvent()

  useEffect(() => {
    track(EVENT_TYPES.PAYWALL_VIEW, { source: 'funnel' })
  }, [])

  function handlePlanClick(plan: 'monthly' | 'annual'): void {
    track(EVENT_TYPES.PAYWALL_PLAN_CLICKED, { plan })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-lg flex flex-col gap-8 text-center"
    >
      <div className="flex flex-col gap-3">
        <div className="text-5xl mb-2">🔓</div>
        <h1 className="text-4xl font-bold text-white leading-tight">
          {quizData.name ? `${quizData.name}, unlock` : 'Unlock'} your full potential
        </h1>
        <p className="text-white/60 text-lg">
          Your AI twin is ready. Start your journey today.
        </p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-left flex flex-col gap-3">
        <p className="text-white/50 text-xs uppercase tracking-wider text-center mb-1">
          Everything included
        </p>
        {PLAN_FEATURES.map((feature) => (
          <div key={feature} className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0">
              <Check className="w-3 h-3 text-violet-400" />
            </div>
            <span className="text-white/80 text-sm">{feature}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <button
          onClick={() => handlePlanClick('annual')}
          className="relative flex flex-col gap-1 p-5 rounded-2xl border-2 border-amber-400 bg-amber-400/10 text-left transition-all hover:bg-amber-400/15"
        >
          <Badge className="absolute top-3 right-3 bg-amber-500 text-white text-xs">
            Best value
          </Badge>
          <span className="text-white font-bold text-lg">Annual Plan</span>
          <span className="text-amber-400 font-semibold">$4.99 / month</span>
          <span className="text-white/40 text-sm">Billed $59.99/year · Save 58%</span>
        </button>

        <button
          onClick={() => handlePlanClick('monthly')}
          className="flex flex-col gap-1 p-5 rounded-2xl border border-white/10 bg-white/5 text-left transition-all hover:border-white/30 hover:bg-white/10"
        >
          <span className="text-white font-bold text-lg">Monthly Plan</span>
          <span className="text-white/70 font-semibold">$11.99 / month</span>
          <span className="text-white/40 text-sm">Cancel anytime</span>
        </button>
      </div>

      <Button
        onClick={() => handlePlanClick('annual')}
        className="h-14 text-lg font-semibold rounded-full bg-gradient-to-r from-violet-600 to-amber-500 hover:from-violet-500 hover:to-amber-400 text-white border-0 glow-amber transition-all"
      >
        <Zap className="w-5 h-5 mr-2" />
        Start my journey
      </Button>

      <p className="text-white/20 text-xs">
        7-day free trial · No charge today · Cancel anytime
      </p>
    </motion.div>
  )
}
