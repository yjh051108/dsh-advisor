/** Composer model-menu entry and side pane for choosing the session's Advisor. */
import * as React from 'react'
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { CheckIcon, ChevronRightIcon, ClockIcon, SparkleIcon } from './icons.tsx'
import {
  findModel,
  promptPresetForSession,
  selectionForSession,
  selectionFollowsMain,
  selectionModelName,
  type AdvisorConfig,
  type AdvisorSelection,
  type CatalogResponse,
  type ConfigFormLike,
  type ModelCatalog,
  type ModelEntry,
  type ProviderGroup,
} from './model.ts'
import { ADVISOR_CSS } from './styles.ts'
import type { AdvisorKey } from './locales.ts'
import { ContextWindowControl } from './ContextWindowControl.tsx'

export interface AdvisorMenuInjected {
  form: ConfigFormLike<AdvisorConfig>
  loadCatalog: () => Promise<CatalogResponse>
}

type T = (key: AdvisorKey, params?: Record<string, unknown>) => string

type CatalogState =
  | { status: 'loading'; catalog?: undefined; error?: undefined }
  | { status: 'ready'; catalog: ModelCatalog; error?: undefined }
  | { status: 'error'; catalog?: undefined; error: string }

function useCatalog(loadCatalog: AdvisorMenuInjected['loadCatalog'], enabled = true) {
  const [state, setState] = useState<CatalogState>({ status: 'loading' })
  const generation = useRef(0)
  useEffect(() => () => { generation.current += 1 }, [])
  const refresh = useCallback(() => {
    if (!enabled) return () => {}
    const id = ++generation.current
    setState({ status: 'loading' })
    void loadCatalog().then((response) => {
      if (generation.current !== id) return
      if (response?.ok && response.value && Array.isArray(response.value.groups)) {
        setState({ status: 'ready', catalog: response.value })
      } else {
        setState({ status: 'error', error: response?.error?.message ?? 'catalog request failed' })
      }
    }, (error: unknown) => {
      if (generation.current === id) setState({ status: 'error', error: error instanceof Error ? error.message : String(error) })
    })
    return () => { if (generation.current === id) generation.current += 1 }
  }, [enabled, loadCatalog])
  useEffect(() => {
    if (!enabled) return undefined
    return refresh()
  }, [enabled, refresh])
  return { state, refresh }
}

export interface AdvisorMenuOptionProps extends AdvisorMenuInjected {
  sessionId?: string
  locked?: boolean
  openPane: (pane: { key: string; title: string }) => void
  t: T
}

/** The `Advisor` row appended after the built-in model and reasoning rows. */
export function AdvisorMenuOption(props: AdvisorMenuOptionProps) {
  const { form, loadCatalog, sessionId, locked, openPane, t } = props
  const subscribe = useCallback((listener: () => void) => form.subscribe(listener), [form])
  const getSnapshot = useCallback(() => form.getSnapshot(), [form])
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const config = snapshot.value
  const { state } = useCatalog(loadCatalog, config?.enabled === true && snapshot.status === 'ready')
  if (!config || config.enabled !== true || snapshot.status !== 'ready') {
    return null
  }
  const selection = selectionForSession(config, sessionId)
  const usable = Boolean(selection.enabled && selection.provider && selection.model)
  const followsMain = selectionFollowsMain(selection)
  const found = findModel(state.catalog, selection)
  const detail = followsMain
    ? t('menu.stateFollowMain')
    : !usable
    ? t('menu.stateNone')
    : state.status === 'ready' && !found
      ? t('menu.stateMissing')
      : selectionModelName(state.catalog, selection) || selection.model
  return (
    <div className="dsh-ma-root">
      <style>{ADVISOR_CSS}</style>
      <button
        type="button" role="menuitem" className="dsh-ma-menu-entry"
        data-model-menu-pane="dsh-advisor"
        data-testid="advisor-menu-entry"
        aria-label={`${t('menu.label')}: ${detail}`}
        aria-haspopup="menu" disabled={locked === true}
        onClick={() => { openPane({ key: 'dsh-advisor', title: t('menu.selectTitle') }) }}
      >
        <span className="dsh-ma-menu-spark"><SparkleIcon size={14} /></span>
        <span className="dsh-ma-menu-label">{t('menu.label')}</span>
        <span className={`dsh-ma-menu-state${usable || followsMain ? ' is-set' : ''}`}>{detail}</span>
        <span className="dsh-ma-menu-chev"><ChevronRightIcon size={14} /></span>
      </button>
    </div>
  )
}

