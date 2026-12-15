#!/usr/bin/env node
/**
 * Local stress probe for the stateless transcript serializer (no DSH, no network).
 * Usage: node --expose-gc scripts/stress-transcript.mjs > docs/stress-evidence.json
 * All data is generated in memory; the product code performs no disk I/O.
 */
import { performance } from 'node:perf_hooks'
import { serializeTranscript, estimateTextTokens, TRANSCRIPT_IMAGE_TOKEN_ESTIMATE } from '../lib/index.js'

const gc = globalThis.gc
const mb = value => Number((value / 1024 / 1024).toFixed(2))
// process.resourceUsage().maxRSS is reported in KiB on this platform.
const maxRssMB = () => Number((process.resourceUsage().maxRSS / 1024).toFixed(2))
const before = { ...process.memoryUsage(), maxRSSMB: maxRssMB() }
const started = performance.now()
const rows = []

function countTokens(result) {
  return result.content.reduce((sum, part) => sum + (part.type === 'text' ? estimateTextTokens(part.text) : TRANSCRIPT_IMAGE_TOKEN_ESTIMATE), 0)
}
function snapshot() {
  const usage = process.memoryUsage()
  return { rssMB: mb(usage.rss), heapUsedMB: mb(usage.heapUsed), externalMB: mb(usage.external), maxRSSMB: maxRssMB() }
}
function run(label, messages, budgetTokens, expectWithinBudget = true) {
  gc?.()
  const startMem = snapshot()
  const t0 = performance.now()
  const result = serializeTranscript({ systemPrompt: 'Stress system prompt. '.repeat(40), messages, budgetTokens, canAskUser: true })
  const elapsedMs = Number((performance.now() - t0).toFixed(1))
  const endMem = snapshot()
  const tokens = countTokens(result)
  if (expectWithinBudget && tokens > budgetTokens) throw new Error(`${label}: estimated output tokens ${tokens} exceeds budget ${budgetTokens}`)
  const row = {
    label, messages: messages.length,
    inputChars: messages.reduce((sum, message) => sum + message.content.reduce((n, block) => n + (typeof block.text === 'string' ? block.text.length : 0), 0), 0),
    budgetTokens, omittedMessages: result.omittedMessages, outputChars: result.text.length,
    estimatedOutputTokens: tokens, withinBudget: tokens <= budgetTokens, elapsedMs,
    startRSSMB: startMem.rssMB, endRSSMB: endMem.rssMB, endHeapUsedMB: endMem.heapUsedMB, maxRSSMB: endMem.maxRSSMB,
  }
  rows.push(row)
  return row
}
const system = { id: 'sys', role: 'system', content: [{ type: 'text', text: 'stress' }] }
const user = text => ({ id: 'u', role: 'user', content: [{ type: 'text', text }], source: { kind: 'user' } })
const assistant = text => ({ id: 'a', role: 'assistant', content: [{ type: 'text', text }], source: { kind: 'model' } })

// Warm up the JIT before measuring.
serializeTranscript({ systemPrompt: 's', messages: [system, user('warmup'), assistant('ok')], budgetTokens: 1000 })

// 1) 5k ordinary turns, English/code-heavy.
const codeMessages = [system, user('TASK: review the implementation evidence.')]
for (let i = 0; i < 5_000; i += 1) codeMessages.push(assistant(`step ${i} {"index":${i},"status":"ok","path":"src/module-${i % 97}.ts"} ` + 'abcdefghij'.repeat(14)))
run('5k ASCII/code messages', codeMessages, 6_000)

// 2) 15k CJK turns.
const cjkMessages = [system, user('任务：审阅这份很长的中文工作记录，保留关键约束。')]
for (let i = 0; i < 15_000; i += 1) cjkMessages.push(assistant(`第${i}步：` + '检查构建产物、接口兼容性与回归证据。'.repeat(8)))
run('15k CJK messages', cjkMessages, 12_000)

// 3) 2k messages + 200 image-bearing tool results; only a bounded tail should survive.
const imageMessages = [system, user('TASK: compare screenshots.')]
for (let i = 0; i < 2_000; i += 1) {
  imageMessages.push(assistant(`step ${i} ` + 'word '.repeat(40)))
  if (i % 10 === 0) imageMessages.push({ id: `t${i}`, role: 'tool', toolCallId: `c${i}`, content: [{ type: 'text', text: `image result ${i}` }, { type: 'image', attachment: { attachmentId: 'sha256:' + 'a'.repeat(64), mediaType: 'image/png', bytes: 4096, width: 640, height: 480, name: `shot-${i}.png` } }], source: { kind: 'tool' }, isError: false })
}
imageMessages.push(assistant('NEWEST image-bearing final message'))
run('2k turns + 200 images', imageMessages, 20_000, true)

// 4) One 3M-character newest message exceeds budget by itself: kept whole by design.
const hugeText = 'NEWEST-BEGIN ' + '中'.repeat(3_000_000) + ' END'
const hugeMessages = [system, user('TASK: inspect the giant output.'), ...Array.from({ length: 2_000 }, (_, i) => assistant(`middle ${i} ` + 'x'.repeat(120))), assistant(hugeText)]
run('3M-char newest message', hugeMessages, 8_000, false)

const ended = performance.now()
gc?.()
const after = snapshot()
const report = {
  measuredAt: new Date().toISOString(),
  node: process.version,
  totalElapsedMs: Number((ended - started).toFixed(1)),
  rssBeforeMB: mb(before.rss), rssAfterMB: after.rssMB, heapUsedBeforeMB: mb(before.heapUsed), heapUsedAfterMB: after.heapUsedMB,
  peakMaxRSSBeforeMB: before.maxRSSMB, peakMaxRSSAfterMB: after.maxRSSMB,
  rows,
  note: 'Generated in memory only; process.resourceUsage().maxRSS is the process peak reported by the OS (KiB converted to MiB). No disk I/O or network is performed by the product code. The newest message is kept even when alone over budget; all other rows are asserted within budget under the conservative estimator.',
}
process.stdout.write(JSON.stringify(report, null, 2) + '\n')
