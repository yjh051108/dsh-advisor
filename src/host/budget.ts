/**
 * Token accounting for advisor requests.
 *
 * the reference budgets advisor transcripts by tokens with gpt-tokenizer 3.4.0's
 * o200k_base BPE (GPT-4o), bounded long runs and a UTF-8 byte upper bound for
 * pathological inputs. This module uses the same MIT-licensed tokenizer files
 * under vendor/gpt-tokenizer and ports the bounded counting/cache strategy from
 * the reference's the reference BPE estimator. The only intentional
 * deviation is the tiny-window floor in resolveAdvisorInputLimit below.
 *
 * Each forwarded image is charged the same 4,800-token stand-in the reference's
 * default estimator uses for advisor transcripts. Actual visual pricing is
 * provider-specific; the newest message is always kept even when alone over
 * budget, matching the reference (the provider may reject it and the advisor falls
 * back without breaking the main turn).
 */
import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { countTokens as countO200kBase } from '../../vendor/gpt-tokenizer/index.mjs'

/** the reference context-manager defaults used by the advisor transcript budget. */
export const CONTEXT_RESERVE_TOKENS = 16_384
export const CONTEXT_SAFETY_MARGIN_TOKENS = 2_048
export const CONTEXT_INPUT_RATIO = 0.95
export const DEFAULT_CONTEXT_WINDOW = 128_000
/** Conservative default cap for advisor reviews; an explicit selection may still use the full model window. */
export const DEFAULT_ADVISOR_CONTEXT_WINDOW = 128_000
export const DEFAULT_MAX_OUTPUT_TOKENS = 8_192
export const TRANSCRIPT_IMAGE_TOKEN_ESTIMATE = 4_800
export const MIN_TRANSCRIPT_BUDGET_TOKENS = 256
/** Smallest and largest advisor-only context window override accepted from configuration. */
export const MIN_ADVISOR_CONTEXT_WINDOW = 4_096
export const MAX_ADVISOR_CONTEXT_WINDOW = 4_000_000
export const MAIN_COMPACTION_THRESHOLD_RATIO = 0.8
export const MAIN_COMPACTION_HEADROOM_TOKENS = 65_536

const MAX_EXACT_TOKENIZER_CHARS = 4_096
const MAX_EXACT_SYMBOL_RUN_CHARS = 256
const CHAR_CLASS_SPACE = 1
const CHAR_CLASS_LETTER = 2
const CHAR_CLASS_NUMBER = 3
const CHAR_CLASS_MARK = 4
const CHAR_CLASS_SYMBOL = 5
const WHITESPACE = /\s/u
const UNICODE_LETTER = /\p{L}/u
const UNICODE_NUMBER = /\p{N}/u
const UNICODE_MARK = /\p{M}/u

let bmpCharClasses: Uint8Array | undefined

function classifyUnicodeCharacter(character: string): number {
  if (WHITESPACE.test(character)) return CHAR_CLASS_SPACE
  if (UNICODE_LETTER.test(character)) return CHAR_CLASS_LETTER
  if (UNICODE_NUMBER.test(character)) return CHAR_CLASS_NUMBER
  if (UNICODE_MARK.test(character)) return CHAR_CLASS_MARK
  return CHAR_CLASS_SYMBOL
}

function classifyCharacter(character: string): number {
  const codePoint = character.codePointAt(0) ?? 0
  if (codePoint > 0xffff) return classifyUnicodeCharacter(character)
  bmpCharClasses ??= new Uint8Array(0x1_0000)
  const cached = bmpCharClasses[codePoint] ?? 0
  if (cached !== 0) return cached
  const charClass = classifyUnicodeCharacter(character)
  bmpCharClasses[codePoint] = charClass
  return charClass
}

/** A combining mark extends a letter or symbol piece and otherwise starts a letter piece. */
function pieceClassOf(charClass: number, previousPieceClass: number): number {
  if (charClass !== CHAR_CLASS_MARK) return charClass
  return previousPieceClass === CHAR_CLASS_SYMBOL ? CHAR_CLASS_SYMBOL : CHAR_CLASS_LETTER
}

/** o200k splits numbers into pieces of at most three digits, so their runs never need a cut. */
function maxRunLength(pieceClass: number): number {
  if (pieceClass === CHAR_CLASS_NUMBER) return Number.POSITIVE_INFINITY
  if (pieceClass === CHAR_CLASS_LETTER) return MAX_EXACT_TOKENIZER_CHARS
  return MAX_EXACT_SYMBOL_RUN_CHARS
}

/**
 * Splits text at code-point boundaries so no o200k pre-tokenizer piece in a
 * segment outgrows a bounded length. Long symbol/space runs are cut; letter
 * and number runs longer than the bound return undefined for the byte upper
 * bound. Normal text comes back as one segment, leaving its count unchanged.
 */
