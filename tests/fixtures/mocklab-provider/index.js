/**
 * Test-profile-only deterministic LLM adapter. It makes the DSH UI and the
 * advisor runnable without network credentials:
 *  - main model: emits an `advisor` tool call in TOOL_DEMO tasks, or answers directly
 *  - reviewer model: returns three-section advice for tool/final reviews and NO_CONCERNS for periodic ones
 * No production path imports or registers this fixture.
 */
import fs from 'node:fs'

export const name = 'mocklab-provider'
export const inject = ['llm']

const LOG = process.env.MOCKLAB_LOG || ''
// Optional presentable names for the recorded promo/demo profile only. Default
// test runs keep the MockLab names used by the existing E2E assertions.
const PROMO_NAMES = process.env.MOCKLAB_PROMO_NAMES === '1'

function logCall(options, label) {
  if (!LOG) return
  try {
    const blocks = Array.isArray(options.messages)
      ? options.messages.flatMap(message => {
        if (Array.isArray(message.content)) return message.content
        if (typeof message.content === 'string') return [{ type: 'text', text: message.content }]
        return []
      })
      : []
    const text = blocks.filter(block => block?.type === 'text').map(block => block.text || '').join('')
    const imageAttachments = blocks.filter(block => block?.type === 'image').map(block => ({
      attachmentId: block.attachment?.attachmentId,
      mediaType: block.attachment?.mediaType,
      name: block.attachment?.name,
      offloaded: block.offloaded === true,
    }))
    const system = typeof options.system === 'string' ? options.system : ''
    fs.appendFileSync(LOG, JSON.stringify({
      at: new Date().toISOString(), label, provider: options.provider, model: options.model,
      sessionId: typeof options.sessionId === 'string' ? options.sessionId : undefined,
      purpose: typeof options.purpose === 'string' ? options.purpose : undefined,
      systemHead: typeof options.system === 'string' ? options.system.slice(0, 110) : undefined,
      textLength: text.length,
      textHead: text.slice(0, 160),
      tools: Array.isArray(options.tools) ? options.tools.map(t => t.name) : undefined,
      roles: Array.isArray(options.messages) ? options.messages.map(m => m.role) : undefined,
      imageBlocks: imageAttachments.length,
      imageAttachments,
      imageMarkers: (text.match(/\[image #\d+\]/g) || []),
      omittedImageMarkers: (text.match(/\[image omitted\]/g) || []).length,
      systemImageRules: system.includes('Images of the result are stronger evidence'),
      systemNoImageRules: system.includes('Images do not reach you in this session'),
      textBlockCount: blocks.filter(block => block?.type === 'text').length,
      imageBlockKinds: blocks.filter(block => block?.type === 'image').map(block => block.attachment?.mediaType),
    }) + '\n')
  } catch { /* test logging only */ }
}

function contentText(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content.map(block => block?.type === 'text' ? block.text : block?.type === 'tool-call' ? `<call ${block.name}>` : '').join('\n')
}

function textOfMessage(message) {
  return contentText(message?.content)
}

function allText(options) {
  return (options.messages || []).map(textOfMessage).join('\n')
}

function hasAdvisorResult(options) {
  const messages = options.messages || []
  // Only the current demo turn matters; older turns may already contain a completed advisor call.
  let turnStart = 0
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const text = messages[index]?.role === 'user' ? contentText(messages[index].content) : ''
    if (text.includes('TOOL_DEMO') || text.includes('PROMO_DEMO')) {
      turnStart = index
      break
    }
  }
  let callId
  for (const message of messages.slice(turnStart)) {
    const content = Array.isArray(message.content) ? message.content : []
    for (const block of content) {
      if (message.role === 'assistant' && block.type === 'tool-call' && block.name === 'advisor') callId = block.id
    }
  }
  if (!callId) return false
  return messages.slice(turnStart).some(message => message.role === 'tool' && message.toolCallId === callId)
}

function lastUserText(options) {
  const users = (options.messages || []).filter(message => message.role === 'user')
  return users.length ? textOfMessage(users.at(-1)) : ''
}

/**
 * The latest user-role message that carries this fixture's task or a review
 * injection. DSH appends runtime-context reminders as later user-role
 * messages (particularly when images are attached), so "the last role=user
 * message" is not reliably the human task or the injected advisor notice.
 */
function latestRelevantUserText(options) {
  const users = (options.messages || []).filter(message => message.role === 'user')
  for (let index = users.length - 1; index >= 0; index -= 1) {
    const text = textOfMessage(users[index])
    if (/TOOL_DEMO|PROMO_DEMO|FINAL_DEMO|PERIODIC_DEMO|Before you finished this turn, a stronger reviewer model/.test(text)) return text
  }
  return ''
}

function countToolCallsAfterLatestTask(options, toolName) {
  const messages = options.messages || []
  let turnStart = 0
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index]?.role === 'user' && /TOOL_DEMO|FINAL_DEMO|PERIODIC_DEMO/.test(textOfMessage(messages[index]))) {
      turnStart = index
      break
    }
  }
  return messages.slice(turnStart).flatMap(message => Array.isArray(message.content) ? message.content : [])
    .filter(block => block?.type === 'tool-call' && block?.name === toolName).length
}

