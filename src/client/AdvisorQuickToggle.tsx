/** Composer trigger for a compact menu of advisor shortcuts and usage stats. */
import * as React from 'react'
import { createPortal } from 'react-dom'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ADVISOR_CSS } from './styles.ts'
import { ChevronDownIcon } from './icons.tsx'
import {
 advisorSelectionActive,
 nextAdvisorToggleSelection,
 selectionForSession,
 type ActivityFeed,
 type AdvisorConfig,
 type AdvisorStats,
 type ConfigFormLike,
} from './model.ts'
import type { AdvisorKey } from './locales.ts'

export interface AdvisorQuickToggleProps {
 form: ConfigFormLike<AdvisorConfig>
 feed: ActivityFeed
 sessionId?: string
 t: (key: AdvisorKey, params?: Record<string, unknown>) => string
}

const REVIEW_INTERVALS = [5,10,20,50]
const MAX_MENU_WIDTH =296

function formatPercent(ratio: number | undefined): string {
 if (ratio === undefined || !Number.isFinite(ratio)) return '—'
 const rounded = Math.round(ratio *1000) /10
 return `${rounded}%`
}

function formatTokens(value: number | undefined): string {
 if (value === undefined || !Number.isFinite(value)) return '—'
 if (value >=1_000_000) return `${(value /1_000_000).toFixed(1).replace(/\.0$/, '')}M`
 if (value >=1_000) return `${(value /1_000).toFixed(1).replace(/\.0$/, '')}K`
 return String(Math.round(value))
}

