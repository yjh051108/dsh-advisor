/** Shared host-side types for the DSH Advisor plugin. */

export type AdvisorMode = 'tool' | 'proactive'

export interface AdvisorSelection {
  enabled: boolean
  provider: string
  model: string
  reasoningEffort: string
  /** Default/override mode: reuse the session's current main model as the advisor. */
  followMain?: boolean
  /** Optional advisor-only context window cap in tokens; absent/0 follows the selected model's window. */
  contextWindow?: number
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
 /** Show advisor cache-hit and context-usage statistics in the quick menu and settings. */
 showUsage?: boolean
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
 /** Effective advisor context window used for the last request, when resolved. */
 contextWindow?: number
 /** Prompt tokens of the last request: provider-reported input plus cache tokens, or the local estimate when usage is missing. */
 contextUsedTokens?: number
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
 provider?: string
 model?: string
 usage?: AdvisorUsage
 contextWindow?: number
 contextUsedTokens?: number
 omittedMessages?: number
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

/** Process-local aggregate of advisor usage for one session and one advisor model. */
export interface AdvisorUsageStats {
 sessionId: string
 provider: string
 model: string
 /** Consultations that reported usage. */
 calls: number
 /** Provider-reported uncached input tokens. */
 inputTokens: number
 cacheReadTokens: number
 cacheWriteTokens: number
 outputTokens: number
 /** Last request's effective context window and prompt tokens. */
 contextWindow?: number
 contextUsedTokens?: number
 omittedMessages?: number
 updatedAt: number
}
