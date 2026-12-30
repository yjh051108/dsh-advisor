/**
 * DSH host plugin: an independent Advisor-mode implementation for DeepSeek
 * Harness, inspired by the advisor functionality of the reference Code. Tool mode
 * exposes the zero-argument `advisor` tool; proactive mode reviews after
 * N steps and before final delivery.
 */
import {
  ADVISOR_CALL_TIMEOUT_MS,
  ADVISOR_LIMIT_HINT_MS,
  AUTO_REVIEW_MAX_RETRIES,
  AUTO_REVIEW_MAX_RETRY_WAIT_MS,
  MAX_IMAGE_OFFLOAD_RETRIES,
  adviceText,
  createAdvisorContextMessage,
  fitAdvice,
  isNoConcerns,
  runConsultation,
  summaryForAdvice,
  wrapReviewMessage,
  type ConsultationKind,
  type AdvisorContextMessage,
  type AdvisorDependencies,
} from './advisor.ts'
import { AdvisorActivityHub, ADVISOR_ACTIVITY_PATH } from './activity.ts'
import { checkAdvisorUpdate, shouldCheckAdvisorUpdate, ADVISOR_UPDATE_INTERVAL_MS } from './update.ts'
import { goalCompletedInStretch } from './goal.ts'
import { readTimelineContext, buildTimelineContext } from './timeline-context.ts'
import { estimateTextTokens, resolveAdvisorInputLimit, resolveMainWorkingLimit, TRANSCRIPT_IMAGE_TOKEN_ESTIMATE } from './budget.ts'
import {
  activeBinding,
  Config,
  DEFAULT_REVIEW_EVERY_STEPS,
  MAX_REVIEW_EVERY_STEPS,
  MAX_PROMPT_PRESETS,
  MAX_PROMPT_FIELD_CHARS,
  PROMPT_PRESET_FIELDS,
  readLiveConfig,
  selectionForSession,
  promptPresetForSession,
  normalizePromptPreset,
} from './config.ts'
import {
  ADVISOR_SYSTEM_PROMPT_GUIDANCE,
  ADVISOR_TEXTS,
  ADVISOR_TOOL_DESCRIPTION,
  ADVICE_CUT_NOTE,
  MAX_ADVICE_CHARS,
  NO_CONCERNS,
  NO_CONCERNS_MODEL_TEXT,
  toolSystemPrompt,
  reviewSystemPrompt,
  effectivePrompts,
} from './prompts.ts'
import {
  isReminderOnlyUser,
  serializeTranscript,
} from './transcript.ts'
import type {
  AdvisorActivity,
  AdvisorConfig,
  AdvisorResult,
  AdvisorSettlement,
  HostAgent,
} from './types.ts'

export { Config, ADVISOR_ACTIVITY_PATH }
export { checkAdvisorUpdate, shouldCheckAdvisorUpdate, installedAdvisorVersion, compareVersions, ADVISOR_PACKAGE_NAME, ADVISOR_GITHUB_REPO, ADVISOR_UPDATE_INTERVAL_MS } from './update.ts'
export { readTimelineContext, buildTimelineContext } from './timeline-context.ts'
export { runConsultation, fitAdvice, isNoConcerns, summaryForAdvice, wrapReviewMessage, adviceText }
export { AdvisorActivityHub }
export { readLiveConfig, activeBinding, promptPresetForSession, normalizePromptPreset, DEFAULT_REVIEW_EVERY_STEPS, MAX_REVIEW_EVERY_STEPS, MAX_PROMPT_PRESETS, MAX_PROMPT_FIELD_CHARS, PROMPT_PRESET_FIELDS }
export { serializeTranscript }
export { omittedBriefBudget, buildOmittedBrief, hasBriefCandidates, OMITTED_BRIEF_HEADER, OMITTED_BRIEF_FOOTER, OMITTED_BRIEF_MAX_TOKENS, OMITTED_BRIEF_MIN_TOKENS } from './brief.ts'
export { goalCompletedInStretch, isAcceptedGoalCompletionResult } from './goal.ts'
export { toolSystemPrompt, reviewSystemPrompt, ADVISOR_SYSTEM_PROMPT_GUIDANCE, ADVISOR_TOOL_DESCRIPTION, NO_CONCERNS }
export { effectivePrompts, builtinPromptValues } from './prompts.ts'
export { ADVISOR_CALL_TIMEOUT_MS, ADVISOR_LIMIT_HINT_MS, AUTO_REVIEW_MAX_RETRIES, AUTO_REVIEW_MAX_RETRY_WAIT_MS, MAX_IMAGE_OFFLOAD_RETRIES, MAX_ADVICE_CHARS, ADVICE_CUT_NOTE }
export {
  estimateTextTokens,
  resolveAdvisorInputLimit,
  resolveAdvisorOutputBudget,
  resolveAdvisorContextWindow,
  resolveMainWorkingLimit,
  resolveTranscriptBudget,
  DEFAULT_CONTEXT_WINDOW,
  DEFAULT_ADVISOR_CONTEXT_WINDOW,
  DEFAULT_MAX_OUTPUT_TOKENS,
  MIN_ADVISOR_CONTEXT_WINDOW,
  MAX_ADVISOR_CONTEXT_WINDOW,
  normalizeContextWindowOverride,
  TRANSCRIPT_IMAGE_TOKEN_ESTIMATE,
} from './budget.ts'

