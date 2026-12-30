/** DSH Settings → Advisor. Mirrors the the reference Advisor settings rows and copy. */
import * as React from 'react'
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { CheckIcon, ChevronDownIcon, InfoIcon } from './icons.tsx'
import { findModel, type AdvisorConfig, type AdvisorSelection, type CatalogResponse, type ConfigFormLike, type ModelCatalog } from './model.ts'
import { ADVISOR_CSS } from './styles.ts'
import type { AdvisorKey } from './locales.ts'
import { PromptPresetsEditor } from './PromptPresets.tsx'
import { ContextWindowControl } from './ContextWindowControl.tsx'

export interface AdvisorSettingsProps {
  form: ConfigFormLike<AdvisorConfig>
  loadCatalog?: () => Promise<CatalogResponse>
  t: (key: AdvisorKey, params?: Record<string, unknown>) => string
}

const MAX_STEPS = 1000

function InfoTip({ t }: { t: AdvisorSettingsProps['t'] }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="dsh-ma-info-wrap" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button" className="dsh-ma-info-btn" aria-label={t('settings.modeInfoAria')}
        aria-expanded={open} aria-describedby={open ? id : undefined}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onClick={(event: any) => { event.preventDefault(); setOpen((value: boolean) => !value) }}
        onKeyDown={(event: any) => { if (event.key === 'Escape') { setOpen(false); event.stopPropagation() } }}
      >
        <InfoIcon />
      </button>
      {open && (
        <span id={id} role="tooltip" className="dsh-ma-info-popover" onMouseLeave={() => setOpen(false)}>
          <ul>
            <li>{t('settings.modeInfoTool')}</li>
            <li>{t('settings.modeInfoProactive')}</li>
            <li>{t('settings.modeInfoStep')}</li>
            <li>{t('settings.modeInfoCost')}</li>
          </ul>
        </span>
      )}
    </span>
  )
}

