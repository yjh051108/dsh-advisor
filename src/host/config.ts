/** Live plugin configuration, normalization and per-session advisor lookup. */
import Schema from '@deepseek-ai/schemastery'
import type { AdvisorConfig, AdvisorMode, AdvisorPromptPreset, AdvisorSelection } from './types.ts'
import { MAX_ADVISOR_CONTEXT_WINDOW, normalizeContextWindowOverride } from './budget.ts'

export const ADVISOR_NS = 'dsh-advisor'
export const DEFAULT_REVIEW_EVERY_STEPS = 10
export const MAX_REVIEW_EVERY_STEPS = 1000
export const MAX_PROMPT_NAME_CHARS = 120
export const MAX_PROMPT_FIELD_CHARS = 50_000
export const MAX_PROMPT_PRESETS = 50

export const PROMPT_PRESET_FIELDS = [
  'toolSystemPrompt', 'proactiveSystemPrompt', 'finalSystemPrompt',
  'toolGuidance', 'toolDescription',
  'reviewPreamble', 'finalReviewPreamble', 'noConcernsText',
  'proactiveNote', 'finalNote',
] as const

export const EMPTY_SELECTION: AdvisorSelection = {
  enabled: false,
  provider: '',
  model: '',
  reasoningEffort: '',
}

const selectionSchema = Schema.object({
  enabled: Schema.boolean().default(false),
  followMain: Schema.boolean().default(false),
  provider: Schema.string().default(''),
  model: Schema.string().default(''),
  reasoningEffort: Schema.string().default(''),
  contextWindow: Schema.natural().min(0).max(MAX_ADVISOR_CONTEXT_WINDOW).default(0).description('Advisor-only context window in tokens. 0 uses the conservative 128K default cap; a positive value up to the model window overrides that cap, and 4000000 requests the full model window.'),
}).default({
  enabled: false,
  followMain: false,
  provider: '',
  model: '',
  reasoningEffort: '',
  contextWindow: 0,
})

const optionalPrompt = Schema.string()
const promptPresetSchema = Schema.object({
  name: Schema.string().default(''),
  toolSystemPrompt: optionalPrompt,
  proactiveSystemPrompt: optionalPrompt,
  finalSystemPrompt: optionalPrompt,
  toolGuidance: optionalPrompt,
  toolDescription: optionalPrompt,
  reviewPreamble: optionalPrompt,
  finalReviewPreamble: optionalPrompt,
  noConcernsText: optionalPrompt,
  proactiveNote: optionalPrompt,
  finalNote: optionalPrompt,
}).default({ name: '' })

/**
 * Volatile root: DSH's ConfigForms exposes it under the profile entry id and
 * Settings applies every write live, without reloading the plugin.
 */
export const Config: any = Schema.object({
  enabled: Schema.boolean().default(false).description('Enable Advisor mode for sessions that select a reviewer model.'),
  mode: Schema.union(['tool', 'proactive']).default('tool').description('tool: the main model asks on demand. proactive: the runtime asks every N steps and before delivery.'),
  reviewEverySteps: Schema.natural().min(1).max(MAX_REVIEW_EVERY_STEPS).default(DEFAULT_REVIEW_EVERY_STEPS).description('Assistant steps between proactive reviews.'),
  defaultAdvisor: selectionSchema.description('Reviewer model copied into new conversations that have no session selection.'),
  sessions: Schema.dict(selectionSchema).default({}).description('Per-session advisor selection (model, reasoning effort, enabled).'),
  promptPresets: Schema.dict(promptPresetSchema).default({}).description('Named editable prompt presets. Empty/missing fields fall back to built-ins.'),
  defaultPromptPreset: Schema.string().default('').description('Default prompt preset id; empty uses built-ins.'),
  promptPresetBySession: Schema.dict(Schema.string()).default({}).description('Per-session prompt preset override; empty inherits the default.'),
 showUsage: Schema.boolean().default(true).description('Show the advisor cache-hit average and current context occupancy in the quick menu and settings.'),
}).volatile()