/** Required DSH services; webServer is optional and reached through ctx.inject. */
export const inject = ['tools', 'systemPrompt', 'agents', 'llm']
export const name = 'dsh-advisor'

const ADVISOR_TOOL_NAME = 'advisor'
const ASK_USER_TOOL_NAME = 'ask_user_question'
const MAX_ACTIVITY_TEXT = 6_500

interface SessionRuntimeState {
  turn: number
  currentStep: number
  lastReviewedStep: number
  awaitingFinalResponse: boolean
  finalInFlight: boolean
  compactedInStretch: boolean
  mainSelection: { provider: string; model: string; reasoningEffort?: string } | null
  lastMode: string | null
}

interface AutoReviewBackoff {
  key: string
  until: number
  failures: number
  outcome: string
}

const AUTO_REVIEW_BASE_BACKOFF_MS = 5 * 60_000
const AUTO_REVIEW_MAX_BACKOFF_MS = 30 * 60_000
const AUTO_REVIEW_AUTH_BACKOFF_MS = 30 * 60_000
const AUTO_REVIEW_UNAVAILABLE_BACKOFF_MS = 5 * 60_000

function isAuthenticationFailure(reason: string, code?: string): boolean {
  if (['AUTH', 'MISSING_CREDENTIAL', 'UNAUTHORIZED', 'FORBIDDEN'].includes(String(code ?? ''))) return true
  return /authentication fails|api[ _-]?key.{0,24}(invalid|missing|expired)|invalid.{0,24}api[ _-]?key|unauthorized|\b401\b|\b403\b/i.test(reason)
}

function freshState(turn: number): SessionRuntimeState {
  return { turn, currentStep: 0, lastReviewedStep: 0, awaitingFinalResponse: false, finalInFlight: false, compactedInStretch: false, mainSelection: null, lastMode: null }
}

const ADMISSION_SAFETY_TOKENS = 256
const MAIN_TOOL_ESTIMATE_RESERVE = 8_192
const ADVICE_OVERFLOW_NOTE = "The advisor reviewed your work, but its advice does not fit the conversation's context window. Continue with your own judgement."
const ADVICE_OVERFLOW_SUMMARY = '顾问审阅：建议超出当前上下文窗口'

/**
 * The last persisted message the main model actually saw as work output.
 * Runtime reminders are skipped; a compaction checkpoint is a user message,
 * so it does not count as a tool result.
 */
function lastVisibleIsToolResult(agent: HostAgent): boolean {
  try {
    const messages = agent.session.deriveMessages()
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index]
      if (!message || message.role === 'system' || message.role === 'developer') continue
      if (message.role === 'user' && isReminderOnlyUser(message)) continue
      return message.role === 'tool' || message.role === 'toolResult'
    }
  } catch { /* a disposed or unreadable session cannot be reviewed */ }
  return false
}

function canAskUser(ctx: any, agent: HostAgent): boolean {
  try {
    return ctx.tools.get(ASK_USER_TOOL_NAME, agent) !== undefined
  } catch {
    return false
  }
}

function compactSummary(result: AdvisorResult, _kind: string): string {
  if (result.outcome === 'no_concerns') return '顾问审阅：没有发现问题'
  if (result.outcome === 'advice' || result.outcome === 'truncated') {
    return `顾问审阅：${summaryForAdvice(result.text)}`
  }
  if (result.outcome === 'timed_out') return '顾问审阅已停止：等待超时，主模型继续自行判断'
  if (result.outcome === 'cancelled') return '顾问审阅已取消'
  if (result.outcome === 'model_unavailable') return '顾问暂时不可用，主模型继续自行判断'
  return '顾问本次未能返回建议，主模型继续自行判断'
}

function noticeSummary(result: AdvisorResult, kind: ConsultationKind): string {
  if (result.outcome === 'no_concerns') return '没有发现问题'
  if (result.outcome === 'advice' || result.outcome === 'truncated') return summaryForAdvice(result.text)
  return compactSummary(result, kind).replace(/^顾问审阅：?/, '')
}

