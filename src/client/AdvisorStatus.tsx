/** Composer status strip: a proactive review is running, took long, or quietly settled. */
import * as React from 'react'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { CheckIcon, CloseIcon, SparkleIcon } from './icons.tsx'
import { ADVISOR_LIMIT_HINT_MS, formatDuration, type ActivityFeed, type Notice } from './model.ts'
import { ADVISOR_CSS } from './styles.ts'
import type { AdvisorKey } from './locales.ts'

export interface AdvisorStatusProps {
  sessionId: string
  feed: ActivityFeed
  t: (key: AdvisorKey, params?: Record<string, unknown>) => string
}

function noticeText(notice: Notice, t: AdvisorStatusProps['t']): string {
  if (notice.outcome === 'no_concerns') return t('status.noConcerns')
  if (notice.outcome === 'timed_out') return t('status.timedOut')
  if (notice.outcome === 'model_unavailable') return t('status.modelUnavailable')
  if (notice.outcome === 'cancelled') return t('status.cancelled')
  return t('status.failed')
}

export function AdvisorStatus({ sessionId, feed, t }: AdvisorStatusProps) {
  const subscribe = useCallback((listener: () => void) => feed.subscribe(listener), [feed])
  const getSnapshot = useCallback(() => feed.getSnapshot(), [feed])
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const activity = snapshot.activities[sessionId]
  const notice = !activity && snapshot.notice?.sessionId === sessionId ? snapshot.notice : undefined
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!activity) return undefined
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [activity?.id])

  if (!activity && !notice) return <div className="dsh-ma-dock" data-testid="advisor-status-dock" />
  if (activity) {
    const elapsed = Math.max(0, now - activity.startedAt)
    const slow = elapsed >= ADVISOR_LIMIT_HINT_MS
    const detail = slow
      ? (activity.reasoningEffort ? t('status.slowEffort', { effort: activity.reasoningEffort }) : t('status.slow'))
      : t('status.elapsed', { duration: formatDuration(elapsed) })
    return (
      <div className="dsh-ma-root dsh-ma-dock" data-testid="advisor-status-dock">
        <style>{ADVISOR_CSS}</style>
        <div
          className={`dsh-ma-status${slow ? ' is-slow' : ''}`}
          role="status" aria-live="polite" data-testid="advisor-status-strip" data-state="running"
          data-step-count={activity.steps}
        >
          <span className="dsh-ma-status-icon"><span className="dsh-ma-spinner" /></span>
          <span className="dsh-ma-status-text">{activity.kind === 'final' ? t('tool.review') : t('status.reviewing')}</span>
          <span className="dsh-ma-status-detail" data-testid="advisor-status-detail">{detail}</span>
        </div>
      </div>
    )
  }
  const noticeFinal = notice!
  const isError = !['no_concerns'].includes(noticeFinal.outcome)
  return (
    <div className="dsh-ma-root dsh-ma-dock" data-testid="advisor-status-dock">
      <style>{ADVISOR_CSS}</style>
      <div
        className={`dsh-ma-status is-notice${isError ? ' is-error' : ''}`}
        role="status" aria-live="polite" data-testid="advisor-status-strip"
        data-state="notice" data-outcome={noticeFinal.outcome}
      >
        <span className="dsh-ma-status-icon">{isError ? <SparkleIcon size={13} /> : <CheckIcon size={13} />}</span>
        <span className="dsh-ma-status-detail" style={{ color: 'inherit' }}>{noticeText(noticeFinal, t)}</span>
        <button type="button" className="dsh-ma-dismiss" aria-label={t('menu.close')} onClick={() => feed.clearNotice(noticeFinal.seq)}>
          <CloseIcon size={10} />
        </button>
      </div>
    </div>
  )
}
