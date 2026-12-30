/** Registry and GitHub release update check for the advisor plugin. */
import { request as httpsRequest } from 'node:https'
import pkg from '../../package.json'

export const ADVISOR_PACKAGE_NAME = '@yjh051108/dsh-advisor'
export const ADVISOR_GITHUB_REPO = 'yjh051108/dsh-advisor'
export const ADVISOR_UPDATE_INTERVAL_MS = 6 * 60 * 60_000
const REQUEST_TIMEOUT_MS = 8_000
const MAX_BODY_BYTES = 256_000

export interface AdvisorUpdateResult {
  currentVersion: string
  latestVersion: string
  hasUpdate: boolean
  source: 'registry' | 'github' | 'none'
  url: string
  checkedAt: number
  error?: string
}

export function compareVersions(left: string, right: string): number {
  const parse = (value: string) => {
    const [core, pre = ''] = value.replace(/^v/, '').split('-', 2)
    const nums = core.split('.').map(part => Number.parseInt(part, 10) || 0)
    return { nums: [nums[0] || 0, nums[1] || 0, nums[2] || 0], pre }
  }
  const a = parse(left)
  const b = parse(right)
  for (let index = 0; index < 3; index += 1) {
    if (a.nums[index] !== b.nums[index]) return a.nums[index] > b.nums[index] ? 1 : -1
  }
  if (!a.pre && b.pre) return 1
  if (a.pre && !b.pre) return -1
  if (a.pre === b.pre) return 0
  return a.pre > b.pre ? 1 : -1
}

export function installedAdvisorVersion(): string {
  const version = (pkg as { version?: unknown })?.version
  return typeof version === 'string' && version ? version : '0.0.0'
}

function getJson(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = httpsRequest(url, {
      method: 'GET',
      headers: { 'user-agent': 'dsh-advisor-update-check', accept: 'application/json' },
    }, (res) => {
      const chunks: Buffer[] = []
      let size = 0
      res.on('data', (chunk: Buffer) => {
        size += chunk.length
        if (size > MAX_BODY_BYTES) { req.destroy(new Error('update response too large')); return }
        chunks.push(chunk)
      })
      res.on('end', () => {
        const status = res.statusCode ?? 0
        const body = Buffer.concat(chunks).toString('utf8')
        if (status < 200 || status >= 300) { reject(new Error(`HTTP ${status}`)); return }
        try { resolve(JSON.parse(body)) } catch (error) { reject(error) }
      })
    })
    req.setTimeout(timeoutMs, () => req.destroy(new Error('update request timed out')))
    req.on('error', reject)
    req.end()
  })
}

async function checkRegistry(currentVersion: string, fetcher: (url: string) => Promise<any> = getJson): Promise<AdvisorUpdateResult | undefined> {
  try {
    const url = `https://registry.npmjs.org/${encodeURIComponent(ADVISOR_PACKAGE_NAME)}/latest`
    const body = await fetcher(url)
    const latestVersion = typeof body?.version === 'string' ? body.version : ''
    if (!latestVersion) return undefined
    return {
      currentVersion,
      latestVersion,
      hasUpdate: compareVersions(latestVersion, currentVersion) > 0,
      source: 'registry',
      url,
      checkedAt: Date.now(),
    }
  } catch {
    return undefined
  }
}

async function checkGithub(currentVersion: string, fetcher: (url: string) => Promise<any> = getJson): Promise<AdvisorUpdateResult | undefined> {
  try {
    const url = `https://api.github.com/repos/${ADVISOR_GITHUB_REPO}/releases/latest`
    const body = await fetcher(url)
    const latestVersion = typeof body?.tag_name === 'string' ? body.tag_name.replace(/^v/i, '') : ''
    if (!latestVersion) return undefined
    return {
      currentVersion,
      latestVersion,
      hasUpdate: compareVersions(latestVersion, currentVersion) > 0,
      source: 'github',
      url,
      checkedAt: Date.now(),
    }
  } catch {
    return undefined
  }
}

/** Check the npm registry first, then fall back to the latest GitHub release. Never throws. */
export async function checkAdvisorUpdate(currentVersion = installedAdvisorVersion(), fetcher: (url: string) => Promise<any> = getJson): Promise<AdvisorUpdateResult> {
  const registry = await checkRegistry(currentVersion, fetcher)
  if (registry) return registry
  const github = await checkGithub(currentVersion, fetcher)
  if (github) return github
  return {
    currentVersion,
    latestVersion: currentVersion,
    hasUpdate: false,
    source: 'none',
    url: '',
    checkedAt: Date.now(),
    error: '无法连接 npm 或 GitHub 检查更新',
  }
}

export function shouldCheckAdvisorUpdate(lastCheckedAt: number, now: number, intervalHours = 6): boolean {
  const interval = Math.max(1, Math.min(168, Math.floor(intervalHours || 6))) * 60 * 60_000
  return !lastCheckedAt || now - lastCheckedAt >= interval
}