export interface AdvisorMenuPaneProps extends AdvisorMenuInjected {
  sessionId?: string
  locked?: boolean
  dismiss?: () => void
  reportFailure: (message: string) => void
  t: T
}

function groupModels(groups: readonly ProviderGroup[]): { group: ProviderGroup; models: readonly ModelEntry[] }[] {
  return groups.map(group => ({ group, models: group.models })).filter(item => item.models.length > 0)
}

function providerInitials(name: string, id: string): string {
  const source = (name || id || '?').trim()
  const words = source.split(/[\s._/-]+/u).filter(Boolean)
  if (words.length >= 2) return (Array.from(words[0]!)[0]! + Array.from(words[1]!)[0]!).toUpperCase()
  return Array.from(source).slice(0, 2).join('').toUpperCase()
}

interface ResolvedBadge { text: string; tone: 'neutral' | 'info' | 'success' | 'warning' }

/** DSH badges may carry literal text or locale-keyed translations; the pane gets no resolver prop. */
function resolveModelBadge(raw: unknown): ResolvedBadge | undefined {
  if (typeof raw === 'string') return raw.trim() ? { text: raw.trim(), tone: 'neutral' } : undefined
  if (!raw || typeof raw !== 'object') return undefined
  const badge = raw as { text?: unknown; tone?: unknown }
  let text = ''
  if (typeof badge.text === 'string') text = badge.text
  else if (badge.text && typeof badge.text === 'object') {
    const translations = badge.text as Record<string, unknown>
    const rawLang = typeof document !== 'undefined' ? (document.documentElement.lang || navigator.language || 'en') : 'en'
    const lang = rawLang.toLowerCase().replaceAll('_', '-')
    for (const key of [lang, lang.split('-')[0]!, 'en']) {
      const candidate = translations[key]
      if (typeof candidate === 'string' && candidate.trim()) { text = candidate; break }
    }
    if (!text) {
      const fallback = Object.values(translations).find(value => typeof value === 'string' && value.trim())
      if (typeof fallback === 'string') text = fallback
    }
  }
  if (!text.trim()) return undefined
  const tone = badge.tone === 'info' || badge.tone === 'success' || badge.tone === 'warning' ? badge.tone : 'neutral'
  return { text: text.trim(), tone }
}

function PaneHead({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="dsh-ma-pane-head">
      <span className="dsh-ma-pane-icon" aria-hidden="true"><SparkleIcon size={14} /></span>
      <div className="dsh-ma-pane-heading">
        <span className="dsh-ma-pane-title">{title}</span>
        <span className="dsh-ma-pane-hint">{hint}</span>
      </div>
    </div>
  )
}

