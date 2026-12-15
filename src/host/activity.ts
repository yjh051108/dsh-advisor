/** Process-local live activity feed for proactive advisor reviews (same-origin SSE). */
import { randomUUID } from 'node:crypto'
import type { AdvisorActivity, AdvisorSettlement } from './types.ts'

export const ADVISOR_ACTIVITY_PATH = '/api/dsh-advisor/events'

type Client = (payload: string) => void

/**
 * Keeps the currently running proactive/final review per Session and broadcasts
 * lifecycle messages to connected DSH clients. It carries no conversation text
 * for running reviews; the settled advice itself lives in the normal chat row.
 */
export class AdvisorActivityHub {
  private readonly running = new Map<string, AdvisorActivity>()
  private readonly clients = new Set<Client>()

  createActivity(input: Omit<AdvisorActivity, 'id'>): AdvisorActivity {
    return { id: randomUUID(), ...input }
  }

  snapshot(): AdvisorActivity[] {
    return [...this.running.values()]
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
    this.broadcast({ type: 'settled', settlement })
  }

  subscribe(client: Client): () => void {
    this.clients.add(client)
    return () => { this.clients.delete(client) }
  }

  /** Drop every connected stream and running row when the plugin unloads. */
  dispose(): void {
    this.running.clear()
    for (const client of [...this.clients]) {
      try { client(`data: ${JSON.stringify({ type: 'snapshot', activities: [] })}\n\n`) } catch { /* closing */ }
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
    res.write(`data: ${JSON.stringify({ type: 'snapshot', activities: this.snapshot() })}\n\n`)
    const client: Client = (payload) => { res.write(payload) }
    const off = this.subscribe(client)
    const heartbeat = setInterval(() => {
      try { res.write(': ping\n\n') } catch { /* close handler cleans up */ }
    }, 15_000)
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
