/** Browser-side data contracts and small pure helpers shared by advisor UI. */
export const ADVISOR_NS = 'dsh-advisor'

export interface AdvisorSelection {
  enabled: boolean
  provider: string
  model: string
  reasoningEffort: string
  /** Use the session's current main model as the advisor. */
  followMain?: boolean
}

export interface AdvisorConfig {
  enabled: boolean
  mode: 'tool' | 'proactive'
  reviewEverySteps: number
  defaultAdvisor: AdvisorSelection
  sessions: Record<string, AdvisorSelection>
  promptPresets?: Record<string, AdvisorPromptPreset>
  defaultPromptPreset?: string
  promptPresetBySession?: Record<string, string>
}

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

export function promptPresetForSession(config: AdvisorConfig | undefined, sessionId?: string): { id: string; name: string } | undefined {
  if (!config) return undefined
  const presets = config.promptPresets ?? {}
  const override = sessionId ? config.promptPresetBySession?.[sessionId] : undefined
  const id = override && presets[override] ? override : config.defaultPromptPreset && presets[config.defaultPromptPreset] ? config.defaultPromptPreset : ''
  return id && presets[id] ? { id, name: presets[id]!.name || id } : undefined
}

export interface ConfigFormSnapshot<T> {
  status: 'loading' | 'ready' | 'unavailable'
  value: T | undefined
  base: unknown
  user: unknown
  revision: number | undefined
  writable: boolean
}

export interface ConfigFormLike<T> {
  getSnapshot(): ConfigFormSnapshot<T>
  subscribe(listener: () => void): () => void
  mutate(ops: readonly { op: 'set' | 'unset'; path: string[]; value?: unknown }[], expectedRevision?: number): Promise<boolean>
  set(field: string, value: unknown): Promise<boolean>
  unset(field: string): Promise<boolean>
}

export interface ModelEffort {
  id: string
  name: string
  description?: string
}

export interface ModelEntry {
  id: string
  name: string
  description?: string
  badge?: unknown
  reasoning?: {
    efforts: readonly ModelEffort[]
    defaultEffort?: string
  }
}

export interface ProviderGroup {
  id: string
  name: string
  models: readonly ModelEntry[]
}

export interface ModelCatalog {
  default?: { provider: string; model: string; reasoningEffort?: string }
  groups: readonly ProviderGroup[]
  failures?: readonly { id: string; name: string; message: string }[]
  routableProviders?: readonly string[]
}

export interface CatalogResponse {
  ok: boolean
  value?: ModelCatalog
  error?: { message?: string; code?: string }
}

export interface ModelFound {
  provider: ProviderGroup
  model: ModelEntry
}

export interface Activity {
  id: string
  sessionId: string
  kind: 'proactive' | 'final'
  startedAt: number
  provider: string
  model: string
  reasoningEffort: string
  steps: number
}

export interface Notice {
  seq: number
  id: string
  sessionId: string
  kind: 'proactive' | 'final'
  outcome: string
  summary: string
  displayText: string
  durationMs: number
  receivedAt: number
}

export interface FeedSnapshot {
  connected: boolean
  activities: Readonly<Record<string, Activity>>
  notice: Notice | null
}

export const EMPTY_SELECTION: AdvisorSelection = { enabled: false, provider: '', model: '', reasoningEffort: '' }

export function selectionUsable(selection: AdvisorSelection | undefined): selection is AdvisorSelection {
  return Boolean(selection && selection.enabled && selection.provider && selection.model)
}

export function selectionFollowsMain(selection: AdvisorSelection | undefined): boolean {
  return Boolean(selection && selection.enabled && selection.followMain === true)
}

export function selectionForSession(config: AdvisorConfig | undefined, sessionId?: string): AdvisorSelection {
  if (!config) return { ...EMPTY_SELECTION }
  if (sessionId && Object.prototype.hasOwnProperty.call(config.sessions ?? {}, sessionId)) {
    return config.sessions[sessionId] ?? { ...EMPTY_SELECTION }
  }
  // Mirrors the host's normalizeConfig: switching Advisor on makes the default
  // active for every new session. An empty legacy default follows the main model.
  if (config.enabled === true) {
    const d = config.defaultAdvisor
    if (!d) return { enabled: true, followMain: true, provider: '', model: '', reasoningEffort: '' }
    if (d.enabled !== true) return { ...d, enabled: true, ...(!d.provider && !d.model ? { followMain: true } : {}) }
    if (!d.provider && !d.model) return { ...d, enabled: true, followMain: true }
  }
  return config.defaultAdvisor ?? { ...EMPTY_SELECTION }
}

export function findModel(catalog: ModelCatalog | undefined, selection: AdvisorSelection | undefined): ModelFound | undefined {
  if (!catalog || !selection?.provider || !selection.model) return undefined
  for (const provider of catalog.groups) {
    if (provider.id !== selection.provider) continue
    const model = provider.models.find(candidate => candidate.id === selection.model)
    if (model) return { provider, model }
  }
  return undefined
}

