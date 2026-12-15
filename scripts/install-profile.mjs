#!/usr/bin/env node
/**
 * Install this local plugin bundle into a DSH profile without invoking npm.
 * Usage: node scripts/install-profile.mjs [profileName=desktop]
 *        node scripts/install-profile.mjs --uninstall [profileName=desktop]
 *
 * Backups of the profile's package.json are placed beside the file with a
 * timestamp. The actual plugin bundle remains in this directory and is linked
 * into the profile's node_modules as a junction (Windows) or directory symlink.
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const project = path.resolve(here, '..')
const args = process.argv.slice(2)
const uninstall = args.includes('--uninstall')
const profileArg = args.find(arg => !arg.startsWith('--')) || process.env.DSH_PROFILE || 'desktop'
const dshHome = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
const profileDir = path.join(dshHome, 'profiles', profileArg)
const pkgPath = path.join(profileDir, 'package.json')
const linkPath = path.join(profileDir, 'node_modules', 'dsh-advisor')
const pluginName = 'dsh-advisor'

if (!fs.existsSync(pkgPath)) throw new Error(`Profile package.json not found: ${pkgPath}`)
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const backup = `${pkgPath}.bak-dsh-advisor-${stamp}`
fs.copyFileSync(pkgPath, backup)
fs.mkdirSync(path.dirname(linkPath), { recursive: true })

if (uninstall) {
  delete pkg.dependencies?.[pluginName]
  if (Array.isArray(pkg.dsh?.profile?.bundles)) {
    pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter(name => name !== pluginName)
  }
  if (fs.existsSync(linkPath)) fs.unlinkSync(linkPath)
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify({ uninstalled: true, profileDir, backup }))
} else {
  pkg.dependencies ??= {}
  pkg.dependencies[pluginName] = `link:${project.replace(/\\/g, '/')}`
  pkg.dsh ??= {}
  pkg.dsh.profile ??= {}
  pkg.dsh.profile.bundles ??= []
  if (!pkg.dsh.profile.bundles.includes(pluginName)) pkg.dsh.profile.bundles.push(pluginName)
  if (fs.existsSync(linkPath)) {
    const stat = fs.lstatSync(linkPath)
    if (!stat.isSymbolicLink()) throw new Error(`Refusing to replace a non-link path: ${linkPath}`)
    fs.unlinkSync(linkPath)
  }
  fs.symlinkSync(project, linkPath, process.platform === 'win32' ? 'junction' : 'dir')
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify({ installed: true, profileDir, linkPath, project, backup, bundles: pkg.dsh.profile.bundles.length }))
}