export function AdvisorQuickToggle({ form, feed, sessionId, t }: AdvisorQuickToggleProps) {
 const subscribeForm = useCallback((listener: () => void) => form.subscribe(listener), [form])
 const getFormSnapshot = useCallback(() => form.getSnapshot(), [form])
 const formSnapshot = useSyncExternalStore(subscribeForm, getFormSnapshot, getFormSnapshot)
 const subscribeFeed = useCallback((listener: () => void) => feed.subscribe(listener), [feed])
 const getFeedSnapshot = useCallback(() => feed.getSnapshot(), [feed])
 const feedSnapshot = useSyncExternalStore(subscribeFeed, getFeedSnapshot, getFeedSnapshot)
 const [open, setOpen] = useState(false)
 const [position, setPosition] = useState<{ left: number; bottom: number; maxHeight: number; width: number } | null>(null)
 const [busy, setBusy] = useState<string | null>(null)
 const [failed, setFailed] = useState(false)
 const rootRef = useRef<HTMLSpanElement | null>(null)
 const buttonRef = useRef<HTMLButtonElement | null>(null)
 const popRef = useRef<HTMLDivElement | null>(null)

 useEffect(() => {
 if (!open) return undefined
 if (typeof document === 'undefined' || typeof window === 'undefined') return undefined
 const onPointerDown = (event: any): void => {
 const target = event?.target as Node | null
 if ((rootRef.current && target && rootRef.current.contains(target)) || (popRef.current && target && popRef.current.contains(target))) return
 setOpen(false)
 }
 const onKeyDown = (event: any): void => {
 if (event?.key !== 'Escape') return
 event.preventDefault?.()
 setOpen(false)
 buttonRef.current?.focus?.()
 }
 const onResize = (): void => setOpen(false)
 const onScroll = (event: any): void => {
 const target = event?.target as Node | null
 if ((rootRef.current && target && rootRef.current.contains(target)) || (popRef.current && target && popRef.current.contains(target))) return
 setOpen(false)
 }
 document.addEventListener('mousedown', onPointerDown)
 document.addEventListener('keydown', onKeyDown)
 window.addEventListener('resize', onResize)
 window.addEventListener('scroll', onScroll, true)
 return () => {
 document.removeEventListener('mousedown', onPointerDown)
 document.removeEventListener('keydown', onKeyDown)
 window.removeEventListener('resize', onResize)
 window.removeEventListener('scroll', onScroll, true)
 }
 }, [open])

 const config = formSnapshot.value
 if (!sessionId || !config || config.enabled !== true || formSnapshot.status !== 'ready') return null

 const selection = selectionForSession(config, sessionId)
 const active = advisorSelectionActive(selection)
 const mode = config.mode === 'proactive' ? 'proactive' : 'tool'
 const showUsage = config.showUsage !== false
 const locked = busy !== null || !formSnapshot.writable
 const stats: AdvisorStats | undefined = feedSnapshot.stats[sessionId]
 const promptTokens = stats ? stats.inputTokens + stats.cacheReadTokens + stats.cacheWriteTokens :0
 const cacheHitRate = stats && promptTokens >0 ? stats.cacheReadTokens / promptTokens : undefined
 const contextWindow = stats?.contextWindow
 const contextUsed = stats?.contextUsedTokens
 const contextPercent = typeof contextWindow === 'number' && contextWindow >0 && typeof contextUsed === 'number'
 ? Math.max(0, Math.min(1, contextUsed / contextWindow))
 : undefined
 const hasUsage = Boolean(stats && stats.calls >0)
 const hasStats = hasUsage || contextPercent !== undefined
 const currentSteps = Number.isSafeInteger(config.reviewEverySteps) && config.reviewEverySteps >0 ? config.reviewEverySteps :10
 const stepOptions = Array.from(new Set([...REVIEW_INTERVALS, currentSteps])).sort((left, right) => left - right)
 const modelLabel = stats?.model || (selection.followMain ? t('quick.modelFollowMain') : selection.model || t('quick.modelNone'))
 const modelTitle = stats?.model ? (stats.provider ? `${stats.provider} / ${stats.model}` : stats.model) : modelLabel
 const stateHint = active ? t('quick.on') : t('quick.off')

 const openMenu = (): void => {
 const rect = buttonRef.current?.getBoundingClientRect?.()
 if (rect) {
 const viewportWidth = typeof window !== 'undefined' ? window.innerWidth :1280
 const viewportHeight = typeof window !== 'undefined' ? window.innerHeight :800
 const width = Math.max(240, Math.min(MAX_MENU_WIDTH, viewportWidth -16))
 setPosition({
 left: Math.max(8, Math.min(rect.left, viewportWidth - width -8)),
 bottom: Math.max(8, viewportHeight - rect.top +8),
 maxHeight: Math.max(160, rect.top -16),
 width,
 })
 }
 setFailed(false)
 setOpen(true)
 }

 const run = async (key: string, work: () => Promise<boolean>): Promise<void> => {
 if (locked) return
 setBusy(key)
 setFailed(false)
 try {
 const accepted = await work()
 if (!accepted) setFailed(true)
 } catch {
 setFailed(true)
 } finally {
 setBusy(null)
 }
 }

 const toggleSession = (): void => {
 void run('session', () => {
 const next = nextAdvisorToggleSelection(config, selection)
 return form.mutate([{ op: 'set', path: ['sessions', sessionId], value: next }])
 })
 }

 const chooseMode = (next: 'tool' | 'proactive'): void => {
 if (next === mode) return
 void run('mode', () => form.set('mode', next))
 }

 const chooseSteps = (raw: string): void => {
 const next = Number(raw)
 if (!Number.isSafeInteger(next) || next <1 || next >1000 || next === currentSteps) return
 void run('steps', () => form.set('reviewEverySteps', next))
 }

 const toggleShowUsage = (): void => {
 void run('showUsage', () => form.set('showUsage', !showUsage))
 }

 return (
 <span ref={rootRef} className="dsh-ma-root dsh-ma-quick-wrap">
 <style>{ADVISOR_CSS}</style>
 <button
 ref={buttonRef}
 type="button"
 className={`dsh-ma-quick-toggle${active ? ' is-on' : ''}`}
 aria-haspopup="dialog"
 aria-expanded={open}
 aria-label={`${t('quick.label')}：${stateHint}`}
 title={stateHint}
 data-testid="advisor-quick-toggle"
 data-state={active ? 'on' : 'off'}
 data-open={open ? 'true' : 'false'}
 onClick={() => { if (open) setOpen(false); else openMenu() }}
 >
 <span className="dsh-ma-quick-label">{t('quick.label')}</span>
 <ChevronDownIcon size={12} className="dsh-ma-quick-chev" />
 </button>
 {open && typeof document !== 'undefined' && createPortal(
 <div
 ref={popRef}
 className="dsh-ma-root dsh-ma-quick-pop"
 role="dialog"
 aria-label={t('quick.menuAria')}
 data-testid="advisor-quick-menu"
 style={position ? { left: position.left, bottom: position.bottom, maxHeight: position.maxHeight, width: position.width } : undefined}
 >
 <div className="dsh-ma-quick-head">
 <span className="dsh-ma-quick-title">{t('quick.menuTitle')}</span>
 <span className="dsh-ma-quick-model" title={modelTitle}>{t('quick.modelLabel')} · {modelLabel}</span>
 </div>
 {feedSnapshot.update && feedSnapshot.update.hasUpdate && (
 <div className="dsh-ma-quick-update" data-testid="advisor-quick-update">
 <span>{t('quick.updateAvailable', { version: feedSnapshot.update.latestVersion, current: feedSnapshot.update.currentVersion })}</span>
 </div>
 )}
 <div className="dsh-ma-quick-row">
 <div className="dsh-ma-quick-row-copy">
 <span className="dsh-ma-quick-row-title">{t('quick.sessionTitle')}</span>
 <span className="dsh-ma-quick-row-sub">{active ? t('quick.sessionDescOn') : t('quick.sessionDescOff')}</span>
 </div>
 <button
 type="button" role="switch" aria-checked={active}
 aria-label={t('quick.sessionTitle')}
 className="dsh-ma-switch"
 disabled={locked}
 data-testid="advisor-quick-switch"
 onClick={toggleSession}
 />
 </div>
 <div className="dsh-ma-quick-field">
 <div className="dsh-ma-quick-field-head">
 <span className="dsh-ma-quick-row-title">{t('quick.reviewModeTitle')}</span>
 <span className="dsh-ma-quick-scope">{t('quick.globalHint')}</span>
 </div>
 <div className="dsh-ma-quick-seg" role="group" aria-label={t('quick.reviewModeTitle')}>
 <button
 type="button" role="radio" aria-checked={mode === 'tool'}
 className={`dsh-ma-quick-seg-btn${mode === 'tool' ? ' is-active' : ''}`}
 disabled={locked}
 data-testid="advisor-quick-mode-tool"
 onClick={() => chooseMode('tool')}
 >{t('quick.modeTool')}</button>
 <button
 type="button" role="radio" aria-checked={mode === 'proactive'}
 className={`dsh-ma-quick-seg-btn${mode === 'proactive' ? ' is-active' : ''}`}
 disabled={locked}
 data-testid="advisor-quick-mode-proactive"
 onClick={() => chooseMode('proactive')}
 >{t('quick.modeProactive')}</button>
 </div>
 </div>
 {mode === 'proactive' && (
 <div className="dsh-ma-quick-field">
 <div className="dsh-ma-quick-field-head">
 <span className="dsh-ma-quick-row-title">{t('quick.reviewInterval')}</span>
 <span className="dsh-ma-quick-scope">{t('quick.globalHint')}</span>
 </div>
 <span className="dsh-ma-select-wrap dsh-ma-quick-select-wrap">
 <select
 className="dsh-ma-select dsh-ma-quick-select"
 aria-label={t('quick.reviewInterval')}
 value={currentSteps}
 disabled={locked}
 data-testid="advisor-quick-interval"
 onChange={(event: any) => chooseSteps(event.target.value)}
 >
 {stepOptions.map((steps) => (
 <option key={steps} value={steps}>{t('quick.stepsOption', { count: steps })}</option>
 ))}
 </select>
 <span className="dsh-ma-select-caret"><ChevronDownIcon size={12} /></span>
 </span>
 </div>
 )}
 <div className="dsh-ma-quick-row dsh-ma-quick-usage-row">
 <div className="dsh-ma-quick-row-copy">
 <span className="dsh-ma-quick-row-title">{t('quick.showUsageTitle')}</span>
 <span className="dsh-ma-quick-row-sub">{t('quick.showUsageDesc')}</span>
 </div>
 <button
 type="button" role="switch" aria-checked={showUsage}
 aria-label={t('quick.showUsageTitle')}
 className="dsh-ma-switch"
 disabled={locked}
 data-testid="advisor-quick-show-usage"
 onClick={toggleShowUsage}
 />
 </div>
 {showUsage && (
 <div className="dsh-ma-quick-stats" data-testid="advisor-quick-stats">
 <div className="dsh-ma-quick-stats-head">
 <span className="dsh-ma-quick-stats-title">{t('quick.statsTitle')}</span>
 {hasUsage && <span className="dsh-ma-quick-stats-calls">{t('quick.statsCalls', { count: stats?.calls ??0 })}</span>}
 </div>
 <div className="dsh-ma-quick-stat">
 <span className="dsh-ma-quick-stat-label">{t('quick.cacheHit')}</span>
 <span className="dsh-ma-quick-stat-value" data-testid="advisor-quick-cache-hit">{formatPercent(cacheHitRate)}</span>
 </div>
 <div className="dsh-ma-quick-stat">
 <span className="dsh-ma-quick-stat-label">{t('quick.contextUsage')}</span>
 <span className="dsh-ma-quick-stat-value" data-testid="advisor-quick-context-usage">{formatPercent(contextPercent)}</span>
 </div>
 {contextPercent !== undefined && (
 <div className="dsh-ma-quick-stat-note">
 {t('quick.contextNote', { used: formatTokens(contextUsed), window: formatTokens(contextWindow) })}
 </div>
 )}
 {!hasStats && <div className="dsh-ma-quick-empty">{t('quick.noStats')}</div>}
 </div>
 )}
 {failed && <div className="dsh-ma-quick-error" role="alert">{t('quick.saveFailed')}</div>}
 </div>,
 document.body
 )}
 </span>
 )
}