export function selectionModelName(catalog: ModelCatalog | undefined, selection: AdvisorSelection | undefined): string {
  const found = findModel(catalog, selection)
  return found?.model.name || selection?.model || ''
}

/** Elapsed clock used in running rows: 3s, 59s, 1:02. */
export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

/** The 35-second p90 slow threshold from the advisor workflow's. */
export const ADVISOR_LIMIT_HINT_MS = 35_000

interface FeedClient {
  configForms: { get<T>(ns: string): ConfigFormLike<T> }
}

/**
 * Subscribes to the Host's same-origin SSE status feed. The EventSource
 * reconnects automatically; each snapshot replaces local running rows, so a
 * reconnect cannot leave a stale progress strip behind.
 */
export class ActivityFeed {
  private state: FeedSnapshot = { connected: false, activities: {}, notice: null }
  private readonly listeners = new Set<() => void>()
  private source: EventSource | undefined
  private noticeTimer: ReturnType<typeof setTimeout> | undefined
  private disconnectTimer: ReturnType<typeof setTimeout> | undefined
  private seq = 0
  private disposed = false

  constructor(private readonly ctx: FeedClient & { remote?: unknown }) {}

  getSnapshot = (): FeedSnapshot => this.state

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private publish(next: FeedSnapshot): void {
    this.state = next
    for (const listener of [...this.listeners]) {
      try { listener() } catch { /* a bad subscriber must not break the feed */ }
    }
  }

  connect(): void {
    if (this.disposed || this.source !== undefined || typeof EventSource === 'undefined') return
    try {
      const source = new EventSource('/api/dsh-advisor/events')
      this.source = source
      source.onopen = () => {
        if (this.disconnectTimer !== undefined) { clearTimeout(this.disconnectTimer); this.disconnectTimer = undefined }
        this.publish({ ...this.state, connected: true })
      }
      source.onerror = () => {
        this.publish({ ...this.state, connected: false })
        // A lost host/SSE connection must not leave a spinner counting forever.
        // If automatic reconnect has not restored it shortly, clear running rows;
        // the reconnect snapshot restores a genuinely live review.
        if (this.disconnectTimer === undefined) {
          this.disconnectTimer = setTimeout(() => {
            this.disconnectTimer = undefined
            if (this.disposed || this.source !== source || this.state.connected) return
            if (Object.keys(this.state.activities).length > 0) this.publish({ ...this.state, activities: {} })
          }, 2_000)
        }
      }
      source.onmessage = (event) => { this.onMessage(event.data) }
    } catch {
      this.publish({ ...this.state, connected: false })
    }
  }

  private onMessage(raw: string): void {
    let message: any
    try { message = JSON.parse(raw) } catch { return }
    if (!message || typeof message !== 'object') return
    if (message.type === 'snapshot' && Array.isArray(message.activities)) {
      const activities: Record<string, Activity> = {}
      for (const activity of message.activities) {
        if (activity && typeof activity.sessionId === 'string') activities[activity.sessionId] = activity
      }
      this.publish({ ...this.state, activities })
      return
    }
    if (message.type === 'running' && message.activity?.sessionId) {
      this.publish({ ...this.state, activities: { ...this.state.activities, [message.activity.sessionId]: message.activity } })
      return
    }
    if (message.type === 'settled' && message.settlement?.sessionId) {
      const s = message.settlement
      const activities = { ...this.state.activities }
      if (activities[s.sessionId]?.id === s.id) delete activities[s.sessionId]
      const interesting = s.outcome === 'no_concerns' || (s.outcome !== 'advice' && s.outcome !== 'truncated')
      if (!interesting) {
        this.publish({ ...this.state, activities })
        return
      }
      const notice: Notice = {
        seq: ++this.seq,
        id: String(s.id ?? ''),
        sessionId: s.sessionId,
        kind: s.kind === 'final' ? 'final' : 'proactive',
        outcome: String(s.outcome ?? 'provider_error'),
        summary: String(s.summary ?? ''),
        displayText: String(s.displayText ?? ''),
        durationMs: Number(s.durationMs) || 0,
        receivedAt: Date.now(),
      }
      this.publish({ ...this.state, activities, notice })
      if (this.noticeTimer !== undefined) clearTimeout(this.noticeTimer)
      this.noticeTimer = setTimeout(() => {
        this.noticeTimer = undefined
        if (this.state.notice?.seq === notice.seq) this.publish({ ...this.state, notice: null })
      }, 5_000)
    }
  }

  clearNotice(seq: number): void {
    if (this.state.notice?.seq !== seq) return
    if (this.noticeTimer !== undefined) clearTimeout(this.noticeTimer)
    this.noticeTimer = undefined
    this.publish({ ...this.state, notice: null })
  }

  dispose(): void {
    this.disposed = true
    if (this.noticeTimer !== undefined) clearTimeout(this.noticeTimer)
    this.noticeTimer = undefined
    if (this.disconnectTimer !== undefined) clearTimeout(this.disconnectTimer)
    this.disconnectTimer = undefined
    try { this.source?.close() } catch { /* already closed */ }
    this.source = undefined
    this.listeners.clear()
  }
}
