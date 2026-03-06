import type { TrackEventInput } from './types'

export async function trackEvent(input: TrackEventInput): Promise<void> {
  await fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}
