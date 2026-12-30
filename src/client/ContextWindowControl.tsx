/** Advisor context-window selector: 0 uses the 128K default cap; presets or a custom token count override it; 4,000,000 asks for the full model window. */
import * as React from 'react'
import { useEffect, useState } from 'react'
import { ChevronDownIcon } from './icons.tsx'
import type { AdvisorKey } from './locales.ts'

export const ADVISOR_CONTEXT_PRESETS = [16384, 32768, 65536, 131072, 262144, 524288, 1048576] as const
/** Explicit request for the selected model's full context window. */
export const FULL_MODEL_CONTEXT_WINDOW = 4_000_000
export const MIN_ADVISOR_CONTEXT_WINDOW = 4096
export const MAX_ADVISOR_CONTEXT_WINDOW = 4_000_000

type T = (key: AdvisorKey, params?: Record<string, unknown>) => string

export interface ContextWindowControlProps {
  /** Stored override in tokens; 0 or undefined means the 128K default cap. */
  value?: number
  disabled?: boolean
  onSave: (value: number) => void | Promise<void>
  t: T
  /** Prefix for data-testid attributes (select, input, apply). */
  testId: string
}

export function formatContextWindow(tokens: number): string {
  if (tokens >= 1048576 && tokens % 1048576 === 0) return `${tokens / 1048576}M`
  if (tokens >= 1024 && tokens % 1024 === 0) return `${tokens / 1024}K`
  return String(tokens)
}

export function ContextWindowControl({ value, disabled, onSave, t, testId }: ContextWindowControlProps) {
  const normalized = typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.trunc(value) : 0
  const isCustom = normalized > 0 && !(ADVISOR_CONTEXT_PRESETS as readonly number[]).includes(normalized) && normalized !== FULL_MODEL_CONTEXT_WINDOW
  const [customMode, setCustomMode] = useState(isCustom)
  const [draft, setDraft] = useState(normalized > 0 ? String(normalized) : '131072')
  const [error, setError] = useState<string | null>(null)

  // Saved values may also change externally (another menu, settings reset).
  useEffect(() => {
    const custom = normalized > 0 && !(ADVISOR_CONTEXT_PRESETS as readonly number[]).includes(normalized) && normalized !== FULL_MODEL_CONTEXT_WINDOW
    setCustomMode(custom)
    setDraft(normalized > 0 ? String(normalized) : '131072')
    setError(null)
  }, [normalized])

  const choose = (raw: string): void => {
    setError(null)
    if (raw === 'custom') {
      setDraft(normalized > 0 ? String(normalized) : '131072')
      setCustomMode(true)
      return
    }
    setCustomMode(false)
    const next = Number(raw)
    if (next !== normalized) void onSave(next)
  }

  const commitCustom = async (): Promise<void> => {
    const raw = draft.trim()
    const next = Number(raw)
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(next) || next < MIN_ADVISOR_CONTEXT_WINDOW || next > MAX_ADVISOR_CONTEXT_WINDOW) {
      setError(t('context.invalid', { min: MIN_ADVISOR_CONTEXT_WINDOW, max: MAX_ADVISOR_CONTEXT_WINDOW }))
      return
    }
    setError(null)
    if (next !== normalized) await onSave(next)
  }

  return (
    <div className="dsh-ma-context-field" data-testid={testId}>
      <div className="dsh-ma-context-row">
        <span className="dsh-ma-select-wrap">
          <select
            className="dsh-ma-select"
            aria-label={t('context.title')}
            value={customMode ? 'custom' : String(normalized)}
            disabled={disabled}
            data-testid={`${testId}-select`}
            onChange={(event: any) => choose(event.target.value)}
          >
            <option value="0">{t('context.auto')}</option>
            <option value={String(FULL_MODEL_CONTEXT_WINDOW)}>{t('context.fullModel')}</option>
            {ADVISOR_CONTEXT_PRESETS.map(tokens => (
              <option key={tokens} value={String(tokens)}>{formatContextWindow(tokens)}</option>
            ))}
            <option value="custom">{t('context.custom')}</option>
          </select>
          <span className="dsh-ma-select-caret"><ChevronDownIcon /></span>
        </span>
        {customMode && (
          <>
            <input
              className="dsh-ma-input dsh-ma-context-input"
              type="number" inputMode="numeric" min={MIN_ADVISOR_CONTEXT_WINDOW} max={MAX_ADVISOR_CONTEXT_WINDOW} step={1}
              value={draft}
              aria-label={t('context.customAria')}
              aria-invalid={error !== null}
              placeholder={t('context.customPlaceholder')}
              disabled={disabled}
              data-testid={`${testId}-input`}
              onChange={(event: any) => { setDraft(event.target.value); if (error) setError(null) }}
              onKeyDown={(event: any) => { if (event.key === 'Enter') { event.preventDefault(); void commitCustom() } }}
            />
            <button
              type="button" className="dsh-ma-btn" disabled={disabled}
              data-testid={`${testId}-apply`}
              onClick={() => { void commitCustom() }}
            >
              {t('context.apply')}
            </button>
          </>
        )}
      </div>
      {error && <div className="dsh-ma-error dsh-ma-context-error" role="alert">{error}</div>}
    </div>
  )
}