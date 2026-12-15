/** Prompt preset studio: edit reviewer-facing and main-model-facing prompts, save versions, pick a default. */
import * as React from 'react'
import { useState } from 'react'
import { ChevronDownIcon } from './icons.tsx'
import type { AdvisorConfig, AdvisorPromptPreset, ConfigFormLike } from './model.ts'
import { DEFAULT_PROMPT_VALUES, type AdvisorPromptValues } from '../host/prompts.ts'
import type { AdvisorKey } from './locales.ts'

type T = (key: AdvisorKey, params?: Record<string, unknown>) => string
type FieldKey = keyof AdvisorPromptValues

const FIELDS: { key: FieldKey; label: AdvisorKey }[] = [
  { key: 'toolSystemPrompt', label: 'prompt.toolSystemPrompt' },
  { key: 'proactiveSystemPrompt', label: 'prompt.proactiveSystemPrompt' },
  { key: 'finalSystemPrompt', label: 'prompt.finalSystemPrompt' },
  { key: 'toolGuidance', label: 'prompt.toolGuidance' },
  { key: 'toolDescription', label: 'prompt.toolDescription' },
  { key: 'reviewPreamble', label: 'prompt.reviewPreamble' },
  { key: 'finalReviewPreamble', label: 'prompt.finalReviewPreamble' },
  { key: 'noConcernsText', label: 'prompt.noConcernsText' },
  { key: 'proactiveNote', label: 'prompt.proactiveNote' },
  { key: 'finalNote', label: 'prompt.finalNote' },
]

const GROUPS: { key: string; title: AdvisorKey; fields: FieldKey[] }[] = [
  { key: 'expert-system', title: 'settings.promptGroupExpertSystem', fields: ['toolSystemPrompt', 'proactiveSystemPrompt', 'finalSystemPrompt'] },
  { key: 'expert-note', title: 'settings.promptGroupExpertNote', fields: ['proactiveNote', 'finalNote'] },
  { key: 'main-tool', title: 'settings.promptGroupMainTool', fields: ['toolGuidance', 'toolDescription'] },
  { key: 'main-wrap', title: 'settings.promptGroupMainWrap', fields: ['reviewPreamble', 'finalReviewPreamble', 'noConcernsText'] },
]

export interface PromptPresetsEditorProps {
  form: ConfigFormLike<AdvisorConfig>
  value: AdvisorConfig
  disabled: boolean
  busy: string | null
  save: (key: string, run: () => Promise<boolean>) => Promise<boolean>
  t: T
}

function fieldsFromPreset(preset: AdvisorPromptPreset | undefined): Record<FieldKey, string> {
  const out = {} as Record<FieldKey, string>
  for (const { key } of FIELDS) out[key] = preset && typeof preset[key] === 'string' ? (preset[key] as string) : DEFAULT_PROMPT_VALUES[key]
  return out
}