/** Accept both the live Loader reference and a detached object (tests / older Hosts). */
export function readLiveConfig(input: unknown): AdvisorConfig {
  const root = input as { get?: () => unknown } | undefined
  const raw = root && typeof root.get === 'function' ? root.get() : input
  return normalizeConfig(raw)
}

export function isAdvisorMode(value: unknown): value is AdvisorMode {
  return value === 'tool' || value === 'proactive'
}

export function validReviewEverySteps(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 1 && (value as number) <= MAX_REVIEW_EVERY_STEPS
}

export function normalizeSelection(raw: unknown): AdvisorSelection {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_SELECTION }
  const value = raw as Record<string, unknown>
  const followMain = value.followMain === true
  const contextWindow = normalizeContextWindowOverride(value.contextWindow)
  return {
    enabled: value.enabled === true,
    ...(followMain ? { followMain: true } : {}),
    provider: followMain ? '' : typeof value.provider === 'string' ? value.provider.trim() : '',
    model: followMain ? '' : typeof value.model === 'string' ? value.model.trim() : '',
    reasoningEffort: followMain ? '' : typeof value.reasoningEffort === 'string' ? value.reasoningEffort.trim() : '',
    ...(contextWindow > 0 ? { contextWindow } : {}),
  }
}

function safeKey(id: string): boolean {
  return Boolean(id) && id !== '__proto__' && id !== 'prototype' && id !== 'constructor'
}

export function normalizePromptPreset(raw: unknown): AdvisorPromptPreset {
  const value = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {}
  const preset: AdvisorPromptPreset = { name: typeof value.name === 'string' ? value.name.trim().slice(0, MAX_PROMPT_NAME_CHARS) : '' }
  for (const field of PROMPT_PRESET_FIELDS) {
    if (typeof value[field] === 'string') preset[field] = (value[field] as string).slice(0, MAX_PROMPT_FIELD_CHARS)
  }
  return preset
}

export function normalizeConfig(raw: unknown): AdvisorConfig {
  const value = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {}
  const rawSessions = value.sessions
  const sessions: Record<string, AdvisorSelection> = {}
  if (rawSessions !== null && typeof rawSessions === 'object' && !Array.isArray(rawSessions)) {
    for (const [id, selection] of Object.entries(rawSessions as Record<string, unknown>)) {
      if (!id || id === '__proto__' || id === 'prototype' || id === 'constructor') continue
      sessions[id] = normalizeSelection(selection)
    }
  }
  const promptPresets: Record<string, AdvisorPromptPreset> = {}
  const rawPresets = value.promptPresets
  if (rawPresets !== null && typeof rawPresets === 'object' && !Array.isArray(rawPresets)) {
    for (const [id, preset] of Object.entries(rawPresets as Record<string, unknown>)) {
      if (!safeKey(id) || Object.keys(promptPresets).length >= MAX_PROMPT_PRESETS) continue
      if (preset === null || typeof preset !== 'object' || Array.isArray(preset)) continue
      promptPresets[id] = normalizePromptPreset(preset)
    }
  }
  const defaultPromptPreset = typeof value.defaultPromptPreset === 'string' && safeKey(value.defaultPromptPreset) && promptPresets[value.defaultPromptPreset] ? value.defaultPromptPreset : ''
  const promptPresetBySession: Record<string, string> = {}
  if (value.promptPresetBySession !== null && typeof value.promptPresetBySession === 'object' && !Array.isArray(value.promptPresetBySession)) {
    for (const [id, presetId] of Object.entries(value.promptPresetBySession as Record<string, unknown>)) {
      if (!safeKey(id) || typeof presetId !== 'string' || !presetId) continue
      if (promptPresets[presetId]) promptPresetBySession[id] = presetId
    }
  }
  const enabled = value.enabled === true
  let defaultAdvisor = normalizeSelection(value.defaultAdvisor)
  // Turning the feature on enables it for every NEW session. An unspecified
  // default follows the session's main model; an explicit legacy default is kept.
  if (enabled) {
    defaultAdvisor = { ...defaultAdvisor, enabled: true }
    if (!defaultAdvisor.provider && !defaultAdvisor.model) defaultAdvisor = { ...defaultAdvisor, followMain: true }
  }
  return {
    enabled,
    mode: isAdvisorMode(value.mode) ? value.mode : 'tool',
    reviewEverySteps: validReviewEverySteps(value.reviewEverySteps) ? value.reviewEverySteps : DEFAULT_REVIEW_EVERY_STEPS,
    defaultAdvisor,
    sessions,
    promptPresets,
    defaultPromptPreset,
    promptPresetBySession,
 showUsage: value.showUsage !== false,
  }
}