function splitIntoBoundedRuns(text: string): string[] | undefined {
  const segments: string[] = []
  let segmentStart = 0
  let offset = 0
  let alphanumericRunLength = 0
  let pieceClass = 0
  let runLength = 0
  for (const character of text) {
    const charClass = classifyCharacter(character)
    if (charClass === CHAR_CLASS_LETTER || charClass === CHAR_CLASS_NUMBER) {
      alphanumericRunLength += 1
      if (alphanumericRunLength > MAX_EXACT_TOKENIZER_CHARS) return undefined
    } else {
      alphanumericRunLength = 0
    }
    const nextPieceClass = pieceClassOf(charClass, pieceClass)
    runLength = nextPieceClass === pieceClass ? runLength + 1 : 1
    pieceClass = nextPieceClass
    if (runLength > maxRunLength(pieceClass)) {
      segments.push(text.slice(segmentStart, offset))
      segmentStart = offset
      runLength = 1
    }
    offset += character.length
  }
  segments.push(text.slice(segmentStart))
  return segments
}

const MAX_INLINE_CACHE_KEY_UNITS = 256
const MAX_CACHED_TEXT_ENTRIES = 32_768
const MAX_CACHED_TEXT_KEY_UNITS = 2_097_152
const textTokens = new Map<string, number>()
let cachedTextKeyUnits = 0

function countExact(text: string): number {
  return countO200kBase(text, { allowedSpecial: 'all' })
}

function countBoundedExactTokens(text: string): number | undefined {
  if (text.length <= MAX_EXACT_SYMBOL_RUN_CHARS) return countExact(text)
  const segments = splitIntoBoundedRuns(text)
  if (!segments) return undefined
  let tokens = 0
  for (const segment of segments) {
    const count = countExact(segment)
    if (!Number.isFinite(count) || count < 0) return undefined
    tokens += count
  }
  return tokens
}

function rememberText(key: string, tokens: number): void {
  while (textTokens.size > 0 && (textTokens.size >= MAX_CACHED_TEXT_ENTRIES || cachedTextKeyUnits + key.length > MAX_CACHED_TEXT_KEY_UNITS)) {
    const oldest = textTokens.keys().next().value
    if (oldest === undefined) break
    textTokens.delete(oldest)
    cachedTextKeyUnits -= oldest.length
  }
  textTokens.set(key, tokens)
  cachedTextKeyUnits += key.length
}

function countText(text: string): { tokens: number; reusable: boolean } {
  if (!text) return { tokens: 0, reusable: true }
  // Bounded LRU keys: short text inline, long text by hash, so detached
  // histories never retain whole transcript bodies in the cache.
  const key = text.length <= MAX_INLINE_CACHE_KEY_UNITS
    ? `text:${text}`
    : `sha256:${createHash('sha256').update(text, 'utf16le').digest('hex')}`
  const cached = textTokens.get(key)
  if (cached !== undefined) {
    textTokens.delete(key)
    textTokens.set(key, cached)
    return { tokens: cached, reusable: true }
  }
  let tokens: number | undefined
  try {
    tokens = countBoundedExactTokens(text)
  } catch {
    return { tokens: Buffer.byteLength(text, 'utf8'), reusable: false }
  }
  if (tokens === undefined || !Number.isFinite(tokens) || tokens < 0) {
    // Original BpeTokenEstimator: an oversized alphanumeric run or tokenizer
    // failure deterministically takes the UTF-8 byte upper bound (safe high).
    return { tokens: Buffer.byteLength(text, 'utf8'), reusable: false }
  }
  rememberText(key, tokens)
  return { tokens, reusable: true }
}

/** o200k_base token estimate for plain text: exact for bounded runs, byte upper bound for hostile runs. */
export function estimateTextTokens(text: string | undefined): number {
  if (!text) return 0
  return countText(text).tokens
}

/** Valid positive advisor context-window override in tokens; anything else means "follow the model". */
export function normalizeContextWindowOverride(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value)
    && value >= MIN_ADVISOR_CONTEXT_WINDOW && value <= MAX_ADVISOR_CONTEXT_WINDOW
    ? value
    : 0
}

/**
 * Effective advisor context window: the selected model's reported window,
 * capped by a conservative 128K default for reviews. A positive override up to
 * the model's real window may lower or raise that cap (4,000,000 requests the
 * full model window); it never promises more room than the provider has.
 * Missing model metadata falls back to the 128K default.
 */
export function resolveAdvisorContextWindow(modelWindow: unknown, override?: unknown): number {
  const reported = positive(modelWindow)
  const model = reported > 0 ? Math.floor(reported) : DEFAULT_CONTEXT_WINDOW
  const requested = normalizeContextWindowOverride(override)
  if (requested > 0) return Math.min(requested, model)
  return Math.min(model, DEFAULT_ADVISOR_CONTEXT_WINDOW)
}