function createToolDefinition(deps: AdvisorDependencies, getCtx: () => any, readConfig: () => AdvisorConfig, getState: (sessionId: string) => SessionRuntimeState | undefined, onConsulted?: (sessionId: string, result: AdvisorResult) => void) {
  return {
    name: ADVISOR_TOOL_NAME,
    description: ADVISOR_TOOL_DESCRIPTION,
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    host: 'independent',
    output: {
      schema: { type: 'string' },
      render: (_args: unknown, value: unknown) => [{ type: 'text', text: typeof value === 'string' ? value : String(value ?? '') }],
    },
    execute: async (_args: unknown, exec: any): Promise<string> => {
      const ctx = getCtx()
      const agent = exec?.agent as HostAgent | undefined
      if (!agent) return ADVISOR_TEXTS.unavailable
      const cfg = readConfig()
      const binding = activeBinding(cfg, agent.session.id, getState(agent.session.id)?.mainSelection)
      if (!binding || binding.mode !== 'tool') return ADVISOR_TEXTS.unavailable
      let messages: any
      try {
        messages = agent.session.deriveMessages()
      } catch (error) {
        try { ctx.logger?.warn?.('[dsh-advisor] could not capture transcript: %o', error) } catch { /* logging only */ }
        return ADVISOR_TEXTS.unavailable
      }
      let result: AdvisorResult
      try {
        result = await runConsultation(deps, {
          sessionId: agent.session.id,
          kind: 'tool',
          selection: binding.selection,
          messages,
          canAskUser: canAskUser(ctx, agent),
          signal: exec?.signal ?? new AbortController().signal,
          promptPreset: promptPresetForSession(cfg, agent.session.id),
          timelineContext: readTimelineContext(ctx, agent.session),
        })
      } catch (error) {
        // runConsultation is total by contract; keep the tool from ever throwing into the agent loop.
        try { ctx.logger?.warn?.('[dsh-advisor] tool consultation threw unexpectedly: %o', error) } catch { /* logging only */ }
        return ADVISOR_TEXTS.unavailable
      }
      try { ctx.logger?.info?.('[dsh-advisor] tool consultation settled: %o', { sessionId: agent.session.id, provider: binding.selection.provider, model: binding.selection.model, outcome: result.outcome, durationMs: result.durationMs, usage: result.usage }) } catch { /* logging must not affect advice */ }
 try { onConsulted?.(agent.session.id, result) } catch { /* stats must not affect advice */ }
      return result.modelText
    },
  }
}

/**
 * Cordis plugin body.
 * @param ctx host Context with tools, systemPrompt, agents and llm.
 * @param configInput volatile Loader config reference or a plain snapshot.
 */
