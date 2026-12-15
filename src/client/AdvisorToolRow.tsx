/** Native chat row for the zero-argument `advisor` tool call. */
import * as React from 'react'
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { ChevronDownIcon, SparkleIcon } from './icons.tsx'
import { ADVISOR_LIMIT_HINT_MS, formatDuration, selectionForSession, type AdvisorConfig, type ConfigFormLike } from './model.ts'
import { ADVISOR_CSS } from './styles.ts'
import type { AdvisorKey } from './locales.ts'

export interface AdvisorToolRowProps {
  sessionId: string
  form: ConfigFormLike<AdvisorConfig>
  phase: 'preparing' | 'start' | 'result'
  block: any
  t: (key: AdvisorKey, params?: Record<string, unknown>) => string
}

function resultText(block: any): string {
  const content = Array.isArray(block?.content) ? block.content : []
  return content.filter((item: any) => item?.type === 'text' && typeof item.text === 'string').map((item: any) => item.text).join('').trim()
}

export function AdvisorToolRow({ sessionId, form, phase, block, t }: AdvisorToolRowProps) {
  const subscribe = useCallback((listener: () => void) => form.subscribe(listener), [form])
  const getSnapshot = useCallback(() => form.getSnapshot(), [form])
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const selection = selectionForSession(snapshot.value, sessionId)
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const result = phase === 'result'
  const isError = result && block?.isError === true
  const output = useMemo(() => result ? resultText(block) : '', [block, result])
  const callStart = result ? (typeof block?.callTime === 'number' ? block.callTime : Number(block?.time) || now) : (Number(block?.time) || now)
  const completedAt = result ? (Number(block?.time) || now) : now
  const elapsed = Math.max(0, completedAt - callStart)
  const running = !result
  const slow = running && elapsed >= ADVISOR_LIMIT_HINT_MS
  const duration = result ? formatDuration(elapsed) : formatDuration(Math.max(0, now - callStart))

  useEffect(() => {
    if (!running) return undefined
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [running, callStart])

  const waitText = slow
    ? (selection.reasoningEffort ? t('tool.waitSlowEffort', { effort: selection.reasoningEffort }) : t('tool.waitSlow'))
    : t('tool.waitElapsed', { duration })
  const summary = running
    ? `${t('tool.consultRunning')} · ${waitText}`
    : isError
      ? `${t('tool.failed')} · ${duration}`
      : `${t('tool.consultDone')} · ${duration}`
  const canExpand = result && output.length > 0
  const state = running ? 'running' : isError ? 'error' : 'done'
  const bodyText = isError && !output ? (block?.error?.reason || block?.error?.message || t('tool.failed')) : output

  return (
    <div
      className={`dsh-ma-root dsh-ma-tool is-${state}${slow ? ' is-slow' : ''}${open && canExpand ? ' is-open' : ''}`}
      data-testid="advisor-tool-row" data-state={state} data-phase={phase}
    >
      <style>{ADVISOR_CSS}</style>
      <button
        type="button" className="dsh-ma-tool-head" data-testid="advisor-tool-head"
        aria-expanded={canExpand ? open : undefined} aria-label={`${t('tool.consult')}: ${summary}`}
        disabled={!canExpand} onClick={() => { if (canExpand) setOpen(value => !value) }}
      >
        <span className="dsh-ma-tool-icon"><SparkleIcon size={15} /></span>
        <span className="dsh-ma-tool-title">{t('tool.consult')}</span>
        <span className="dsh-ma-tool-summary" data-testid="advisor-tool-summary">{summary}</span>
        {canExpand && <span className="dsh-ma-tool-chev"><ChevronDownIcon size={13} /></span>}
      </button>
      {open && canExpand && (
        <div className="dsh-ma-tool-body" data-testid="advisor-tool-body" role="region" aria-label={t('tool.adviceLabel')}>
          <span className="dsh-ma-tool-label">{t('tool.adviceLabel')}</span>
          {bodyText}
        </div>
      )}
    </div>
  )
}
