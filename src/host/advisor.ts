/** Reviewer consultation: one bounded model call, settlement, and message builders. */
import { randomUUID } from 'node:crypto'
import {
  ADVICE_CUT_NOTE,
  ADVISOR_TEXTS,
  FINAL_REVIEW_PREAMBLE,
  MAX_ADVICE_CHARS,
  NO_CONCERNS,
  NO_CONCERNS_MODEL_TEXT,
  REVIEW_CLOSING_TAG,
  REVIEW_NOTES,
  REVIEW_OPENING_TAG,
  REVIEW_PREAMBLE,
  effectivePrompts,
  reviewSystemPrompt,
  toolSystemPrompt,
  type AdvisorPromptPresetLike,
} from './prompts.ts'
import { extractSystemPrompt, serializeTranscript } from './transcript.ts'
import {
  estimateTextTokens, MIN_TRANSCRIPT_BUDGET_TOKENS, resolveAdvisorContextWindow, resolveAdvisorInputLimit,
  resolveAdvisorOutputBudget, resolveTranscriptBudget, TRANSCRIPT_IMAGE_TOKEN_ESTIMATE,
} from './budget.ts'
import type {
  AdvisorOutcome,
  AdvisorResult,
  AdvisorSelection,
  AdvisorUsage,
  HostMessage,
  HostAgent,
} from './types.ts'

export const ADVISOR_CALL_TIMEOUT_MS = 5 * 60_000
export const ADVISOR_LIMIT_HINT_MS = 35_000
/** Automatic (non-tool) reviews get a small bounded retry budget so a dead provider cannot block every step. */
export const AUTO_REVIEW_MAX_RETRIES = 2
export const AUTO_REVIEW_MAX_RETRY_WAIT_MS = 30_000
export const MAX_IMAGE_OFFLOAD_RETRIES = 2
export const ADVISOR_REVIEW_CUSTOM_TYPE = 'advisor-review'
export const ADVISOR_SOURCE_KIND = 'advisor-review'

export type ConsultationKind = 'tool' | 'proactive' | 'final'

export interface ConsultationRequest {
  sessionId: string
  kind: ConsultationKind
  selection: AdvisorSelection
  messages: readonly HostMessage[]
  canAskUser?: boolean
  signal: AbortSignal
  steps?: number
  promptPreset?: AdvisorPromptPresetLike
  /** Sanitized, bounded Timeline snapshot; metadata only, never instructions. */
  timelineContext?: string
}

export interface AdvisorDependencies {
  llm: {
    stream(options: Record<string, unknown>): AsyncIterable<any>
    resolveModelInfo?(provider: string, model: string, signal?: AbortSignal): Promise<any>
    prepareCall?(config: Record<string, unknown>, signal?: AbortSignal): Promise<any>
  }
  timeoutMs?: number
  nowMs?: () => number
  maxAdviceChars?: number
  /** Optional resolved DSH provider retry policy for hosts/tests without llm.prepareCall. */
  retryPolicy?: AdvisorRetryPolicy
  random?: () => number
}

/** Subset of DSH's ResolvedRetryPolicy used by one-shot advisor requests. */
export interface AdvisorRetryPolicy {
  mode: 'normal' | 'always'
  maxRetries?: number
  retryableCodes?: readonly string[]
  initialDelayMs: number
  maxDelayMs: number
  jitterRatio: number
}

const MAX_REASON_LENGTH = 200
const ADVISOR_TIMEOUT_REASON = 'AdvisorCallTimeout'

class AdvisorTimeoutError extends Error {
  constructor() {
    super('The advisor call reached its time limit.')
    this.name = ADVISOR_TIMEOUT_REASON
  }
}