export function apply(ctx: any, configInput?: unknown, testOverrides?: Partial<AdvisorDependencies>): void {
  const readConfig = (): AdvisorConfig => readLiveConfig(configInput)
  const hub = new AdvisorActivityHub()
  const deps: AdvisorDependencies = { llm: ctx.llm, nowMs: Date.now, ...testOverrides }
  const states = new Map<string, SessionRuntimeState>()
  // DSH writes a compaction/summary event before the checkpoint replaces the
  // history. Remember it until the next pre-step consumes it, even if no state
  // exists yet for that session; bounded so idle manual compactions cannot
  // accumulate entries forever.
  const pendingCompactions = new Set<string>()
  // Automatic reviews pause after provider failures instead of blocking every
  // following step/turn. Manual advisor tool calls remain available. Settings
  // changes clear this map so a corrected key/model is tried immediately.
  const autoReviewBackoff = new Map<string, AutoReviewBackoff>()
  const visible = new WeakSet<object>()
  let disposed = false
 let updateTimer: ReturnType<typeof setTimeout> | undefined
 let updateCheckedAt = 0
 let updateChecking = false
 const toolDefinition = createToolDefinition(deps, () => ctx, readConfig, (sessionId) => states.get(sessionId), (sessionId, result) => { hub.recordUsage(sessionId, result) })

  const registry = {
    get(name: string, scope?: object) {
      if (name !== ADVISOR_TOOL_NAME) return undefined
      if (scope !== undefined && !visible.has(scope)) return undefined
      return describeFor(scope)
    },
    getAll(scope?: object) {
      if (scope !== undefined && !visible.has(scope)) return []
      return [describeFor(scope)]
    },
  }

  /** Custom "tool description" prompt is resolved per session at registration lookup time. */
  const describeFor = (scope?: any): any => {
    try {
      const sessionId = scope?.session?.id
      if (typeof sessionId === 'string') {
        const description = effectivePrompts(promptPresetForSession(readConfig(), sessionId), false).toolDescription
        if (description !== toolDefinition.description) return { ...toolDefinition, description }
      }
    } catch { /* fall back to built-in description */ }
    return toolDefinition
  }

  const offerTools = (agent: HostAgent): void => {
    if (disposed || !agent) return
    try {
      const cfg = readConfig()
      const binding = activeBinding(cfg, agent.session.id, states.get(agent.session.id)?.mainSelection)
      // followMain has no concrete provider/model until the first pre-step reports
      // the main selection. Offer the tool optimistically so it is visible from the start.
      const raw = selectionForSession(cfg, agent.session.id)
      const pendingFollowMain = cfg.enabled && cfg.mode === 'tool' && raw.enabled === true && raw.followMain === true
      if ((binding && binding.mode === 'tool') || pendingFollowMain) visible.add(agent)
      else visible.delete(agent)
    } catch { /* a disposed Agent is no longer ours to update */ }
  }

  const refreshAllAgents = (): void => {
    if (disposed) return
    let agents: HostAgent[] = []
    try { agents = ctx.agents.list() as HostAgent[] } catch { /* registry unavailable while unloading */ }
    for (const agent of agents) offerTools(agent)
  }

  const stateFor = (sessionId: string, turn: number): SessionRuntimeState => {
    let state = states.get(sessionId)
    if (!state || state.turn !== turn) {
      state = freshState(turn)
      states.set(sessionId, state)
    }
    return state
  }

  const probeMessageTokens = (final: boolean): number =>
    estimateTextTokens(wrapReviewMessage(adviceText('审'.repeat(MAX_ADVICE_CHARS + 1), final)))

  const pendingMessageTokens = (messages: unknown): number => {
    if (!Array.isArray(messages)) return 0
    let total = 0
    for (const message of messages as any[]) {
      if (!message || typeof message !== 'object') continue
      const content = Array.isArray(message.content) ? message.content : []
      for (const block of content) {
        if (block?.type === 'text' && typeof block.text === 'string') total += estimateTextTokens(block.text)
        else if (block?.type === 'image') total += TRANSCRIPT_IMAGE_TOKEN_ESTIMATE
      }
      total += 4
    }
    return total
  }

  /** Current main-request token pressure from DSH's token meter, or a conservative local fallback. */
  const mainUsedTokens = (agent: HostAgent, pendingMessages?: unknown): number | undefined => {
    const pending = pendingMessageTokens(pendingMessages)
    try {
      const meter = typeof ctx.get === 'function' ? ctx.get('tokenMeter') : undefined
      const measured = meter?.measure?.(agent.session)
      if (typeof measured?.totalTokens === 'number' && Number.isFinite(measured.totalTokens) && measured.totalTokens >= 0) return measured.totalTokens + pending
    } catch { /* optional service unavailable */ }
    try {
      let total = MAIN_TOOL_ESTIMATE_RESERVE
      for (const message of agent.session.deriveMessages()) {
        for (const block of message.content ?? []) {
          if (block.type === 'text' && typeof block.text === 'string') total += estimateTextTokens(block.text)
          else if (block.type === 'image') total += TRANSCRIPT_IMAGE_TOKEN_ESTIMATE
        }
        total += 4
      }
      return total + pending
    } catch {
      return undefined
    }
  }

  /**
   * the reference checks turn.canAppend with a max-size probe before paying for a
   * review, and replaces advice that cannot fit with a short overflow note.
   * DSH does not expose turn.canAppend; use the token-meter pressure and the
   * same provider hard-input limit as a conservative equivalent. If the main
   * model cannot be resolved we allow the review (do not silently disable it).
   */
  const mainHeadroom = async (agent: HostAgent, state: SessionRuntimeState, signal?: AbortSignal, pendingMessages?: unknown): Promise<number | undefined> => {
    const selection = state.mainSelection
    if (!selection || typeof ctx.llm?.resolveModelInfo !== 'function') return undefined
    let info: any
    try {
      info = await ctx.llm.resolveModelInfo(selection.provider, selection.model, signal)
    } catch {
      return undefined
    }
    if (signal?.aborted) return undefined
    const window = info?.context?.contextWindow
    if (typeof window !== 'number' || !Number.isFinite(window) || window <= 0) return undefined
    const used = mainUsedTokens(agent, pendingMessages)
    if (used === undefined) return undefined
    // DSH reserves the main request's real maxTokens (envelope override wins)
    // and compacts at its pressure threshold. Using a capped 16K output guess
    // here overestimated headroom and could inject advice into a nearly full
    // request. Prefer the live request envelope when the host exposes it.
    let requestMaxTokens: unknown
    try {
      const session: any = agent.session
      const header = typeof session.requestHeader === 'function' ? session.requestHeader() : undefined
      requestMaxTokens = header?.config?.maxTokens
    } catch { /* fall back to adapter default */ }
    const limit = resolveMainWorkingLimit(window, requestMaxTokens, info?.defaultMaxTokens)
    return limit - used
  }

  const reviewAdmitted = async (agent: HostAgent, state: SessionRuntimeState, final: boolean, signal?: AbortSignal, pendingMessages?: unknown): Promise<boolean> => {
    const headroom = await mainHeadroom(agent, state, signal, pendingMessages)
    if (headroom === undefined) return true
    return headroom >= probeMessageTokens(final) + ADMISSION_SAFETY_TOKENS
  }

  const reviewMessageFits = async (agent: HostAgent, state: SessionRuntimeState, message: AdvisorContextMessage, signal?: AbortSignal, pendingMessages?: unknown): Promise<boolean> => {
    const headroom = await mainHeadroom(agent, state, signal, pendingMessages)
    if (headroom === undefined) return true
    return headroom >= estimateTextTokens(message.content[0].text) + ADMISSION_SAFETY_TOKENS
  }

  const settleActivity = (activity: AdvisorActivity, result: AdvisorResult, kind: 'proactive' | 'final'): void => {
    const settlement: AdvisorSettlement = {
      id: activity.id,
      sessionId: activity.sessionId,
      kind,
      startedAt: activity.startedAt,
      durationMs: result.durationMs,
      outcome: result.outcome,
      displayText: (result.displayText || '').slice(0, MAX_ACTIVITY_TEXT),
      summary: noticeSummary(result, kind),
 provider: result.provider,
 model: result.model,
 omittedMessages: result.omittedMessages,
 ...(result.usage ? { usage: result.usage } : {}),
 ...(typeof result.contextWindow === 'number' ? { contextWindow: result.contextWindow } : {}),
 ...(typeof result.contextUsedTokens === 'number' ? { contextUsedTokens: result.contextUsedTokens } : {}),
      ...(result.failureReason ? { failureReason: result.failureReason } : {}),
    }
    hub.settle(settlement)
  }

  const autoReviewKey = (binding: NonNullable<ReturnType<typeof activeBinding>>): string =>
    `${binding.mode}|${binding.selection.provider}/${binding.selection.model}|${binding.selection.reasoningEffort ?? ''}|${binding.selection.contextWindow ?? 0}`

  /** Pause automatic reviews after provider failures. Tool calls and config changes are never paused by this. */
  const recordAutomaticReview = (
    sessionId: string,
    binding: NonNullable<ReturnType<typeof activeBinding>>,
    result: AdvisorResult,
  ): void => {
    if (result.outcome === 'advice' || result.outcome === 'truncated' || result.outcome === 'no_concerns') {
      autoReviewBackoff.delete(sessionId)
      return
    }
    if (result.outcome === 'cancelled') return
    const key = autoReviewKey(binding)
    const previous = autoReviewBackoff.get(sessionId)
    const failures = (previous?.key === key ? previous.failures : 0) + 1
    const reason = `${result.failureReason ?? ''} ${result.modelText ?? ''}`
    const delayMs = isAuthenticationFailure(reason, result.failureCode)
      ? AUTO_REVIEW_AUTH_BACKOFF_MS
      : result.outcome === 'model_unavailable'
        ? AUTO_REVIEW_UNAVAILABLE_BACKOFF_MS
        : Math.min(AUTO_REVIEW_MAX_BACKOFF_MS, AUTO_REVIEW_BASE_BACKOFF_MS * 2 ** Math.min(failures - 1, 8))
    autoReviewBackoff.set(sessionId, { key, until: Date.now() + delayMs, failures, outcome: result.outcome })
    try { ctx.logger?.info?.('[dsh-advisor] automatic review paused for %dms after %d failure(s): %s', delayMs, failures, result.outcome) } catch { /* logging only */ }
  }

  const automaticReviewPaused = (sessionId: string, binding: NonNullable<ReturnType<typeof activeBinding>>): boolean => {
    const backoff = autoReviewBackoff.get(sessionId)
    return Boolean(backoff && backoff.key === autoReviewKey(binding) && Date.now() < backoff.until)
  }

  const consultWithActivity = async (
    agent: HostAgent,
    binding: NonNullable<ReturnType<typeof activeBinding>>,
    kind: 'proactive' | 'final',
    steps: number,
    signal: AbortSignal,
  ): Promise<AdvisorResult> => {
    const promptPreset = promptPresetForSession(readConfig(), agent.session.id)
    const activity = hub.createActivity({
      sessionId: agent.session.id,
      kind,
      startedAt: Date.now(),
      provider: binding.selection.provider,
      model: binding.selection.model,
      reasoningEffort: binding.selection.reasoningEffort,
      steps,
    })
    hub.start(activity)
    let result: AdvisorResult
    try {
      const messages = agent.session.deriveMessages()
      result = await runConsultation(deps, {
        sessionId: agent.session.id,
        kind,
        selection: binding.selection,
        messages,
        canAskUser: canAskUser(ctx, agent),
        signal,
        steps,
        promptPreset,
        timelineContext: readTimelineContext(ctx, agent.session),
      })
    } catch (error) {
      // runConsultation never throws by contract; this guard keeps the UI row from sticking after an unexpected runtime failure.
      try { ctx.logger?.warn?.('dsh-advisor: consultation threw unexpectedly: %o', error) } catch { /* logging only */ }
      const message = 'The advisor returned no advice (the request failed). Continue with your own judgement.'
      result = {
        outcome: 'provider_error', text: message, modelText: message, displayText: message,
        durationMs: 0, omittedMessages: 0, provider: binding.selection.provider,
        model: binding.selection.model, reasoningEffort: binding.selection.reasoningEffort,
        failureReason: error instanceof Error ? error.message : String(error),
      }
    }
    settleActivity(activity, result, kind)
    recordAutomaticReview(agent.session.id, binding, result)
    try { ctx.logger?.info?.('[dsh-advisor] %s review settled: %o', kind, { sessionId: agent.session.id, steps, provider: binding.selection.provider, model: binding.selection.model, outcome: result.outcome, durationMs: result.durationMs, usage: result.usage }) } catch { /* logging only */ }
    return result
  }

  // Keep the tool in the global include list; the WeakSet narrows visibility per Agent.
  ctx.effect(() => ctx.tools.include(registry), 'dsh-advisor: dynamic advisor tool')
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'dsh-advisor:guidance',
    order: 650,
    interpolate: false,
    retirement: 'The advisor tool is no longer available. Its usage guidance no longer applies.',
    text: (context: any) => {
      const agent = context?.agent as HostAgent | undefined
      if (!agent) return ''
      const cfg = readConfig()
      const binding = activeBinding(cfg, agent.session.id, states.get(agent.session.id)?.mainSelection)
      const raw = selectionForSession(cfg, agent.session.id)
      const pendingFollowMain = cfg.enabled && cfg.mode === 'tool' && raw.enabled === true && raw.followMain === true
      const guidance = effectivePrompts(promptPresetForSession(cfg, agent.session.id), false).toolGuidance
      if (!(binding?.mode === 'tool' || pendingFollowMain)) return ''
      const timelineHint = readTimelineContext(ctx, agent.session)
        ? '\n\nDSH Timeline is active for this session. Keep its task tree current as you work; the advisor receives a read-only snapshot and will flag tasks marked done without evidence, and stalled, blocked or P0 tasks.'
        : ''
      return `${guidance}${timelineHint}`
    },
  }), 'dsh-advisor: tool usage guidance')

  ctx.on('agent/created', ({ agent }: { agent: HostAgent }) => {
    states.delete(agent.session.id)
    pendingCompactions.delete(agent.session.id)
    autoReviewBackoff.delete(agent.session.id)
    offerTools(agent)
  })
  ctx.on('agent/disposed', ({ agent }: { agent: HostAgent }) => {
    states.delete(agent.session.id)
    pendingCompactions.delete(agent.session.id)
    autoReviewBackoff.delete(agent.session.id)
    visible.delete(agent)
  })
  ctx.on('session/event', (session: any, event: any) => {
    if (disposed || event?.type !== 'compaction/summary') return
    const sessionId = typeof session?.id === 'string' ? session.id : undefined
    if (!sessionId) return
    pendingCompactions.add(sessionId)
    while (pendingCompactions.size > 1_024) {
      const oldest = pendingCompactions.values().next().value
      if (oldest === undefined) break
      pendingCompactions.delete(oldest)
    }
  })

  const refreshOnSettings = (): void => {
 void runUpdateCheck(true)
    autoReviewBackoff.clear()
    refreshAllAgents()
  }
  ctx.on('settings/document-updated', (ns: string) => {
    if (ns === 'dsh-advisor' || ns === undefined) refreshOnSettings()
  })
  ctx.on('app-boot/config-reload', refreshOnSettings)

  ctx.on('agent/pre-step', async (payload: any, next: () => Promise<any>): Promise<any> => {
    const decision = await next()
    if (disposed || decision?.kind === 'reject') return decision
    const agent = payload.agent as HostAgent
    const sessionId = agent.session.id
    const state = stateFor(sessionId, payload.turn)
    const compactionPending = pendingCompactions.delete(sessionId)
    if (typeof payload.modelSelection?.provider === 'string' && typeof payload.modelSelection?.model === 'string') {
      state.mainSelection = { provider: payload.modelSelection.provider, model: payload.modelSelection.model, ...(typeof payload.modelSelection.reasoningEffort === 'string' ? { reasoningEffort: payload.modelSelection.reasoningEffort } : {}) }
    }
    const binding = activeBinding(readConfig(), sessionId, state.mainSelection)
    state.currentStep = Math.max(payload.step, 1)
    state.lastMode = binding?.mode ?? null
    offerTools(agent)
    if (!binding || binding.mode !== 'proactive' || payload.signal?.aborted) return decision
    if (compactionPending) state.compactedInStretch = true

    // A fresh user message starts a new stretch, even when it steers an open Turn.
    const claimed = Array.isArray(payload.messages) ? payload.messages : []
    const genuineUser = claimed.some((message: any) => message?.role === 'user' && (message.source?.kind === 'user' || message.source?.kind === undefined))
    if (genuineUser && state.currentStep > 1) {
      state.lastReviewedStep = state.currentStep - 1
      state.awaitingFinalResponse = false
      // A later user instruction starts a fresh stretch; only the pre-step
      // that itself follows compaction keeps the compacted marker.
      if (!compactionPending) state.compactedInStretch = false
    }
    // The main model's response to a final-review follow-up was already covered by that review's transcript.
    if (state.awaitingFinalResponse) {
      state.lastReviewedStep = state.currentStep
      state.awaitingFinalResponse = false
      return decision
    }

    const completedSteps = state.currentStep - 1
    const intervalDue = completedSteps > 0 && completedSteps - state.lastReviewedStep >= binding.reviewEverySteps
    const compactionCandidate = state.compactedInStretch
    if (!intervalDue && !compactionCandidate) return decision
    // An accepted Goal completion ends the work this stretch: original
    // dueSteps/finalReviewSteps refuse more review work until a new boundary.
    if (goalCompletedInStretch(agent.session.deriveMessages())) return decision
    if (automaticReviewPaused(sessionId, binding)) return decision
    const compactionDue = compactionCandidate && lastVisibleIsToolResult(agent)
    if (!intervalDue && !compactionDue) return decision
    const pendingMessages = decision?.messages
    if (!(await reviewAdmitted(agent, state, false, payload.signal, pendingMessages)) || payload.signal?.aborted) return decision

    // Restart the interval (and consume a compaction opportunity) even when
    // this consultation fails: no retry on every following step.
    state.lastReviewedStep = completedSteps
    state.compactedInStretch = false
    const result = await consultWithActivity(agent, binding, 'proactive', completedSteps, payload.signal)
    if (disposed || payload.signal?.aborted) return decision
    // Do not inject stale advice if the feature/selection changed or the agent
    // was disposed while the consultant was running.
    const latest = activeBinding(readConfig(), sessionId, state.mainSelection)
    if (!latest || latest.mode !== 'proactive' || states.get(sessionId) !== state
      || latest.selection.provider !== binding.selection.provider || latest.selection.model !== binding.selection.model) return decision
    let text: string
    let summary: string
    const promptPreset = promptPresetForSession(readConfig(), sessionId)
    if (result.outcome === 'advice' || result.outcome === 'truncated') {
      text = wrapReviewMessage(adviceText(result.text, false, MAX_ADVICE_CHARS, promptPreset))
      summary = `顾问审阅：${summaryForAdvice(result.text)}`
    } else if (result.outcome === 'no_concerns') {
      text = wrapReviewMessage(effectivePrompts(promptPreset, false).noConcernsText)
      summary = '顾问审阅：没有发现问题'
    } else {
      text = wrapReviewMessage(result.modelText)
      summary = compactSummary(result, 'proactive')
    }
    const message = createAdvisorContextMessage(text, summary)
    if (!(await reviewMessageFits(agent, state, message, payload.signal, pendingMessages)) || payload.signal?.aborted) {
      const shortMessage = createAdvisorContextMessage(wrapReviewMessage(ADVICE_OVERFLOW_NOTE), ADVICE_OVERFLOW_SUMMARY)
      // Even the short overflow notice must fit the working budget; never
      // append it unconditionally into a full main request.
      if (!(await reviewMessageFits(agent, state, shortMessage, payload.signal, pendingMessages)) || payload.signal?.aborted) return decision
      return { ...decision, messages: [...decision.messages, shortMessage] }
    }
    return { ...decision, messages: [...decision.messages, message] }
  })

  ctx.on('agent/turn-stopping', async (payload: any): Promise<void> => {
    if (disposed || payload?.signal?.aborted) return
    const agent = payload.agent as HostAgent
    if (!agent?.session?.id) return
    const binding = activeBinding(readConfig(), agent.session.id, states.get(agent.session.id)?.mainSelection)
    if (!binding || binding.mode !== 'proactive') return
    const state = states.get(agent.session.id)
    if (!state || state.finalInFlight || state.awaitingFinalResponse) return
    if (goalCompletedInStretch(agent.session.deriveMessages())) return
    if (automaticReviewPaused(agent.session.id, binding)) return
    // the reference does not spend a review on a turn's sole direct reply: there must
    // be at least one earlier assistant step of work in this turn (tool use,
    // etc.) that the final review has not already covered. A simple answer at
    // step 1, or a direct follow-up already covered by a review, ends here.
    // A compaction summarized earlier work, so a final review is justified
    // even when the surviving step count is small (the reference finalReviewSteps:
    // steps >= 1 || compacted).
    if (!state.compactedInStretch && (state.currentStep <= 1 || state.currentStep <= state.lastReviewedStep)) return
    if (!(await reviewAdmitted(agent, state, true, payload.signal)) || payload.signal?.aborted) return
    state.finalInFlight = true
    try {
      const result = await consultWithActivity(agent, binding, 'final', state.currentStep, payload.signal)
      if (disposed || payload.signal?.aborted) return
      const latest = activeBinding(readConfig(), agent.session.id, state.mainSelection)
      if (!latest || latest.mode !== 'proactive' || states.get(agent.session.id) !== state
        || latest.selection.provider !== binding.selection.provider || latest.selection.model !== binding.selection.model) return
      if (result.outcome !== 'advice' && result.outcome !== 'truncated') return
      if (!result.text.trim()) return
      // The reviewed final reply is currentStep. The next step is the follow-up to this review,
      // so pre-step advances lastReviewedStep to that next step once and skips re-reviewing it.
      state.awaitingFinalResponse = true
      const promptPreset = promptPresetForSession(readConfig(), agent.session.id)
      const message = createAdvisorContextMessage(
        wrapReviewMessage(adviceText(result.text, true, MAX_ADVICE_CHARS, promptPreset)),
        `顾问审阅：${summaryForAdvice(result.text)}`,
      )
      if (!(await reviewMessageFits(agent, state, message, payload.signal)) || payload.signal?.aborted) return
      if (typeof agent.steer === 'function') (agent as any).steer(message)
    } finally {
      state.finalInFlight = false
      state.compactedInStretch = false
    }
  })

 const runUpdateCheck = async (force = false): Promise<void> => {
 if (disposed || updateChecking) return
 const now = Date.now()
 if (!force && !shouldCheckAdvisorUpdate(updateCheckedAt, now)) return
 updateChecking = true
 try {
 const result = await checkAdvisorUpdate()
 updateCheckedAt = result.checkedAt || Date.now()
 if (!disposed) hub.setUpdate(result)
 } catch { /* update checks never affect advisor behavior */ } finally {
 updateChecking = false
 }
 }
 const scheduleUpdateCheck = (): void => {
 if (disposed) return
 updateTimer = setTimeout(() => {
 void runUpdateCheck().finally(() => { scheduleUpdateCheck() })
 }, updateCheckedAt === 0 ? 30_000 : ADVISOR_UPDATE_INTERVAL_MS)
 updateTimer.unref?.()
 }
 scheduleUpdateCheck()
  ctx.effect(() => {
    return () => {
      disposed = true
      states.clear()
      pendingCompactions.clear()
 autoReviewBackoff.clear()
 if (updateTimer !== undefined) clearTimeout(updateTimer)
 updateTimer = undefined
      hub.dispose()
    }
  }, 'dsh-advisor: close runtime')

  // Optional same-origin SSE feed consumed by the composer status strip.
  ctx.inject(['webServer'], (scope: any) => {
    try {
      const stop = scope.webServer.register({ kind: 'exact', path: ADVISOR_ACTIVITY_PATH, handler: hub.handler })
      scope.effect(() => stop, 'dsh-advisor: activity feed')
    } catch (error) {
      try { ctx.logger?.warn?.('dsh-advisor: live status feed unavailable: %o', error) } catch { /* optional UI feed */ }
    }
  })

  for (const agent of (ctx.agents.list?.() ?? []) as HostAgent[]) offerTools(agent)
}