function positive(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

/**
 * Provider hard input limit for one request: messages plus the request's
 * maximum output must fit the context window. The output reservation is NOT
 * capped at 16K here: a model or prepared call may legitimately reserve a much
 * larger completion budget, and ignoring it would overfill the window.
 * Fixed 16K reserve / 2K safety floors still apply, and for tiny windows where
 * the formula yields less than 256 input tokens we reserve at most half the
 * window so small-context adapters stay usable.
 */
export function resolveAdvisorInputLimit(contextWindow: unknown, configuredMaxOutputTokens: unknown): number {
  const window = positive(contextWindow) || DEFAULT_CONTEXT_WINDOW
  const configuredOutput = positive(configuredMaxOutputTokens) || DEFAULT_MAX_OUTPUT_TOKENS
  // Never reserve more output than the window itself; a nonsensical value
  // should shrink the input budget to its floor, not produce a negative limit.
  const effectiveOutput = Math.min(configuredOutput, window)
  const half = Math.floor(window / 2)
  // The output alone leaves less than half a window for messages: keep the
  // input at what remains (never more than half).
  if (effectiveOutput > half) return Math.max(0, Math.min(half, window - effectiveOutput))
  // Fixed reserves must not starve small windows. The 16K reserve is itself
  // capped at half the window, so the limit is continuous across 16K–32K:
  // growing the window never lowers the input allowance.
  const reserve = Math.min(CONTEXT_RESERVE_TOKENS, half)
  const bounded = Math.min(
    Math.floor(window * CONTEXT_INPUT_RATIO),
    window - reserve,
    window - effectiveOutput - CONTEXT_SAFETY_MARGIN_TOKENS,
  )
  // At least half the window stays available for input whenever output fits in
  // the other half; fixed safety margins only shave room above that floor.
  return Math.max(0, Math.floor(Math.max(half, bounded)))
}

/**
 * Completion budget for one advisor request. The advisor's own answer is small,
 * so reserve no more than a quarter of the window for output; this keeps long
 * high-reasoning completions possible while leaving input room. The returned
 * value is sent explicitly as maxTokens so the actual request matches the
 * transcript budget computed from it.
 */
export function resolveAdvisorOutputBudget(contextWindow: unknown, desiredOutputTokens: unknown): number {
  const window = positive(contextWindow) || DEFAULT_CONTEXT_WINDOW
  const desired = positive(desiredOutputTokens) || DEFAULT_MAX_OUTPUT_TOKENS
  // Strictly at most one quarter of the window for every window size. A 16K
  // floor above was wrong for windows like 48K/32K output (it allowed 16K > 12K).
  return Math.max(1, Math.min(desired, Math.max(1, Math.floor(window / 4))))
}

/**
 * Tiny-window input fallback for the MAIN model's working limit. Kept separate
 * from the advisor-specific input budget so changing advisor context settings
 * can never alter main-model context protection. Uses the original fixed
 * reserves, including the full 2K safety margin whenever output fits in half
 * the window.
 */
function resolveMainTinyWindowInputFallback(window: number, requestedOutputTokens: number): number {
  const configuredOutput = positive(requestedOutputTokens) || DEFAULT_MAX_OUTPUT_TOKENS
  const effectiveOutput = Math.min(configuredOutput, window)
  const hardCapacity = window - effectiveOutput - CONTEXT_SAFETY_MARGIN_TOKENS
  const original = Math.min(
    Math.floor(window * CONTEXT_INPUT_RATIO),
    window - CONTEXT_RESERVE_TOKENS,
    hardCapacity,
  )
  if (original >= MIN_TRANSCRIPT_BUDGET_TOKENS) return Math.floor(original)
  const half = Math.floor(window / 2)
  if (effectiveOutput > half) return Math.max(0, Math.min(half, hardCapacity))
  return Math.max(Math.min(MIN_TRANSCRIPT_BUDGET_TOKENS, half), half)
}

/**
 * Working input ceiling for the main model before DSH's automatic pressure
 * compaction. DSH defaults to min(0.8 * window, window - reservedCompletion - 65,536).
 * The request's effective maxTokens (not a capped 16K guess) is the reserved
 * completion amount. For windows so small that the fixed headroom leaves no
 * usable room, fall back to the plain input limit instead of disabling advisor
 * reviews forever.
 */
export function resolveMainWorkingLimit(contextWindow: unknown, requestMaxTokens?: unknown, defaultMaxTokens?: unknown): number {
  const window = positive(contextWindow) || DEFAULT_CONTEXT_WINDOW
  const reserved = positive(requestMaxTokens) || positive(defaultMaxTokens) || 0
  const pressureBudget = window - reserved - MAIN_COMPACTION_HEADROOM_TOKENS
  const threshold = Math.floor(Math.min(window * MAIN_COMPACTION_THRESHOLD_RATIO, pressureBudget))
  if (threshold >= MIN_TRANSCRIPT_BUDGET_TOKENS) return threshold
  return Math.max(0, Math.floor(resolveMainTinyWindowInputFallback(window, reserved)))
}

/** Tokens left for the quoted transcript after reserving the advisor's own system prompt. */
export function resolveTranscriptBudget(
  contextWindow: unknown,
  configuredMaxOutputTokens: unknown,
  advisorSystemPrompt: string,
): number {
  const inputLimit = resolveAdvisorInputLimit(contextWindow, configuredMaxOutputTokens)
  if (inputLimit <= 0) return 0
  // No floor beyond what actually remains: an enormous custom system prompt
  // must consume the input budget rather than silently overflowing the window.
  return Math.max(0, inputLimit - estimateTextTokens(advisorSystemPrompt))
}