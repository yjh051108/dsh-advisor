#!/usr/bin/env node
/** Build host and client bundles with the workspace's tsdown installation. */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const candidates = [
  process.env.TSDOWN_RUN,
  path.join(project, 'node_modules', 'tsdown', 'dist', 'run.mjs'),
].filter(Boolean)
const run = candidates.find(file => fs.existsSync(file))
if (!run) throw new Error('tsdown not found. Install devDependencies or set TSDOWN_RUN to tsdown/dist/run.mjs')
const child = spawnSync(process.execPath, [run, '--config', 'tsdown.config.ts', '--no-clean'], { cwd: project, stdio: 'inherit' })
process.exit(child.status ?? 1)