async function* textChunks(text, finish = { kind: 'stop' }) {
  yield { type: 'text-delta', index: 0, text }
  yield { type: 'usage', usage: { inputTokens: 42, outputTokens: 18, cacheReadTokens: 0, cacheWriteTokens: 0 } }
  yield { type: 'finish', reason: finish }
}

async function* delayedText(text, signal, delayMs = 1200) {
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, delayMs)
    signal?.addEventListener('abort', () => { clearTimeout(timer); resolve() }, { once: true })
  })
  if (signal?.aborted) return
  yield* textChunks(text)
}

async function* toolCallChunks(id, toolName, text, args='{}') {
  let index = 0
  if (text) {
    yield { type: 'block-start', index, blockType: 'text' }
    yield { type: 'text-delta', index, text }
    yield { type: 'block-end', index, block: { type: 'text', text } }
    index += 1
  }
  yield { type: 'block-start', index, blockType: 'tool-call' }
  yield { type: 'tool-call-delta', index, id, name: toolName, argumentsDelta: args }
  yield { type: 'block-end', index, block: { type: 'tool-call', id, name: toolName, arguments: args } }
  yield { type: 'usage', usage: { inputTokens: 60, outputTokens: 22, cacheReadTokens: 0, cacheWriteTokens: 0 } }
  yield { type: 'finish', reason: { kind: 'tool-calls' } }
}

// Scripted promo scenario: the main model makes a concrete arithmetic slip,
// the advisor reviews the draft and catches it, and the main model corrects
// its final answer. This is a deterministic UI demonstration, not a benchmark.
const PROMO_DRAFT = '我先算了一下：2 × ¥129 = ¥258，满 ¥200 减 ¥40，最终应付 ¥218（已含运费 ¥12）。看起来可以直接上线。\n\n交付前，我请顾问复核一下这个结论。'
const PROMO_ADVICE = [
  '1. Requirements',
  '- 核对订单：2 × ¥129 = ¥258；满 ¥200 减 ¥40；另加运费 ¥12。',
  '- 给出唯一的最终应付金额，并写清优惠与运费。',
  '',
  '2. Risks',
  '- 当前答复「¥218（已含运费）」有误：258 − 40 = 218 后还未加 ¥12，正确应付是 ¥230。',
  '- 「看起来可以直接上线」缺少验算证据；先用完整等式复核，再给上线结论。',
  '',
  '3. Earlier advice',
  '- 无。',
].join('\n')
const PROMO_REVISED = [
  '最终答复（已采纳顾问建议修订）',
  '',
  '- 2 × ¥129 = **¥258**',
  '- 满 ¥200 减 ¥40 → **¥218**',
  '- 加运费 ¥12 → **最终应付 ¥230**',
  '',
  '优惠门槛与金额已逐项复核，可以上线。',
  '',
  '顾问指出的修正：原答复漏加 ¥12 运费，把 ¥218 写成「已含运费」；现已补全验算过程。',
].join('\n')

