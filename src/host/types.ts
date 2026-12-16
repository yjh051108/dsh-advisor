/** Shared host-side types for the DSH Advisor plugin. */

export type AdvisorMode = 'tool' | 'proactive'

export interface AdvisorSelection {
  enabled: boolean
  provider: string
  model: string
  reasoningEffort: string
  /** Default/override mode: reuse the session's current main model as the advisor. */
  followMain?: boolean
}

export interface AdvisorConfig {
  enabled: boolean
  mode: AdvisorMode
  reviewEverySteps: number
  defaultAdvisor: AdvisorSelection
  sessions: Record<string, AdvisorSelection>
  promptPresets: Record<string, AdvisorPromptPreset>
  defaultPromptPreset: string
  promptPresetBySession: Record<string, string>
}

/** Editable wording for one named prompt preset. Missing fields fall back to built-ins. */
export interface AdvisorPromptPreset {
  name: string
  toolSystemPrompt?: string
  proactiveSystemPrompt?: string
  finalSystemPrompt?: string
  toolGuidance?: string
  toolDescription?: string
  reviewPreamble?: string
  finalReviewPreamble?: string
  noConcernsText?: string
  proactiveNote?: string
  finalNote?: string
}

export type AdvisorOutcome =
  | 'advice'
  | 'truncated'
  | 'no_concerns'
  | 'context_overflow'
  | 'model_unavailable'
  | 'provider_error'
  | 'timed_out'
  | 'cancelled'
  | 'steered'

export interface AdvisorUsage {
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
}

export interface AdvisorResult {
  outcome: AdvisorOutcome
  /** Raw coalesced assistant text, including NO_CONCERNS for a quiet proactive review. */
  text: string
  /** Model-facing text: advice with the failure fallback when no advice was produced. */
  modelText: string
  /** User-facing text: empty for no_concerns, otherwise the advice or failure line. */
  displayText: string
  durationMs: number
  omittedMessages: number
  provider: string
  model: string
  reasoningEffort: string
  usage?: AdvisorUsage
  failureReason?: string
  /** Structured provider failure code when available (for example AUTH or TRANSPORT). */
  failureCode?: string
}

export interface AdvisorActivity {
  id: string
  sessionId: string
  kind: 'proactive' | 'final'
  startedAt: number
  provider: string
  model: string
  reasoningEffort: string
  steps: number
}

export interface AdvisorSettlement {
  id: string
  sessionId: string
  kind: 'proactive' | 'final'
  startedAt: number
  durationMs: number
  outcome: AdvisorOutcome
  silent?: boolean
  displayText?: string
  summary?: string
  failureReason?: string
}

/** The small part of the DSH host Context this plugin uses, kept structural for portability. */
export interface HostAgent {
  session: {
    id: string
    deriveMessages(): readonly HostMessage[]
  }
  steer?(message: unknown): void
}

export interface HostMessage {
  id?: string
  role: string
  content: readonly HostContentBlock[]
  source?: { kind?: string; form?: string; summary?: string }
  toolCallId?: string
  toolName?: string
  isError?: boolean
}

export interface HostContentBlock {
  type: string
  text?: string
  name?: string
  arguments?: string
  id?: string
  thinking?: string
  [key: string]: unknown
}

export interface LiveConfig<T> {
  get(): T
}
