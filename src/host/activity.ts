/** Process-local live activity feed for proactive advisor reviews (same-origin SSE). */
import { randomUUID } from 'node:crypto'
import type { AdvisorActivity, AdvisorSettlement, AdvisorUsageStats } from './types.ts'

export const ADVISOR_ACTIVITY_PATH = '/api/dsh-advisor/events'

type Client = (payload: string) => void

/** Fields needed to fold one consultation into the per-session usage aggregate. */
export interface AdvisorUsageInput {
 provider?: string
 model?: string
 usage?: { inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number }
 contextWindow?: number
 contextUsedTokens?: number
 omittedMessages?: number
}

const MAX_STATS_SESSIONS =1024

function nonNegative(value: unknown): number {
 return typeof value === 'number' && Number.isFinite(value) && value >0 ? Math.floor(value) :0
}

/**
 * Keeps the currently running proactive/final review per Session and broadcasts
 * lifecycle messages to connected DSH clients. It carries no conversation text
 * for running reviews; the settled advice itself lives in the normal chat row.
 * It also folds provider-reported usage into a small per-session aggregate so
 * the composer can show the advisor's average cache-hit rate and how full its
 * context window was on the last request. The aggregate is process-local and
 * resets when the advisor provider/model changes.
 */
export class AdvisorActivityHub {
 private readonly running = new Map<string, AdvisorActivity>()
 private readonly clients = new Set<Client>()
 private readonly stats = new Map<string, AdvisorUsageStats>()
 private updateState: any = null

 createActivity(input: Omit<AdvisorActivity, 'id'>): AdvisorActivity {
 return { id: randomUUID(), ...input }
 }

 snapshot(): AdvisorActivity[] {
 return [...this.running.values()]
 }

 statsSnapshot(): AdvisorUsageStats[] {
 return [...this.stats.values()]
 }

 statsFor(sessionId: string): AdvisorUsageStats | undefined {
 const value = this.stats.get(sessionId)
 return value ? { ...value } : undefined
 }

 updateSnapshot(): any {
 return this.updateState ? { ...this.updateState } : null
 }

 /** Broadcast an update-check result to connected clients. */
 setUpdate(result: any): void {
 this.updateState = result ? { ...result } : null
 this.broadcast({ type: 'update', update: this.updateState })
 }

 /** Fold a consultation's usage into the session aggregate; optionally notify clients. */
 recordUsage(sessionId: string, input: AdvisorUsageInput, broadcast = true): AdvisorUsageStats | undefined {
 const usage = input.usage
 const hasContext = typeof input.contextWindow === 'number' && input.contextWindow >0 && typeof input.contextUsedTokens === 'number' && input.contextUsedTokens >=0
 if (!usage && !hasContext) return this.statsFor(sessionId)
 const provider = typeof input.provider === 'string' ? input.provider : ''
 const model = typeof input.model === 'string' ? input.model : ''
 const previous = this.stats.get(sessionId)
 const sameModel = Boolean(previous && previous.provider === provider && previous.model === model)
 const next: AdvisorUsageStats = sameModel && previous
 ? { ...previous }
 : { sessionId, provider, model, calls:0, inputTokens:0, cacheReadTokens:0, cacheWriteTokens:0, outputTokens:0, updatedAt: Date.now() }
 if (usage) {
 next.calls +=1
 next.inputTokens += nonNegative(usage.inputTokens)
 next.outputTokens += nonNegative(usage.outputTokens)
 next.cacheReadTokens += nonNegative(usage.cacheReadTokens)
 next.cacheWriteTokens += nonNegative(usage.cacheWriteTokens)
 }
 if (hasContext) {
 next.contextWindow = input.contextWindow
 next.contextUsedTokens = input.contextUsedTokens
 }
 if (typeof input.omittedMessages === 'number') next.omittedMessages = nonNegative(input.omittedMessages)
 next.updatedAt = Date.now()
 if (!sameModel && !this.stats.has(sessionId) && this.stats.size >= MAX_STATS_SESSIONS) {
 const oldest = this.stats.keys().next().value
 if (oldest !== undefined) this.stats.delete(oldest)
 }
 this.stats.set(sessionId, next)
 if (broadcast) this.broadcast({ type: 'stats', stats: next })
 return { ...next }
 }

 start(activity: AdvisorActivity): void {
 this.running.set(activity.sessionId, activity)
 this.broadcast({ type: 'running', activity })
 }

 update(activity: AdvisorActivity): void {
 if (this.running.get(activity.sessionId)?.id !== activity.id) return
 this.running.set(activity.sessionId, activity)
 this.broadcast({ type: 'running', activity })
 }

 settle(settlement: AdvisorSettlement): void {
 const current = this.running.get(settlement.sessionId)
 if (current?.id === settlement.id) this.running.delete(settlement.sessionId)
 // A slow timer update from a replaced review must not clear or duplicate the new one.
 if (current && current.id !== settlement.id) return
 const stats = this.recordUsage(settlement.sessionId, settlement, false)
 this.broadcast({ type: 'settled', settlement, ...(stats ? { stats } : {}) })
 }

 subscribe(client: Client): () => void {
 this.clients.add(client)
 return () => { this.clients.delete(client) }
 }

 /** Drop every connected stream and running row when the plugin unloads. */
 dispose(): void {
 this.running.clear()
 this.stats.clear()
 this.updateState = null
 for (const client of [...this.clients]) {
 try { client(`data: ${JSON.stringify({ type: 'snapshot', activities: [], stats: [], update: null })}\n\n`) } catch { /* closing */ }
 }
 this.clients.clear()
 }

 private broadcast(value: unknown): void {
 const payload = `data: ${JSON.stringify(value)}\n\n`
 for (const client of [...this.clients]) {
 try { client(payload) } catch { this.clients.delete(client) }
 }
 }

 /** Node http handler for ctx.webServer.register({ kind: 'exact', path }). */
 handler = (req: any, res: any): void => {
 if (req.method !== 'GET') {
 res.writeHead(405, { 'content-type': 'application/json', allow: 'GET' })
 res.end(JSON.stringify({ ok: false, error: 'method_not_allowed' }))
 return
 }
 res.writeHead(200, {
 'content-type': 'text/event-stream; charset=utf-8',
 'cache-control': 'no-cache, no-transform',
 connection: 'keep-alive',
 'x-accel-buffering': 'no',
 })
 res.write(`data: ${JSON.stringify({ type: 'snapshot', activities: this.snapshot(), stats: this.statsSnapshot(), update: this.updateSnapshot() })}\n\n`)
 const client: Client = (payload) => { res.write(payload) }
 const off = this.subscribe(client)
 const heartbeat = setInterval(() => {
 try { res.write(': ping\n\n') } catch { /* close handler cleans up */ }
 },15_000)
 heartbeat.unref?.()
 let closed = false
 const close = (): void => {
 if (closed) return
 closed = true
 clearInterval(heartbeat)
 off()
 }
 req.on('close', close)
 req.on('error', close)
 res.on('close', close)
 res.on('error', close)
 }
}