/** The keyed detail pane opened by the Advisor model-menu row. */
export function AdvisorMenuPane(props: AdvisorMenuPaneProps) {
  const { form, loadCatalog, sessionId, locked, dismiss, reportFailure, t } = props
  const subscribe = useCallback((listener: () => void) => form.subscribe(listener), [form])
  const getSnapshot = useCallback(() => form.getSnapshot(), [form])
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const { state, refresh } = useCatalog(loadCatalog)
  const [busy, setBusy] = useState(false)
  const config = snapshot.value
  const disabled = locked === true || busy || snapshot.status !== 'ready' || !snapshot.writable
  const selection = selectionForSession(config, sessionId)
  const usable = Boolean(selection.enabled && selection.provider && selection.model)
  const followsMain = selectionFollowsMain(selection)
  const groups = useMemo(() => groupModels(state.catalog?.groups ?? []), [state.catalog])

  const saveSelection = useCallback(async (next: AdvisorSelection): Promise<void> => {
    if (disabled) return
    setBusy(true)
    try {
      const ops = sessionId
        ? [{ op: 'set' as const, path: ['sessions', sessionId], value: next }]
        : [{ op: 'set' as const, path: ['defaultAdvisor'], value: next }]
      const accepted = await form.mutate(ops)
      if (!accepted) reportFailure(t('menu.updateFailed'))
    } catch (error) {
      reportFailure(`${t('menu.updateFailed')}: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setBusy(false)
    }
  }, [disabled, form, reportFailure, sessionId, t])

  const savePromptPreset = useCallback(async (presetId: string): Promise<void> => {
    if (disabled || !sessionId) return
    setBusy(true)
    try {
      const accepted = await form.mutate([{ op: 'set', path: ['promptPresetBySession', sessionId], value: presetId }])
      if (!accepted) reportFailure(t('menu.updateFailed'))
    } catch (error) {
      reportFailure(`${t('menu.updateFailed')}: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setBusy(false)
    }
  }, [disabled, form, reportFailure, sessionId, t])

  if (snapshot.status === 'loading' || (snapshot.status === 'ready' && config === undefined)) {
    return (
      <div className="dsh-ma-root dsh-ma-pane" data-testid="advisor-menu-pane">
        <style>{ADVISOR_CSS}</style>
        <PaneHead title={t('menu.selectTitle')} hint={t('menu.selectHint')} />
        <div className="dsh-ma-pane-scroll" aria-busy="true"><div className="dsh-ma-skeleton" /><div className="dsh-ma-skeleton" /><div className="dsh-ma-skeleton" /></div>
      </div>
    )
  }
  if (snapshot.status === 'unavailable' || config === undefined) {
    return (
      <div className="dsh-ma-root dsh-ma-pane" data-testid="advisor-menu-pane">
        <style>{ADVISOR_CSS}</style>
        <PaneHead title={t('menu.selectTitle')} hint={t('menu.selectHint')} />
        <div className="dsh-ma-pane-message is-error">{t('menu.loadFailed')}</div>
      </div>
    )
  }
  if (config.enabled !== true) {
    return (
      <div className="dsh-ma-root dsh-ma-pane" data-testid="advisor-menu-pane">
        <style>{ADVISOR_CSS}</style>
        <PaneHead title={t('menu.selectTitle')} hint={t('menu.stateOff')} />
        <div className="dsh-ma-pane-message">{t('settings.desc')}</div>
      </div>
    )
  }

  const selectedFound = findModel(state.catalog, selection)
  const selectedEffort = selection.reasoningEffort || selectedFound?.model.reasoning?.defaultEffort || ''
  const promptPresets = config.promptPresets ?? {}
  const presetIds = Object.keys(promptPresets)
  const promptOverride = sessionId ? (config.promptPresetBySession?.[sessionId] ?? '') : ''
  const activePreset = promptPresetForSession(config, sessionId)
  const defaultPresetId = config.defaultPromptPreset && promptPresets[config.defaultPromptPreset] ? config.defaultPromptPreset : ''
  const defaultPresetName = defaultPresetId ? (promptPresets[defaultPresetId]!.name || defaultPresetId) : t('menu.promptBuiltin')

  const choose = (next: AdvisorSelection): void => { void saveSelection(next) }

  return (
    <div className="dsh-ma-root dsh-ma-pane" data-testid="advisor-menu-pane" aria-busy={busy}>
      <style>{ADVISOR_CSS}</style>
      <PaneHead title={t('menu.selectTitle')} hint={`${t('menu.selectHint')}${busy ? ` · ${t('menu.saving')}` : ''}`} />

      <div className="dsh-ma-pane-scroll" role="group" aria-label={t('menu.groupAria')}>
        <button
          type="button" role="menuitemradio" aria-checked={!usable && !followsMain}
          className={`dsh-ma-option${!usable && !followsMain ? ' is-selected' : ''}`}
          data-testid="advisor-option-none"
          disabled={disabled}
          onClick={() => { if (usable || followsMain) choose({ enabled: false, followMain: false, provider: selection.provider, model: selection.model, reasoningEffort: selection.reasoningEffort, ...(selection.contextWindow ? { contextWindow: selection.contextWindow } : {}) }) }}
        >
          <span className="dsh-ma-check">{!usable && !followsMain && <CheckIcon size={14} />}</span>
          <span className="dsh-ma-option-name">{t('menu.none')}</span>
        </button>

        <button
          type="button" role="menuitemradio" aria-checked={followsMain}
          className={`dsh-ma-option${followsMain ? ' is-selected' : ''}`}
          data-testid="advisor-option-follow-main"
          disabled={disabled}
          onClick={() => { if (!followsMain) choose({ enabled: true, followMain: true, provider: '', model: '', reasoningEffort: '' }) }}
        >
          <span className="dsh-ma-check">{followsMain && <CheckIcon size={14} />}</span>
          <span className="dsh-ma-option-name">{t('menu.followMain')}</span>
          <span className="dsh-ma-option-sub">{t('menu.followMainHint')}</span>
        </button>

        {state.status === 'loading' && <><div className="dsh-ma-divider" /><div className="dsh-ma-skeleton" /><div className="dsh-ma-skeleton" /></>}
        {state.status === 'error' && (
          <div className="dsh-ma-pane-message is-error" role="alert" title={state.error} data-error={state.error}>
            {t('menu.loadFailed')}<button type="button" className="dsh-ma-retry" onClick={refresh}>{t('menu.retry')}</button>
          </div>
        )}
        {state.status === 'ready' && groups.length === 0 && <div className="dsh-ma-pane-message">{t('menu.noModels')}</div>}
        {state.status === 'ready' && groups.map(({ group, models }, groupIndex) => (
          <React.Fragment key={group.id}>
            {groupIndex > 0 && <div className="dsh-ma-divider" />}
            <div className="dsh-ma-group-label" role="presentation">
              <span className="dsh-ma-provider-mark" aria-hidden="true">{providerInitials(group.name, group.id)}</span>
              <span className="dsh-ma-provider-name">{group.name || group.id}</span>
              <span className="dsh-ma-provider-count">{models.length}</span>
            </div>
            {models.map((model) => {
              const selected = usable && !followsMain && selection.provider === group.id && selection.model === model.id
              const efforts = model.reasoning?.efforts ?? []
              const badge = resolveModelBadge(model.badge)
              const selectModel = (): void => {
                if (disabled) return
                if (selected) return
                // Keep an explicitly chosen effort when re-enabling the same model after “无”.
                const previous = selection.provider === group.id && selection.model === model.id
                choose({
                  enabled: true, followMain: false, provider: group.id, model: model.id,
                  reasoningEffort: previous ? (selection.reasoningEffort || model.reasoning?.defaultEffort || '') : (model.reasoning?.defaultEffort ?? ''),
                  // Keep the advisor-only window cap for the same model; a
                  // different model starts from its own automatic window.
                  ...(previous && selection.contextWindow ? { contextWindow: selection.contextWindow } : {}),
                })
              }
              return (
                <React.Fragment key={`${group.id}/${model.id}`}>
                  <button
                    type="button" role="menuitemradio" aria-checked={selected}
                    className={`dsh-ma-option${selected ? ' is-selected' : ''}${selected && efforts.length > 0 ? ' is-active' : ''}`}
                    data-testid={`advisor-option-${group.id}/${model.id}`}
                    data-advisor-model-key={`${group.id}/${model.id}`}
                    disabled={disabled}
                    onClick={selectModel}
                  >
                    <span className="dsh-ma-check">{selected && <CheckIcon size={14} />}</span>
                    <span className="dsh-ma-option-name" title={model.description || model.name}>{model.name}</span>
                    {badge && <span className={`dsh-ma-badge is-${badge.tone}`}>{badge.text}</span>}
                  </button>
                  {selected && efforts.length > 0 && (
                    <div className="dsh-ma-efforts" role="group" aria-label={t('menu.effort')}>
                      <div className="dsh-ma-efforts-title">{t('menu.effort')}</div>
                      <div className="dsh-ma-effort-options">
                        {efforts.map((effort) => {
                          const checked = selectedEffort === effort.id
                          return (
                            <button
                              key={effort.id}
                              type="button" role="menuitemradio" aria-checked={checked}
                              className={`dsh-ma-effort${checked ? ' is-selected' : ''}`}
                              data-testid={`advisor-effort-${group.id}/${model.id}/${effort.id}`}
                              title={effort.description || effort.name}
                              disabled={disabled}
                              onClick={() => { if (!checked || !usable) choose({ enabled: true, followMain: false, provider: group.id, model: model.id, reasoningEffort: effort.id, ...(selection.contextWindow ? { contextWindow: selection.contextWindow } : {}) }) }}
                            >
                              <span className="dsh-ma-check">{checked && <CheckIcon size={12} />}</span>
                              <span className="dsh-ma-option-name">{effort.name || effort.id}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </React.Fragment>
              )
            })}
          </React.Fragment>
        ))}

        {(usable || followsMain) && (
          <div className="dsh-ma-menu-context" data-testid="advisor-menu-context-setting">
            <div className="dsh-ma-prompt-picker-head">
              <span className="dsh-ma-prompt-picker-title">{t('context.title')}</span>
              <span className="dsh-ma-prompt-picker-sub">{t('context.menuHint')}</span>
            </div>
            <div className="dsh-ma-context-menu-body">
              <ContextWindowControl
                value={selection.contextWindow ?? 0}
                disabled={disabled}
                t={t}
                testId="advisor-menu-context-window"
                onSave={(tokens: number) => saveSelection({ ...selection, enabled: true, contextWindow: tokens })}
              />
            </div>
          </div>
        )}

        <div className="dsh-ma-prompt-picker" data-testid="advisor-prompt-preset-picker">
          <div className="dsh-ma-prompt-picker-head">
            <span className="dsh-ma-prompt-picker-title">{t('menu.promptPresets')}{activePreset ? ` · ${activePreset.name}` : ''}</span>
            <span className="dsh-ma-prompt-picker-sub">{t('menu.promptPresetsHint')}</span>
          </div>
          {presetIds.length === 0 ? (
            <div className="dsh-ma-prompt-picker-empty">{t('menu.promptEmpty')}</div>
          ) : (
            <>
              <button
                type="button" role="menuitemradio" aria-checked={!promptOverride}
                className={`dsh-ma-option${!promptOverride ? ' is-selected' : ''}`}
                data-testid="advisor-prompt-preset-inherit" disabled={disabled || !sessionId}
                onClick={() => { if (promptOverride) void savePromptPreset('') }}
              >
                <span className="dsh-ma-check">{!promptOverride && <CheckIcon size={14} />}</span>
                <span className="dsh-ma-option-name">{t('menu.promptInherit', { name: defaultPresetName })}</span>
              </button>
              {presetIds.map(id => {
                const checked = promptOverride === id
                return (
                  <button
                    key={id} type="button" role="menuitemradio" aria-checked={checked}
                    className={`dsh-ma-option${checked ? ' is-selected' : ''}`}
                    data-testid={`advisor-prompt-preset-${id}`} disabled={disabled || !sessionId}
                    onClick={() => { if (!checked) void savePromptPreset(id) }}
                  >
                    <span className="dsh-ma-check">{checked && <CheckIcon size={14} />}</span>
                    <span className="dsh-ma-option-name">{promptPresets[id]!.name || id}</span>
                    {id === defaultPresetId && <span className="dsh-ma-option-sub">★</span>}
                  </button>
                )
              })}
            </>
          )}
        </div>
      </div>

      <div className="dsh-ma-pane-foot">
        <ClockIcon size={11} />
        <span>{t('menu.nextTurn')}</span>
      </div>
    </div>
  )
}