export function AdvisorSettings({ form, loadCatalog, t }: AdvisorSettingsProps) {
  const subscribe = useCallback((listener: () => void) => form.subscribe(listener), [form])
  const getSnapshot = useCallback(() => form.getSnapshot(), [form])
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const value = snapshot.value
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [stepsDraft, setStepsDraft] = useState(String(value?.reviewEverySteps ?? 10))
  const [stepsError, setStepsError] = useState<string | null>(null)
  const editingSteps = useRef(false)
  const saving = useRef(false)
  const stepsId = useId()
  const defaultId = useId()
  const [catalog, setCatalog] = useState<ModelCatalog | undefined>(undefined)
  const [catalogStatus, setCatalogStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')

  useEffect(() => {
    if (!editingSteps.current && value?.reviewEverySteps !== undefined) setStepsDraft(String(value.reviewEverySteps))
  }, [value?.reviewEverySteps])

  const settingsOn = value?.enabled === true
  useEffect(() => {
    if (!settingsOn || !loadCatalog) return undefined
    let cancelled = false
    setCatalogStatus('loading')
    void loadCatalog().then((response) => {
      if (cancelled) return
      if (response?.ok && response.value) { setCatalog(response.value); setCatalogStatus('ready') }
      else setCatalogStatus('error')
    }, () => { if (!cancelled) setCatalogStatus('error') })
    return () => { cancelled = true }
  }, [settingsOn, loadCatalog])

  const save = useCallback(async (key: string, run: () => Promise<boolean>): Promise<boolean> => {
    if (!snapshot.writable || saving.current) return false
    saving.current = true
    setBusy(key)
    setError(null)
    try {
      const accepted = await run()
      if (!accepted) setError(t('settings.saveFailed'))
      return accepted
    } catch (_failure) {
      setError(t('settings.saveFailed'))
      return false
    } finally {
      saving.current = false
      setBusy(null)
    }
  }, [snapshot.writable, t])

  const commitSteps = useCallback(async (): Promise<void> => {
    const raw = stepsDraft.trim()
    const number = Number(raw)
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(number) || number < 1 || number > MAX_STEPS) {
      setStepsError(t('settings.stepsInvalid'))
      return
    }
    if (number === value?.reviewEverySteps) {
      setStepsError(null)
      return
    }
    setStepsError(null)
    const ok = await save('steps', () => form.set('reviewEverySteps', number))
    if (ok) {
      editingSteps.current = false
    }
  }, [form, save, stepsDraft, t, value?.reviewEverySteps])

  if (snapshot.status === 'loading' && value === undefined) {
    return (
      <div className="dsh-ma-root dsh-ma-settings" data-testid="advisor-settings">
        <style>{ADVISOR_CSS}</style>
        <div className="dsh-ma-row"><div className="dsh-ma-row-copy"><div className="dsh-ma-title-line">{t('settings.title')}<span className="dsh-ma-beta">{t('settings.beta')}</span></div><p className="dsh-ma-desc">{t('settings.loading')}</p></div></div>
      </div>
    )
  }
  if (snapshot.status === 'unavailable' || value === undefined) {
    return (
      <div className="dsh-ma-root dsh-ma-settings" data-testid="advisor-settings">
        <style>{ADVISOR_CSS}</style>
        <div className="dsh-ma-row"><div className="dsh-ma-row-copy"><div className="dsh-ma-title-line">{t('settings.title')}<span className="dsh-ma-beta">{t('settings.beta')}</span></div><p className="dsh-ma-desc">{t('settings.unavailable')}</p></div></div>
      </div>
    )
  }

  const enabled = value.enabled === true
  const mode = value.mode === 'proactive' ? 'proactive' : 'tool'
  const disabled = !snapshot.writable || busy !== null
  const defaultAdvisor: AdvisorSelection = value.defaultAdvisor ?? { enabled: false, provider: '', model: '', reasoningEffort: '' }
  const followMain = defaultAdvisor.followMain === true
  const explicitKey = encodeURIComponent(defaultAdvisor.provider) + '/' + encodeURIComponent(defaultAdvisor.model)
  const defaultValue = followMain || !defaultAdvisor.provider || !defaultAdvisor.model ? '__main__' : 'm:' + explicitKey
  const groupsWithModels = (catalog?.groups ?? []).filter(group => group.models.length > 0)
  const selectedExplicitFound = Boolean(defaultAdvisor.provider && defaultAdvisor.model && groupsWithModels.some(group => group.id === defaultAdvisor.provider && group.models.some(model => model.id === defaultAdvisor.model)))
  const selectedDefaultModel = !followMain ? findModel(catalog, defaultAdvisor) : undefined
  const defaultEfforts = selectedDefaultModel?.model.reasoning?.efforts ?? []
  const shownDefaultEffort = defaultAdvisor.reasoningEffort || selectedDefaultModel?.model.reasoning?.defaultEffort || ''

  const toggleEnabled = async (): Promise<boolean> => {
    if (enabled) return form.set('enabled', false)
    const nextDefault: AdvisorSelection = (!defaultAdvisor.provider && !defaultAdvisor.model) || followMain
      ? { enabled: true, followMain: true, provider: '', model: '', reasoningEffort: '' }
      : { ...defaultAdvisor, enabled: true, followMain: false }
    return form.mutate([
      { op: 'set', path: ['enabled'], value: true },
      { op: 'set', path: ['defaultAdvisor'], value: nextDefault },
    ])
  }

  const chooseDefault = async (raw: string): Promise<void> => {
    if (raw === defaultValue) return
    let next: AdvisorSelection
    if (raw === '__main__') {
      next = { enabled: true, followMain: true, provider: '', model: '', reasoningEffort: '' }
    } else {
      const encoded = raw.slice(2)
      const slash = encoded.indexOf('/')
      if (slash < 0) return
      const provider = decodeURIComponent(encoded.slice(0, slash))
      const model = decodeURIComponent(encoded.slice(slash + 1))
      const found = groupsWithModels.find(group => group.id === provider)?.models.find(entry => entry.id === model)
      // Switching the base model resets the advisor-only window to automatic;
      // the new model may legitimately expose a different context window.
      next = { enabled: true, followMain: false, provider, model, reasoningEffort: found?.reasoning?.defaultEffort ?? '' }
    }
    void save('defaultAdvisor', () => form.set('defaultAdvisor', next))
  }

  const chooseDefaultEffort = async (effortId: string): Promise<void> => {
    if (!selectedDefaultModel || followMain || effortId === shownDefaultEffort) return
    const next: AdvisorSelection = {
      ...defaultAdvisor, enabled: true, followMain: false,
      provider: selectedDefaultModel.provider.id, model: selectedDefaultModel.model.id, reasoningEffort: effortId,
    }
    void save('defaultEffort', () => form.set('defaultAdvisor', next))
  }

  return (
    <div className="dsh-ma-root dsh-ma-settings" data-testid="advisor-settings">
      <style>{ADVISOR_CSS}</style>
      <div className="dsh-ma-row">
        <div className="dsh-ma-row-copy">
          <div className="dsh-ma-title-line">
            <span>{t('settings.title')}</span>
            <span className="dsh-ma-beta">{t('settings.beta')}</span>
          </div>
          <p className="dsh-ma-desc">{t('settings.desc')}</p>
        </div>
        <button
          type="button" role="switch" aria-checked={enabled}
          aria-label={t('settings.switchAria')}
          aria-busy={busy === 'enabled'}
          disabled={disabled}
          className="dsh-ma-switch"
          data-testid="advisor-enabled-switch"
          onClick={() => { void save('enabled', toggleEnabled) }}
        />
      </div>

      {enabled && (
        <div className="dsh-ma-subsettings" data-testid="advisor-mode-settings">
          <div className="dsh-ma-row dsh-ma-setting-mode">
            <div className="dsh-ma-row-copy">
              <div className="dsh-ma-title-line">
                <span>{t('settings.modeTitle')}</span>
                <InfoTip t={t} />
              </div>
              <p className="dsh-ma-desc">{t('settings.modeDesc')}</p>
            </div>
            <div className="dsh-ma-mode-control">
              {busy === 'mode' && <span className="dsh-ma-muted" role="status">{t('settings.modeSaving')}</span>}
              <span className="dsh-ma-select-wrap">
                <select
                  className="dsh-ma-select" aria-label={t('settings.modeTitle')}
                  value={mode} disabled={disabled} data-testid="advisor-mode-select"
                  onChange={(event: any) => {
                    const next = event.target.value === 'proactive' ? 'proactive' : 'tool'
                    if (next !== mode) void save('mode', () => form.set('mode', next))
                  }}
                >
                  <option value="tool">{t('settings.modeTool')}</option>
                  <option value="proactive">{t('settings.modeProactive')}</option>
                </select>
                <span className="dsh-ma-select-caret"><ChevronDownIcon /></span>
              </span>
            </div>
          </div>

          <div className="dsh-ma-row" data-testid="advisor-default-model-setting">
            <div className="dsh-ma-row-copy">
              <label className="dsh-ma-title-line" htmlFor={defaultId} style={{ fontWeight: 400 }}>{t('settings.defaultTitle')}</label>
              <p className="dsh-ma-desc">{t('settings.defaultDesc')}</p>
            </div>
            <div className="dsh-ma-mode-control">
              {busy === 'defaultAdvisor' && <span className="dsh-ma-muted" role="status">{t('settings.modeSaving')}</span>}
              <span className="dsh-ma-select-wrap">
                <select
                  id={defaultId} className="dsh-ma-select" style={{ width: '268px' }}
                  aria-label={t('settings.defaultTitle')} value={defaultValue}
                  disabled={disabled || catalogStatus === 'loading'}
                  data-testid="advisor-default-model-select"
                  onChange={(event: any) => { void chooseDefault(event.target.value) }}
                >
                  <option value="__main__">{t('settings.defaultFollowMain')}</option>
                  {groupsWithModels.map(group => (
                    <optgroup key={group.id} label={group.name || group.id}>
                      {group.models.map(model => (
                        <option key={`${group.id}/${model.id}`} value={'m:' + encodeURIComponent(group.id) + '/' + encodeURIComponent(model.id)}>{model.name || model.id}</option>
                      ))}
                    </optgroup>
                  ))}
                  {!followMain && defaultAdvisor.provider && defaultAdvisor.model && !selectedExplicitFound && (
                    <option value={'m:' + explicitKey}>{defaultAdvisor.model}</option>
                  )}
                </select>
                <span className="dsh-ma-select-caret"><ChevronDownIcon /></span>
              </span>
            </div>
          </div>
          {catalogStatus === 'loading' && <div className="dsh-ma-muted" role="status" style={{ padding: '0 12px' }}>{t('settings.defaultLoading')}</div>}
          {catalogStatus === 'error' && <div className="dsh-ma-muted" role="status" style={{ padding: '0 12px' }}>{t('settings.defaultLoadFailed')}</div>}

          <div className="dsh-ma-row" data-testid="advisor-default-effort-setting">
            <div className="dsh-ma-row-copy">
              <div className="dsh-ma-title-line">{t('settings.defaultEffortTitle')}</div>
              <p className="dsh-ma-desc">{t('settings.defaultEffortDesc')}</p>
            </div>
            <div className="dsh-ma-mode-control">
              {busy === 'defaultEffort' && <span className="dsh-ma-muted" role="status">{t('settings.modeSaving')}</span>}
              {catalogStatus === 'loading' || catalogStatus === 'idle' ? (
                <span className="dsh-ma-muted" role="status" data-testid="advisor-default-effort-loading">{t('settings.defaultLoading')}</span>
              ) : catalogStatus === 'error' ? (
                <span className="dsh-ma-muted" role="status" data-testid="advisor-default-effort-error">{t('settings.defaultLoadFailed')}</span>
              ) : followMain || !defaultAdvisor.provider || !defaultAdvisor.model ? (
                <span className="dsh-ma-muted" data-testid="advisor-default-effort-inherit">{t('settings.defaultEffortFollowMain')}</span>
              ) : !selectedDefaultModel || defaultEfforts.length === 0 ? (
                <span className="dsh-ma-muted" data-testid="advisor-default-effort-none">{t('settings.defaultEffortNone')}</span>
              ) : (
                <div className="dsh-ma-effort-options dsh-ma-default-effort-options" role="group" aria-label={t('settings.defaultEffortTitle')}>
                  {defaultEfforts.map(effort => {
                    const checked = shownDefaultEffort === effort.id
                    return (
                      <button
                        key={effort.id} type="button" role="radio" aria-checked={checked}
                        className={`dsh-ma-effort${checked ? ' is-selected' : ''}`}
                        title={effort.description || effort.name}
                        disabled={disabled || busy !== null}
                        data-testid={`advisor-default-effort-${effort.id}`}
                        onClick={() => { void chooseDefaultEffort(effort.id) }}
                      >
                        <span className="dsh-ma-check">{checked && <CheckIcon size={12} />}</span>
                        <span className="dsh-ma-option-name">{effort.name || effort.id}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="dsh-ma-row" data-testid="advisor-default-context-setting">
            <div className="dsh-ma-row-copy">
              <div className="dsh-ma-title-line">{t('settings.defaultContextTitle')}</div>
              <p className="dsh-ma-desc">{t('settings.defaultContextDesc')}</p>
            </div>
            <div className="dsh-ma-mode-control">
              {busy === 'defaultContext' && <span className="dsh-ma-muted" role="status">{t('settings.modeSaving')}</span>}
              <ContextWindowControl
                value={defaultAdvisor.contextWindow ?? 0}
                disabled={disabled}
                t={t}
                testId="advisor-default-context-window"
                onSave={async (tokens: number) => {
                  await save('defaultContext', () => form.set('defaultAdvisor', { ...defaultAdvisor, enabled: defaultAdvisor.enabled || enabled, contextWindow: tokens }))
                }}
              />
            </div>
          </div>

          {mode === 'proactive' && (
            <div className="dsh-ma-row" data-testid="advisor-review-steps-setting">
              <div className="dsh-ma-row-copy">
                <label className="dsh-ma-title-line" htmlFor={stepsId} style={{ fontWeight: 400 }}>{t('settings.stepsTitle')}</label>
                <p className="dsh-ma-desc">{t('settings.stepsDesc')}</p>
              </div>
              <div className="dsh-ma-steps-control">
                <input
                  id={stepsId} className="dsh-ma-input" type="number" inputMode="numeric"
                  min={1} max={MAX_STEPS} step={1} value={stepsDraft}
                  aria-label={t('settings.stepsTitle')} aria-invalid={stepsError !== null}
                  aria-describedby={stepsError ? `${stepsId}-error` : undefined}
                  disabled={disabled} data-testid="advisor-review-steps-input"
                  onFocus={() => { editingSteps.current = true }}
                  onChange={(event: any) => { setStepsDraft(event.target.value); if (stepsError) setStepsError(null) }}
                  onBlur={() => { editingSteps.current = false; void commitSteps() }}
                  onKeyDown={(event: any) => { if (event.key === 'Enter') { event.preventDefault(); (event.currentTarget as HTMLInputElement).blur() } }}
                />
                <span className="dsh-ma-unit">{t('settings.stepsUnit')}</span>
              </div>
            </div>
          )}
          {stepsError && <div id={`${stepsId}-error`} className="dsh-ma-error" role="alert">{stepsError}</div>}
 <div className="dsh-ma-row" data-testid="advisor-show-usage-setting">
 <div className="dsh-ma-row-copy">
 <div className="dsh-ma-title-line"><span>{t('settings.showUsageTitle')}</span></div>
 <p className="dsh-ma-desc">{t('settings.showUsageDesc')}</p>
 </div>
 <button
 type="button" role="switch" aria-checked={value.showUsage !== false}
 aria-label={t('settings.showUsageTitle')}
 aria-busy={busy === 'showUsage'}
 disabled={disabled}
 className="dsh-ma-switch"
 data-testid="advisor-show-usage-switch"
 onClick={() => { void save('showUsage', () => form.set('showUsage', value.showUsage === false)) }}
 />
 </div>
          <PromptPresetsEditor form={form} value={value} disabled={disabled} busy={busy} save={save} t={t} />
        </div>
      )}
      {error && <div className="dsh-ma-error" role="alert" data-testid="advisor-settings-error">{error}</div>}
    </div>
  )
}