function count(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

function errorText(error: unknown): string {
  if (error instanceof Error) return error.message
  return typeof error === 'string' ? error : ''
}

/** First non-empty line of an error, bounded to fit a tool result or log field. */
export function shortReason(error: unknown): string {
  const firstLine = errorText(error).split(/\r?\n/u).find(line => line.trim())?.trim()
  if (!firstLine) return 'the request failed'
  return firstLine.length > MAX_REASON_LENGTH ? `${firstLine.slice(0, MAX_REASON_LENGTH - 1)}…` : firstLine
}

export function providerFailureText(reason: string): string {
  return `The advisor returned no advice (${reason}). Continue with your own judgement.`
}

/** NO_CONCERNS, also wrapped in Markdown emphasis/code marks or trailing punctuation. */
export function isNoConcerns(advice: string): boolean {
  return advice.replace(/^[*_`\s]+|[*_`.!\s]+$/gu, '') === NO_CONCERNS
}

export function fitAdvice(advice: string, maxChars = MAX_ADVICE_CHARS): string {
  return advice.length > maxChars ? `${advice.slice(0, maxChars)}${ADVICE_CUT_NOTE}` : advice
}

/** Escape closing tags in advice so quoted text cannot end the wrapper it sits in. */
export function escapeReviewTags(text: string): string {
  return text
    .replace(/<\/\s*(system-reminder|advisor-review|advice)\b[^>]*>/giu, (_match, tag: string) => `&lt;/${tag}&gt;`)
}

/** The hidden user context around advice injected into the main conversation. */
export function wrapReviewMessage(text: string): string {
  return `${REVIEW_OPENING_TAG}\n${text}\n${REVIEW_CLOSING_TAG}`
}

export function adviceText(advice: string, final: boolean, maxChars = MAX_ADVICE_CHARS, promptPreset?: AdvisorPromptPresetLike): string {
  const prompts = effectivePrompts(promptPreset, false)
  const preamble = final ? prompts.finalReviewPreamble : prompts.reviewPreamble
  return `${preamble}\n\n<advice>\n${escapeReviewTags(fitAdvice(advice, maxChars))}\n</advice>`
}

/** A compact, safe one-line summary for the context-injection row in DSH. */
export function summaryForAdvice(advice: string): string {
  const line = advice.split(/\r?\n/u).map(part => part.replace(/^[#>*\-\d.\s]+/, '').trim()).find(Boolean) ?? ''
  const clean = line || '发现需要检查的问题'
  return clean.length > 64 ? `${clean.slice(0, 63)}…` : clean
}

export interface AdvisorContextMessage {
  id: string
  role: 'user'
  content: { type: 'text'; text: string }[]
  source: { kind: string; form: 'notice'; summary: string }
}

export function createAdvisorContextMessage(text: string, summary: string): AdvisorContextMessage {
  return {
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: { kind: ADVISOR_SOURCE_KIND, form: 'notice', summary },
  }
}

function usageOf(raw: any): AdvisorUsage | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  return {
    inputTokens: count(raw.inputTokens),
    outputTokens: count(raw.outputTokens),
    cacheReadTokens: count(raw.cacheReadTokens),
    cacheWriteTokens: count(raw.cacheWriteTokens),
  }
}

function withTimeout<T>(run: (signal: AbortSignal) => Promise<T>, outer: AbortSignal, timeoutMs: number): Promise<T> {
  const controller = new AbortController()
  const signal = typeof AbortSignal.any === 'function' ? AbortSignal.any([outer, controller.signal]) : controller.signal
  let forward: (() => void) | undefined
  if (typeof AbortSignal.any !== 'function') {
    forward = () => controller.abort(outer.reason)
    if (outer.aborted) forward()
    else outer.addEventListener('abort', forward, { once: true })
  }
  // Enforce the deadline and outer cancellation even if model resolution or a
  // provider stream ignores AbortSignal. The losing run keeps its rejection
  // handler attached below, so a late failure is observed and never unhandled.
  return new Promise<T>((resolve, reject) => {
    let settled = false
    const cleanup = (): void => {
      clearTimeout(timer)
      outer.removeEventListener('abort', onOuterAbort)
      if (forward) outer.removeEventListener('abort', forward)
    }
    const settle = (fn: () => void): void => {
      if (settled) return
      settled = true
      cleanup()
      fn()
    }
    const onOuterAbort = (): void => {
      const reason = outer.reason instanceof Error ? outer.reason : new Error('The advisor call was cancelled.')
      controller.abort(reason)
      settle(() => reject(reason))
    }
    const timer = setTimeout(() => {
      const error = new AdvisorTimeoutError()
      controller.abort(error)
      settle(() => reject(error))
    }, timeoutMs)
    timer.unref?.()
    if (outer.aborted) {
      onOuterAbort()
      return
    }
    outer.addEventListener('abort', onOuterAbort, { once: true })
    run(signal).then(
      value => settle(() => resolve(value)),
      (error: unknown) => settle(() => reject(error)),
    )
  })
}

function normalizeRetryPolicy(raw: any): AdvisorRetryPolicy | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  if (raw.mode !== 'normal' && raw.mode !== 'always') return undefined
  const initialDelayMs = Number(raw.initialDelayMs)
  const maxDelayMs = Number(raw.maxDelayMs)
  const jitterRatio = Number(raw.jitterRatio)
  if (!Number.isFinite(initialDelayMs) || initialDelayMs < 0 || !Number.isFinite(maxDelayMs) || maxDelayMs < initialDelayMs || !Number.isFinite(jitterRatio) || jitterRatio < 0 || jitterRatio > 1) return undefined
  if (raw.mode === 'normal') {
    if (!Number.isSafeInteger(raw.maxRetries) || raw.maxRetries < 0) return undefined
    if (!Array.isArray(raw.retryableCodes)) return undefined
    return { mode: 'normal', maxRetries: raw.maxRetries, retryableCodes: raw.retryableCodes.filter((code: unknown) => typeof code === 'string'), initialDelayMs, maxDelayMs, jitterRatio }
  }
  return { mode: 'always', initialDelayMs, maxDelayMs, jitterRatio }
}

/** Same bounded exponential backoff + symmetric jitter as DSH dsh-llm-retry. */
function localRetryDelay(policy: AdvisorRetryPolicy, retryNumber: number, random: () => number): number {
  const exponent = Math.min(retryNumber - 1, 1024)
  const exponential = Math.min(policy.initialDelayMs * 2 ** exponent, policy.maxDelayMs)
  const jitter = 1 - policy.jitterRatio + 2 * policy.jitterRatio * Math.min(1, Math.max(0, random()))
  return Math.min(exponential * jitter, policy.maxDelayMs)
}

/** Undefined means do not retry this failure; otherwise milliseconds to wait before the next attempt. */
function retryDelayFor(policy: AdvisorRetryPolicy, failure: any, retriesDone: number, random: () => number): number | undefined {
  if (policy.mode === 'normal') {
    if (!policy.retryableCodes?.includes(failure?.code)) return undefined
    if (retriesDone >= (policy.maxRetries ?? 0)) return undefined
  }
  const retryAfter = failure?.providerRetryAfterMs
  if (typeof retryAfter === 'number' && Number.isFinite(retryAfter) && retryAfter > 0) {
    if (retryAfter <= policy.maxDelayMs) return retryAfter
    if (policy.mode === 'normal') return undefined
  }
  return localRetryDelay(policy, retriesDone + 1, random)
}

/** Wait for a retry, but settle false immediately on timeout or outer cancellation. */
function waitForRetry(delayMs: number, signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false)
  return new Promise<boolean>(resolve => {
    const onAbort = (): void => { clearTimeout(timer); resolve(false) }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve(!signal.aborted)
    }, Math.max(0, delayMs))
    timer.unref?.()
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

function baseResult(request: ConsultationRequest, startedAt: number, now: () => number): Pick<AdvisorResult, 'durationMs' | 'provider' | 'model' | 'reasoningEffort' | 'omittedMessages'> {
  return {
    durationMs: Math.max(0, now() - startedAt),
    provider: request.selection.provider,
    model: request.selection.model,
    reasoningEffort: request.selection.reasoningEffort,
    omittedMessages: 0,
  }
}

function settleWithoutAdvice(
  outcome: AdvisorOutcome,
  text: string,
  request: ConsultationRequest,
  startedAt: number,
  now: () => number,
  extra: Partial<AdvisorResult> = {},
): AdvisorResult {
  return {
    ...baseResult(request, startedAt, now),
    outcome,
    text,
    modelText: text,
    displayText: text,
    ...extra,
  }
}

/**
 * Run one reviewer consultation. Every failure becomes a settlement; this
 * function never throws. A timeout bounds model resolution, the stream and
 * reading the model's response together.
 */
export async function runConsultation(deps: AdvisorDependencies, request: ConsultationRequest): Promise<AdvisorResult> {
  const now = deps.nowMs ?? Date.now
  const startedAt = now()
  const { selection, kind } = request
  if (!selection.provider || !selection.model) {
    return settleWithoutAdvice('model_unavailable', ADVISOR_TEXTS.unavailable, request, startedAt, now)
  }
  if (request.signal.aborted) {
    return settleWithoutAdvice('cancelled', ADVISOR_TEXTS.cancelled, request, startedAt, now)
  }
  let omittedMessages = 0

  try {
    return await withTimeout(async (signal) => {
      let info: any
      try {
        info = deps.llm.resolveModelInfo ? await deps.llm.resolveModelInfo(selection.provider, selection.model, signal) : undefined
      } catch (error) {
        if (signal.aborted) {
          if (request.signal.aborted) return settleWithoutAdvice('cancelled', ADVISOR_TEXTS.cancelled, request, startedAt, now)
          if (signal.reason instanceof AdvisorTimeoutError || (signal.reason instanceof Error && signal.reason.name === ADVISOR_TIMEOUT_REASON)) {
            return settleWithoutAdvice('timed_out', ADVISOR_TEXTS.timedOut, request, startedAt, now)
          }
          return settleWithoutAdvice('cancelled', ADVISOR_TEXTS.cancelled, request, startedAt, now)
        }
        return settleWithoutAdvice('model_unavailable', ADVISOR_TEXTS.unavailable, request, startedAt, now)
      }
      if (signal.aborted) {
        if (request.signal.aborted) return settleWithoutAdvice('cancelled', ADVISOR_TEXTS.cancelled, request, startedAt, now)
        return settleWithoutAdvice('cancelled', ADVISOR_TEXTS.cancelled, request, startedAt, now)
      }
      // Model capability comes from DSH's normalized exact-model metadata.
      // Missing metadata is treated as text-only: images are never sent to a
      // model that has not declared image input support.
      const supportsImages = Array.isArray(info?.inputModalities) && info.inputModalities.includes('image')
      const prompts = effectivePrompts(request.promptPreset, supportsImages)
      const baseSystemPrompt = kind === 'tool' ? prompts.toolSystemPrompt : kind === 'final' ? prompts.finalSystemPrompt : prompts.proactiveSystemPrompt
      // Keep the system prompt byte-stable for a given preset/model. Volatile
      // per-review data (the Timeline snapshot and its review instructions)
      // lives at the transcript tail, so it cannot invalidate the cached system
      // and task-head prefix when the task tree changes.
      const systemPrompt = baseSystemPrompt

      const abortedSettlement = (): AdvisorResult => {
        const base = baseResult(request, startedAt, now)
        const reason = signal.reason
        if (reason instanceof AdvisorTimeoutError || (reason instanceof Error && reason.name === ADVISOR_TIMEOUT_REASON)) {
          return { ...base, omittedMessages, outcome: 'timed_out', text: ADVISOR_TEXTS.timedOut, modelText: ADVISOR_TEXTS.timedOut, displayText: ADVISOR_TEXTS.timedOut }
        }
        return { ...base, omittedMessages, outcome: 'cancelled', text: ADVISOR_TEXTS.cancelled, modelText: ADVISOR_TEXTS.cancelled, displayText: ADVISOR_TEXTS.cancelled }
      }

      // Resolve the adapter's provider-owned retry policy once (DSH's prepared
      // call captures it). The actual attempts still go through ctx.llm.stream
      // because a PreparedLlmCall handle can only be dispatched once.
      let retryPolicy = normalizeRetryPolicy(deps.retryPolicy)
      let callConfig: Record<string, unknown> | undefined
      if (!retryPolicy && typeof deps.llm.prepareCall === 'function') {
        try {
          const prepared = await deps.llm.prepareCall({
            provider: selection.provider,
            model: selection.model,
            ...(selection.reasoningEffort ? { reasoningEffort: selection.reasoningEffort } : {}),
          }, signal)
          if (signal.aborted) return abortedSettlement()
          retryPolicy = normalizeRetryPolicy(prepared?.retryPolicy)
          if (prepared?.config && typeof prepared.config === 'object'
            && prepared.config.provider === selection.provider && prepared.config.model === selection.model) {
            callConfig = prepared.config
          }
        } catch {
          if (signal.aborted) return abortedSettlement()
          // A host without prepared-call support, or an adapter whose policy
          // cannot be captured, still gets the normal direct stream attempt.
        }
      }

      // The prepared config carries the adapter's real maxTokens. The advisor
      // sends an explicit bounded maxTokens below, so the transcript budget and
      // the actual request reserve the same completion allowance.
      const requestedOutput = typeof callConfig?.maxTokens === 'number' && callConfig.maxTokens > 0
        ? callConfig.maxTokens
        : info?.defaultMaxTokens
      // The advisor normally uses the selected model's real context window. A
      // per-selection override may only shrink it; all advisor-side budgets and
      // the final materialized-request check use this same effective window.
      const effectiveWindow = resolveAdvisorContextWindow(info?.context?.contextWindow, selection.contextWindow)
      const outputBudget = resolveAdvisorOutputBudget(effectiveWindow, requestedOutput)
      // Provider hard input limit minus the advisor's own system prompt, then
      // token-budgeted deterministic transcript slicing (first task + newest
      // messages; never an extra LLM compaction call). Missing metadata falls
      // back to 128K/8K defaults. Custom prompts are measured as sent.
      const budgetTokens = resolveTranscriptBudget(effectiveWindow, outputBudget, systemPrompt)
      if (budgetTokens < MIN_TRANSCRIPT_BUDGET_TOKENS) {
        const message = `The advisor prompt is too large for the advisor's effective context window (${effectiveWindow} tokens; ${systemPrompt.length} system-prompt characters leave no room for the conversation). Shorten the preset, raise the advisor context window, or choose a model with a larger context window.`
        const base = baseResult(request, startedAt, now)
        return {
          ...base, omittedMessages: 0, outcome: 'provider_error', text: message, modelText: message, displayText: message,
          failureReason: 'advisor prompt exceeds model context window',
        }
      }
      const closingNote = [request.timelineContext, kind === 'proactive' ? prompts.proactiveNote : kind === 'final' ? prompts.finalNote : undefined].filter(Boolean).join('\n\n') || undefined
      const buildTranscript = (maxInlineImages?: number) => {
        const next = serializeTranscript({
          systemPrompt: extractSystemPrompt(request.messages),
          messages: request.messages,
          canAskUser: request.canAskUser,
          closingNote,
          budgetTokens,
          supportsImages,
          ...(maxInlineImages === undefined ? {} : { maxInlineImages }),
        })
        omittedMessages = next.omittedMessages
        return next
      }
      let transcript = buildTranscript()
      // serializeTranscript deliberately keeps the newest message even when it
      // alone exceeds the budget. Recheck the final materialized request before
      // sending: system + every text/image block + explicit maxTokens must fit.
      const inputLimit = resolveAdvisorInputLimit(effectiveWindow, outputBudget)
      let finalInputTokens = estimateTextTokens(systemPrompt)
      for (const block of transcript.content) {
        if (block.type === 'text') finalInputTokens += estimateTextTokens(block.text)
        else if (block.type === 'image') finalInputTokens += TRANSCRIPT_IMAGE_TOKEN_ESTIMATE
      }
      if (finalInputTokens > inputLimit) {
        const message = `The advisor request does not fit the advisor's safe input budget even after transcript trimming (input ${finalInputTokens} tokens; allowed input ${inputLimit}; reserved output ${outputBudget}; effective advisor window ${effectiveWindow}). Send a smaller newest message, raise the advisor context window, lower the output allowance, or choose a model with a larger context window.`
        const base = baseResult(request, startedAt, now)
        return {
          ...base, omittedMessages, outcome: 'provider_error', text: message, modelText: message, displayText: message,
          failureReason: 'advisor request exceeds safe input budget after transcript trimming',
        }
      }

      let text = ''
      let usage: AdvisorUsage | undefined
      let finish: any
      const random = deps.random ?? Math.random
      let retriesDone = 0
      let automaticRetryWaitMs = 0
      let imageRetriesDone = 0
      for (;;) {
        text = ''
        usage = undefined
        finish = undefined
        try {
          for await (const chunk of deps.llm.stream({
            ...(callConfig ?? {}),
            provider: selection.provider,
            model: selection.model,
            ...(selection.reasoningEffort ? { reasoningEffort: selection.reasoningEffort } : {}),
            maxTokens: outputBudget,
            system: systemPrompt,
            messages: [{ role: 'user', content: transcript.content }],
            // DSH adapters use this as a route/cache-affinity identity. Keep the
            // advisor's prefix cache separate from the main conversation, matching
            // the reference's `${sessionId}:advisor` cache key.
            sessionId: `${request.sessionId}:advisor`,
            signal,
          })) {
            if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text
            else if (chunk?.type === 'usage') usage = usageOf(chunk.usage)
            else if (chunk?.type === 'finish') finish = chunk.reason
          }
        } catch (error: any) {
          if (signal.aborted) break
          const failure = error?.failure && typeof error.failure === 'object' ? error.failure : { code: error?.code, message: error instanceof Error ? error.message : String(error) }
          // DSH adapters throw TRANSPORT/auth failures as LlmError; historically
          // those settled immediately rather than consuming the retry policy.
          // Only convert the thrown image-budget failure so it can use the
          // local inline-image downgrade below without lengthening other waits.
          const imageBudget = failure.code === 'IMAGE_OFFLOAD_REQUIRED'
            || /base64 request images exceed the route budget|must be offloaded/i.test(String(failure.message ?? ''))
          if (!imageBudget) throw error
          finish = { kind: 'error', failure }
        }
        if (signal.aborted) break
        // A direct one-shot call bypasses DSH's agent-loop image offload hook.
        // When the route reports its base64 image budget is exceeded, retry the
        // advisor locally with the oldest N occurrences replaced by placeholders;
        // never mutate the main session's attachments. Each step strictly lowers
        // the inline image count, so this cannot loop forever.
        const failedImageBudget = finish?.kind === 'error' && (
          finish.failure?.code === 'IMAGE_OFFLOAD_REQUIRED'
            || /base64 request images exceed the route budget|must be offloaded/i.test(String(finish.failure?.message ?? ''))
        )
        if (failedImageBudget && imageRetriesDone < MAX_IMAGE_OFFLOAD_RETRIES && transcript.content.some(block => block.type === 'image')) {
          const failure = finish.failure ?? {}
            const retained = transcript.content.filter(block => block.type === 'image').length
            const stated = /(\d+)\s+more oldest occurrence/i.exec(String(failure.message ?? ''))
            const requestedDrop = Number.isFinite(failure.offloadImages) && failure.offloadImages > 0
              ? Math.trunc(failure.offloadImages)
              : stated
                ? Math.max(1, Number(stated[1]))
                : retained
            const nextLimit = Math.max(0, retained - Math.max(1, requestedDrop))
            if (nextLimit < retained) {
              const retried = buildTranscript(nextLimit)
              const remaining = retried.content.filter(block => block.type === 'image').length
              if (remaining < retained) {
                transcript = retried
                imageRetriesDone += 1
                continue
              }
            }
        }
        // Retry only transient/eligible failures, with the same provider
        // policy, providerRetryAfter support and bounded jittered backoff used
        // by DSH agent requests. The outer 5-minute deadline still bounds all
        // attempts and retries; partial text from a failed attempt is discarded.
        const authenticationFailure = finish?.kind === 'error' && (
          ['AUTH', 'MISSING_CREDENTIAL', 'UNAUTHORIZED', 'FORBIDDEN'].includes(String(finish.failure?.code ?? ''))
          || /authentication fails|api[ _-]?key.{0,24}(invalid|missing|expired)|invalid.{0,24}api[ _-]?key|unauthorized|\b401\b|\b403\b/i.test(String(finish.failure?.message ?? ''))
        )
        if (retryPolicy && !authenticationFailure && !failedImageBudget && (finish?.kind === 'error' || finish?.kind === 'aborted')) {
          const delay = retryDelayFor(retryPolicy, finish.failure, retriesDone, random)
          const automatic = kind !== 'tool'
          const automaticBudgetAllows = !automatic
            || (retriesDone < AUTO_REVIEW_MAX_RETRIES && automaticRetryWaitMs + (delay ?? 0) <= AUTO_REVIEW_MAX_RETRY_WAIT_MS)
          if (delay !== undefined && automaticBudgetAllows) {
            retriesDone += 1
            if (automatic) automaticRetryWaitMs += delay
            if (!(await waitForRetry(delay, signal))) break
            continue
          }
        }
        break
      }

 const contextStats = {
 contextWindow: effectiveWindow,
 contextUsedTokens: usage ? usage.inputTokens + usage.cacheReadTokens + usage.cacheWriteTokens : finalInputTokens,
 }
      const base = baseResult(request, startedAt, now)
      if (signal.aborted) return abortedSettlement()
      if (finish && (finish.kind === 'error' || finish.kind === 'aborted')) {
        const reason = shortReason(finish.failure?.message ?? `stopped with ${finish.kind}`)
        const message = providerFailureText(reason)
        return { ...base, ...contextStats, omittedMessages, outcome: 'provider_error', text: message, modelText: message, displayText: message, failureReason: reason, ...(typeof finish.failure?.code === 'string' ? { failureCode: finish.failure.code } : {}), ...(usage ? { usage } : {}) }
      }

      const raw = text.trim()
      const truncated = finish?.kind === 'max-tokens'
      if (!raw) {
        const reason = truncated ? 'the advisor model reached its output limit before writing advice' : 'the advisor model returned an empty response'
        const message = providerFailureText(reason)
        return { ...base, ...contextStats, omittedMessages, outcome: 'provider_error', text: message, modelText: message, displayText: message, failureReason: reason, ...(usage ? { usage } : {}) }
      }

      if (kind !== 'tool' && isNoConcerns(raw)) {
        return { ...base, ...contextStats, omittedMessages, outcome: 'no_concerns', text: NO_CONCERNS, modelText: prompts.noConcernsText, displayText: '', ...(usage ? { usage } : {}) }
      }
      if (kind !== 'tool') {
        const fitted = fitAdvice(raw, deps.maxAdviceChars)
        return { ...base, ...contextStats, omittedMessages, outcome: truncated ? 'truncated' : 'advice', text: fitted, modelText: fitted, displayText: fitted, ...(usage ? { usage } : {}) }
      }
      const finalText = truncated ? `${raw}${ADVISOR_TEXTS.truncatedNote}` : raw
      return { ...base, ...contextStats, omittedMessages, outcome: truncated ? 'truncated' : 'advice', text: finalText, modelText: finalText, displayText: finalText, ...(usage ? { usage } : {}) }
    }, request.signal, deps.timeoutMs ?? ADVISOR_CALL_TIMEOUT_MS)
  } catch (error) {
    if (error instanceof AdvisorTimeoutError) {
      return { ...settleWithoutAdvice('timed_out', ADVISOR_TEXTS.timedOut, request, startedAt, now), omittedMessages }
    }
    if (request.signal.aborted) {
      return { ...settleWithoutAdvice('cancelled', ADVISOR_TEXTS.cancelled, request, startedAt, now), omittedMessages }
    }
    const reason = shortReason(error)
    const message = providerFailureText(reason)
    const code = error && typeof error === 'object' && typeof (error as any).code === 'string' ? (error as any).code : undefined
    return { ...settleWithoutAdvice('provider_error', message, request, startedAt, now), omittedMessages, failureReason: reason, ...(code ? { failureCode: code } : {}) }
  }
}

/** Capture the current conversation for a tool-mode consultation. */
export function captureForTool(agent: HostAgent | undefined, canAskUser: boolean) {
  const messages = agent?.session.deriveMessages?.() ?? []
  return { messages, canAskUser }
}