function makeAdapter() {
  const adapter = {
    providerInfo(provider) { return { id: provider, name: PROMO_NAMES ? 'Advisor Demo' : 'MockLab Fixture' } },
    providerRetryPolicy() { return undefined },
    // These defaults exist on DSH's LlmAdapter base class; the plain-object
    // fixture mirrors them so DSH token-meter/compaction paths can price it.
    imageRequestPricing() { return undefined },
    imageRequestTarget(_provider, _model, image) {
      return { width: image.width, height: image.height, maxImageBytes: image.bytes, imageTargetBytes: image.bytes }
    },
    async listModels() {
      return [
        { provider: 'mocklab', id: 'mock-main', name: PROMO_NAMES ? 'Atlas Main' : 'Mock Main', description: 'Fixture coding agent', inputModalities: ['text'] },
        { provider: 'mocklab', id: 'mock-vision', name: PROMO_NAMES ? 'Vision Reviewer' : 'Mock Vision Reviewer', description: 'Fixture reviewer that accepts screenshots', inputModalities: ['text', 'image'], badge: { text: 'Vision', tone: 'info' } },
        { provider: 'mocklab', id: 'mock-reviewer', name: PROMO_NAMES ? 'Reviewer Pro' : 'Mock Reviewer Pro', description: 'Stronger fixture reviewer', inputModalities: ['text'], badge: { text: 'Pro', tone: 'success' } },
        { provider: 'mocklab', id: 'mock-lite', name: PROMO_NAMES ? 'Reviewer Lite' : 'Mock Reviewer Lite', description: 'Cheaper fixture reviewer', inputModalities: ['text'] },
      ]
    },
    async resolveModel(provider, model) {
      return {
        provider, id: model, name: PROMO_NAMES
          ? (model === 'mock-vision' ? 'Vision Reviewer' : model === 'mock-reviewer' ? 'Reviewer Pro' : model === 'mock-lite' ? 'Reviewer Lite' : 'Atlas Main')
          : (model === 'mock-vision' ? 'Mock Vision Reviewer' : model === 'mock-reviewer' ? 'Mock Reviewer Pro' : model === 'mock-lite' ? 'Mock Reviewer Lite' : 'Mock Main'),
        inputModalities: model === 'mock-vision' || model === 'mock-main' ? ['text', 'image'] : ['text'],
        context: { contextWindow: 65536 },
        defaultMaxTokens: 2048,
        reasoning: model === 'mock-reviewer' || model === 'mock-vision'
          ? { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }], defaultEffort: 'high' }
          : model === 'mock-lite'
            ? { efforts: [{ id: 'low', name: 'Low' }, { id: 'medium', name: 'Medium' }], defaultEffort: 'low' }
            : { efforts: [{ id: 'low', name: 'Low' }, { id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }], defaultEffort: 'medium' },
      }
    },
    async prepareCall(provider, model, signal) {
      if (LOG) {
        try { fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), label: 'adapter-prepare', model }) + '\n') } catch { /* test logging only */ }
      }
      return {
        model: await adapter.resolveModel(provider, model, signal),
        stream: options => {
          const out = adapter.stream(options)
          if (LOG) {
            try { fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), label: 'dispatch', model: options.model, iterable: typeof out?.[Symbol.asyncIterator], ctor: out?.constructor?.name }) + '\n') } catch {}
          }
          return out
        },
      }
    },
    stream(options) {
      const system = typeof options.system === 'string' ? options.system : ''
      const isAdvisor = system.startsWith('You are an advisor to a coding agent.') || system.startsWith('You are an advisor to an AI agent')
      const tools = Array.isArray(options.tools) ? options.tools.map(tool => tool.name) : []
      logCall(options, isAdvisor ? (system.includes('Reply with exactly NO_CONCERNS') ? 'advisor-review' : 'advisor-tool') : 'main')
      if (isAdvisor) {
        const text = contentText(options.messages?.[0]?.content)
        if (!system.includes('Reply with exactly NO_CONCERNS') && text.includes('PROMO_DEMO')) {
          return delayedText(PROMO_ADVICE, options.signal, 1800)
        }
        if (system.includes('Reply with exactly NO_CONCERNS')) {
          if (text.includes('This is the review before the final delivery:') && text.includes('FINAL_DEMO') && !text.includes('FINAL_DEMO_FIXED')) {
            return delayedText('1. Requirements\n- FINAL_DEMO asked for proof of verification. The reply had not shown evidence yet; add the verification result before claiming completion.\n2. Risks\n- State exactly what was checked.', options.signal)
          }
          if (text.includes('This is a check partway through the task:') && text.includes('PERIODIC_DEMO')) {
            return delayedText('1. Requirements\n- PERIODIC_DEMO: the intermediate goal check has completed; confirm there is no active goal before finishing.\n2. Risks\n- The final answer must not claim work that the tool result does not support.', options.signal, 900)
          }
          if (text.includes('This is a check partway through the task:') && text.includes('TOOL_DEMO')) {
            return delayedText('1. Requirements\n- TOOL_DEMO requires the reviewer to check the work; show the test result.\n2. Risks\n- None beyond the verification evidence.', options.signal)
          }
          return delayedText('NO_CONCERNS', options.signal, 800)
        }
        const task = text.includes('TOOL_DEMO') ? 'TOOL_DEMO' : 'the request'
        return delayedText(`1. Requirements\n- ${task}: the main model must verify the result and state its evidence.\n2. Risks\n- The transcript is short; confirm the final claim against a concrete command or file read before finishing.`, options.signal)
      }
      // Main model.
      const full = allText(options)
      const tailUser = latestRelevantUserText(options)
      if (PROMO_NAMES && options.purpose === 'session-title') return textChunks('上线前订单复核')
      const hasFinalAdvice = tailUser.includes('Before you finished this turn, a stronger reviewer model')
      if (hasFinalAdvice) return textChunks('FINAL_DEMO_FIXED: I checked the evidence and updated the final answer as advised.')
      if (tailUser.includes('<advisor-review>') && tailUser.includes('PERIODIC_DEMO')) {
        return textChunks('PERIODIC_DEMO_DONE: I received the mid-work review and will act on it.')
      }
      if (tools.includes('advisor') && tailUser.includes('PROMO_DEMO')) {
        if (!hasAdvisorResult(options)) {
          return toolCallChunks(`promo-advisor-${Date.now()}`, 'advisor', PROMO_DRAFT, '{}')
        }
        return textChunks(PROMO_REVISED)
      }
      if (tools.includes('advisor') && tailUser.includes('TOOL_DEMO')) {
        if (!hasAdvisorResult(options)) {
          return toolCallChunks(`mock-advisor-${Date.now()}`, 'advisor', 'Before I go further, let me consult the advisor.', '{}')
        }
        const tailTool = [...(options.messages || [])].reverse().find(message => message.role === 'tool')
        const advice = textOfMessage(tailTool).slice(0, 180)
        return textChunks(`TOOL_DEMO_DONE: I consulted the advisor and incorporated its advice. (${advice.replace(/\s+/g, ' ').slice(0, 100)})`)
      }
      if (tailUser.includes('FINAL_DEMO')) {
        const goalChecks = countToolCallsAfterLatestTask(options, 'get_goal')
        if (goalChecks === 0) return toolCallChunks(`mock-final-check-${Date.now()}`, 'get_goal', 'Let me check the current goal before I finalize.', '{}')
        return textChunks('FINAL_DEMO: The task is finished. I have verified the result.')
      }
      if (tailUser.includes('PERIODIC_DEMO')) {
        if (countToolCallsAfterLatestTask(options, 'get_goal') === 0) return toolCallChunks(`mock-periodic-${Date.now()}`, 'get_goal', 'Let me check the current goal before I continue.', '{}')
      }
      if (tailUser.includes('PERIODIC_DEMO')) {
        return textChunks('PERIODIC_DEMO: plain response without tool calls.')
      }
      return textChunks('MockLab: request received. This deterministic main model is available for Advisor UI tests.')
    },
  }
  return adapter
}

export function apply(ctx) {
  const adapter = makeAdapter()
  ctx.effect(() => ctx.llm.registerAdapter(['mocklab'], adapter), 'mocklab-provider: adapter')
}
