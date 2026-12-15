#!/usr/bin/env node
/** Offline TypeScript check. React comes from a minimal ambient shim (src/react-shim.d.ts). */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const candidates = [
  process.env.TSC_BIN,
  path.join(project, 'node_modules', 'typescript', 'bin', 'tsc'),
].filter(Boolean)
const tsc = candidates.find(file => fs.existsSync(file))
if (!tsc) throw new Error('TypeScript not found. Install devDependencies or set TSC_BIN to typescript/bin/tsc')
const child = spawnSync(process.execPath, [tsc, '-p', 'tsconfig.json', '--noEmit'], { cwd: project, stdio: 'inherit' })
process.exit(child.status ?? 1)
