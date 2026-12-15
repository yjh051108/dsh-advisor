/**
 * Goal-completion semantics for proactive review gating.
 *
 * the reference's advisor-review scans the current stretch backwards and sets
 * goalCompleted when it sees an accepted update_goal completion result; both
 * dueSteps and finalReviewSteps then refuse to spend another review in that
 * stretch. DSH's update_goal renders its canonical result as a JSON text block
 * `{ "goal": { "phase": "complete", ... } }`, so detect that accepted shape
 * (plus the structured proposal shape used by the original runtime/tests).
 */
import { isGenuineUserMessage } from './transcript.ts'
import type { HostMessage } from './types.ts'

function toolNameOf(message: HostMessage, names: ReadonlyMap<string, string>): string | undefined {
  if (typeof message.toolName === 'string') return message.toolName
  const callId = message.toolCallId ?? (message.source as any)?.toolCallId
  return typeof callId === 'string' ? names.get(callId) : undefined
}

/** Accepted update_goal completion only; failed or still-active updates never suppress a review. */
export function isAcceptedGoalCompletionResult(message: HostMessage, toolName?: string): boolean {
  if (message.isError === true) return false
  const name = toolName ?? message.toolName
  if (name !== 'update_goal') return false
  const details = (message as any).details
  if (details && typeof details === 'object' && !Array.isArray(details)) {
    const proposal = details.proposal
    if (proposal && typeof proposal === 'object' && !Array.isArray(proposal)
      && proposal.status === 'complete' && proposal.accepted === true) return true
  }
  const text = message.content
    .filter(block => block.type === 'text' && typeof block.text === 'string')
    .map(block => block.text as string)
    .join('')
    .trim()
  if (!text || text.length > 1_000_000) return false
  try {
    const parsed = JSON.parse(text)
    return parsed?.goal?.phase === 'complete'
  } catch {
    return false
  }
}

/**
 * Whether the stretch since the last review, genuine user message or
 * compaction checkpoint contains an accepted goal completion. Mirrors
 * the reference stepsSinceReview: runtime notices (including goal wrap-up context)
 * are not boundaries; assistant messages and other tool results are skipped.
 */
export function goalCompletedInStretch(messages: readonly HostMessage[]): boolean {
  const names = new Map<string, string>()
  for (const message of messages) {
    if (message.role !== 'assistant' || !Array.isArray(message.content)) continue
    for (const block of message.content) {
      if (block.type === 'tool-call' && typeof block.id === 'string' && typeof block.name === 'string') names.set(block.id, block.name)
    }
  }
  let completed = false
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (!message) continue
    if (message.role === 'user') {
      const kind = message.source?.kind
      if (kind === 'advisor-review' || kind === 'compact-checkpoint' || isGenuineUserMessage(message)) break
      continue
    }
    if ((message.role === 'tool' || message.role === 'toolResult')
      && isAcceptedGoalCompletionResult(message, toolNameOf(message, names))) {
      completed = true
    }
  }
  return completed
}