/** A selection is usable only when enabled and naming a provider and model. */
export function selectionUsable(selection: AdvisorSelection | undefined): selection is AdvisorSelection {
  return Boolean(selection && selection.enabled && selection.provider.trim() && selection.model.trim())
}

/**
 * The Session's stored advisor, else the new-conversation default. Selection
 * lookup ignores the global switch, mirroring the reference: turning the feature off
 * hides it but does not erase the stored reviewer.
 */
export function selectionForSession(config: AdvisorConfig, sessionId?: string): AdvisorSelection {
  if (sessionId && Object.prototype.hasOwnProperty.call(config.sessions, sessionId)) {
    return config.sessions[sessionId] ?? { ...EMPTY_SELECTION }
  }
  return config.defaultAdvisor
}

export interface MainSelection {
  provider: string
  model: string
  reasoningEffort?: string
}

/** Resolve a stored selection into a concrete provider/model. A follow-main selection borrows the live main model. */
export function resolveSelection(selection: AdvisorSelection | undefined, mainSelection?: MainSelection | null): AdvisorSelection | undefined {
  if (!selection || selection.enabled !== true) return undefined
  if (selection.followMain === true) {
    const provider = typeof mainSelection?.provider === 'string' ? mainSelection.provider.trim() : ''
    const model = typeof mainSelection?.model === 'string' ? mainSelection.model.trim() : ''
    if (!provider || !model) return undefined
    return {
      enabled: true, followMain: true, provider, model,
      reasoningEffort: selection.reasoningEffort || mainSelection?.reasoningEffort || '',
      ...(selection.contextWindow && selection.contextWindow > 0 ? { contextWindow: selection.contextWindow } : {}),
    }
  }
  if (!selection.provider.trim() || !selection.model.trim()) return undefined
  return selection
}

/** Effective binding for a Turn: global switch, mode and the session's model. */
export function activeBinding(config: AdvisorConfig, sessionId?: string, mainSelection?: MainSelection | null): {
  mode: AdvisorMode
  reviewEverySteps: number
  selection: AdvisorSelection
} | undefined {
  if (!config.enabled) return undefined
  const selection = selectionForSession(config, sessionId)
  const resolved = resolveSelection(selection, mainSelection)
  if (!resolved) return undefined
  return {
    mode: config.mode,
    reviewEverySteps: config.reviewEverySteps,
    selection: resolved,
  }
}

export function selectionKey(selection: AdvisorSelection): string {
  return `${selection.provider}/${selection.model}`
}

/** The prompt preset that applies to a session: explicit per-session override, else the default, else built-ins. */
export function promptPresetForSession(config: AdvisorConfig, sessionId?: string): AdvisorPromptPreset | undefined {
  const presets = config.promptPresets ?? {}
  const override = sessionId ? config.promptPresetBySession?.[sessionId] : undefined
  if (override && presets[override]) return presets[override]
  const fallback = config.defaultPromptPreset
  return fallback && presets[fallback] ? presets[fallback] : undefined
}