export function PromptPresetsEditor({ form, value, disabled, busy, save, t }: PromptPresetsEditorProps) {
  const presets = value.promptPresets ?? {}
  const defaultId = value.defaultPromptPreset && presets[value.defaultPromptPreset] ? value.defaultPromptPreset : ''
  const [editingId, setEditingId] = useState('')
  const [name, setName] = useState('')
  const [draft, setDraft] = useState<Record<FieldKey, string>>(() => fieldsFromPreset(undefined))
  const [notice, setNotice] = useState<string | null>(null)

  // No effect resets the editor when config snapshots arrive: after "Save as new preset" the
  // snapshot may update a moment after the save promise resolves, and the draft must survive it.

  const loadPreset = (id: string): void => {
    setEditingId(id); setNotice(null)
    if (id === '__new__') { setName(t('settings.promptNewName')); setDraft(fieldsFromPreset(undefined)); return }
    const preset = id ? presets[id] : undefined
    setName(preset?.name ?? '')
    setDraft(fieldsFromPreset(preset))
  }

  const buildPreset = (trimmedName: string): AdvisorPromptPreset => {
    const next: AdvisorPromptPreset = { name: trimmedName }
    // Only fields that differ from built-ins are stored. Untouched fields keep dynamic built-in behavior
    // (including image-capability rules that depend on the selected advisor model).
    for (const { key } of FIELDS) if (draft[key] !== DEFAULT_PROMPT_VALUES[key]) next[key] = draft[key]
    return next
  }

  const persist = async (mode: 'update' | 'new'): Promise<void> => {
    const trimmed = name.trim()
    if (!trimmed) { setNotice(t('settings.promptNameRequired')); return }
    const preset = buildPreset(trimmed)
    if (mode === 'update') {
      if (!editingId || editingId === '__new__' || !presets[editingId]) { setNotice(t('settings.promptPickFirst')); return }
      const ok = await save('prompts', () => form.set('promptPresets', { ...presets, [editingId]: preset }))
      if (ok) setNotice(t('settings.promptSaved'))
      return
    }
    let id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    while (presets[id]) id += 'x'
    const ok = await save('prompts', () => form.set('promptPresets', { ...presets, [id]: preset }))
    if (ok) { setEditingId(id); setNotice(t('settings.promptSaved')) }
  }

  const remove = async (): Promise<void> => {
    if (!editingId || editingId === '__new__' || !presets[editingId]) return
    const nextPresets = { ...presets }; delete nextPresets[editingId]
    const nextSessions: Record<string, string> = {}
    for (const [session, presetId] of Object.entries(value.promptPresetBySession ?? {})) if (presetId !== editingId) nextSessions[session] = presetId
    const ops: { op: 'set'; path: string[]; value: unknown }[] = [
      { op: 'set', path: ['promptPresets'], value: nextPresets },
      { op: 'set', path: ['promptPresetBySession'], value: nextSessions },
    ]
    if (defaultId === editingId) ops.push({ op: 'set', path: ['defaultPromptPreset'], value: '' })
    const ok = await save('prompts', () => form.mutate(ops))
    if (ok) { setEditingId(''); setName(''); setDraft(fieldsFromPreset(undefined)); setNotice(t('settings.promptDeleted')) }
  }

  const chooseDefault = async (id: string): Promise<void> => {
    if (id === defaultId) return
    const ok = await save('promptDefault', () => form.set('defaultPromptPreset', presets[id] ? id : ''))
    if (ok) setNotice(t('settings.promptDefaultSaved'))
  }

  const editingExisting = Boolean(editingId && editingId !== '__new__' && presets[editingId])
  const defaultLabel = defaultId && presets[defaultId] ? presets[defaultId]!.name || defaultId : t('settings.promptBuiltin')
  const presetIds = Object.keys(presets)

  return (
    <div className="dsh-ma-prompt-studio" data-testid="advisor-prompt-studio">
      <div className="dsh-ma-row">
        <div className="dsh-ma-row-copy">
          <div className="dsh-ma-title-line">{t('settings.promptTitle')}</div>
          <p className="dsh-ma-desc">{t('settings.promptDesc')}</p>
        </div>
      </div>

      <div className="dsh-ma-row">
        <div className="dsh-ma-row-copy">
          <label className="dsh-ma-title-line" htmlFor="dsh-ma-default-prompt" style={{ fontWeight: 400 }}>{t('settings.promptDefaultTitle')}</label>
          <p className="dsh-ma-desc">{t('settings.promptDefaultDesc', { name: defaultLabel })}</p>
        </div>
        <div className="dsh-ma-mode-control">
          {busy === 'promptDefault' && <span className="dsh-ma-muted" role="status">{t('settings.modeSaving')}</span>}
          <span className="dsh-ma-select-wrap">
            <select id="dsh-ma-default-prompt" className="dsh-ma-select" style={{ width: '230px' }} value={defaultId} disabled={disabled} data-testid="advisor-default-prompt-preset" onChange={(event: any) => { void chooseDefault(event.target.value) }}>
              <option value="">{t('settings.promptBuiltin')}</option>
              {presetIds.map(id => <option key={id} value={id}>{presets[id]!.name || id}</option>)}
            </select>
            <span className="dsh-ma-select-caret"><ChevronDownIcon /></span>
          </span>
        </div>
      </div>

      <div className="dsh-ma-prompt-editor">
        <div className="dsh-ma-prompt-toolbar">
          <span className="dsh-ma-select-wrap">
            <select className="dsh-ma-select" style={{ width: '230px' }} aria-label={t('settings.promptChoose')} value={editingId} disabled={disabled} data-testid="advisor-prompt-editor-select" onChange={(event: any) => loadPreset(event.target.value)}>
              <option value="">{t('settings.promptBuiltinValues')}</option>
              {presetIds.map(id => <option key={id} value={id}>{presets[id]!.name || id}</option>)}
              <option value="__new__">{t('settings.promptNew')}</option>
            </select>
            <span className="dsh-ma-select-caret"><ChevronDownIcon /></span>
          </span>
          <input className="dsh-ma-input dsh-ma-prompt-name" style={{ width: '240px' }} value={name} placeholder={t('settings.promptNamePlaceholder')} aria-label={t('settings.promptNamePlaceholder')} disabled={disabled} data-testid="advisor-prompt-name" onChange={(event: any) => { setName(event.target.value); setNotice(null) }} />
        </div>
        <p className="dsh-ma-desc dsh-ma-prompt-note">{editingExisting ? t('settings.promptEditingExisting') : editingId === '__new__' ? t('settings.promptEditingNew') : t('settings.promptEditingBuiltin')}</p>

        {GROUPS.map((group, index) => (
          <details key={group.key} className="dsh-ma-prompt-group" open={index === 0 || editingId === '__new__' || Boolean(editingExisting)}>
            <summary>{t(group.title)}</summary>
            {group.fields.map(key => {
              const def = FIELDS.find(field => field.key === key)!
              const changed = draft[key] !== DEFAULT_PROMPT_VALUES[key]
              return (
                <label key={key} className="dsh-ma-prompt-field">
                  <span className="dsh-ma-prompt-field-label">{t(def.label)}{changed && <span className="dsh-ma-prompt-changed">{t('settings.promptChanged')}</span>}</span>
                  <textarea className="dsh-ma-textarea" rows={key === 'toolGuidance' || key === 'toolDescription' || key === 'noConcernsText' || key.endsWith('Note') ? 4 : 8} value={draft[key]} disabled={disabled} spellCheck={false} data-testid={`advisor-prompt-field-${key}`} onChange={(event: any) => { const nextValue = event.target.value; setDraft(prev => ({ ...prev, [key]: nextValue })); setNotice(null) }} />
                </label>
              )
            })}
          </details>
        ))}

        <div className="dsh-ma-prompt-actions">
          {editingExisting && <button type="button" className="dsh-ma-btn is-primary" disabled={disabled} data-testid="advisor-prompt-save" onClick={() => { void persist('update') }}>{t('settings.promptSave')}</button>}
          <button type="button" className={`dsh-ma-btn${!editingExisting ? ' is-primary' : ''}`} disabled={disabled} data-testid="advisor-prompt-save-as" onClick={() => { void persist('new') }}>{editingId === '__new__' ? t('settings.promptSaveNew') : t('settings.promptSaveAs')}</button>
          <button type="button" className="dsh-ma-btn" disabled={disabled} data-testid="advisor-prompt-new" onClick={() => loadPreset('__new__')}>{t('settings.promptNew')}</button>
          {editingExisting && <button type="button" className="dsh-ma-btn" disabled={disabled} data-testid="advisor-prompt-reset" onClick={() => { setDraft(fieldsFromPreset(undefined)); setNotice(null) }}>{t('settings.promptReset')}</button>}
          {editingExisting && <button type="button" className="dsh-ma-btn is-danger" disabled={disabled} data-testid="advisor-prompt-delete" onClick={() => { void remove() }}>{t('settings.promptDelete')}</button>}
          {notice && <span className="dsh-ma-prompt-notice" role="status" data-testid="advisor-prompt-notice">{notice}</span>}
        </div>
      </div>
    </div>
  )
}

export { FIELDS as PROMPT_FIELDS }
