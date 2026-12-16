#!/usr/bin/env node
/**
 * Install this local plugin bundle into a DSH profile without invoking npm.
 * Usage: node scripts/install-profile.mjs [profileName=desktop]
 *        node scripts/install-profile.mjs --uninstall [profileName=desktop]
 *
 * This is the local development/link installer. Released versions are installed
 * from npm as `@yjh051108/dsh-advisor` and updated by DSH's Plugin Manager.
 *
 * Backups of the profile's package.json are placed beside the file with a
 * timestamp. The actual plugin bundle remains in this directory and is linked
 * into the profile's node_modules as a junction (Windows) or directory symlink.
 * Existing unscoped local links created before the scoped rename are migrated;
 * the dsh-advisor settings id and all of its config are preserved.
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
const projectPkg = JSON.parse(fs.readFileSync(path.join(project, 'package.json'), 'utf8'))
const pluginName = projectPkg.name
const linkPath = path.join(profileDir, 'node_modules', ...pluginName.split('/'))
const legacyName = 'dsh-advisor'
const legacyLinkPath = path.join(profileDir, 'node_modules', legacyName)
const safeName = pluginName.replace(/[^a-zA-Z0-9_-]+/g, '-')

if (!fs.existsSync(pkgPath)) throw new Error(`Profile package.json not found: ${pkgPath}`)
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const backup = `${pkgPath}.bak-${safeName}-${stamp}`
fs.copyFileSync(pkgPath, backup)
fs.mkdirSync(path.dirname(linkPath), { recursive: true })

const normalize = value => path.resolve(value.replace(/^\\\\\?\\/, '')).replace(/\\/g, '/').toLowerCase()
const isOurs = target => normalize(target) === normalize(project)
const isProjectLinkSpec = spec => typeof spec === 'string' && spec.startsWith('link:') && isOurs(spec.slice(5))
const isProjectJunction = target => {
  try {
    const stat = fs.lstatSync(target)
    if (!stat.isSymbolicLink()) return false
    const raw = fs.readlinkSync(target)
    return isOurs(path.isAbsolute(raw) ? raw : path.resolve(path.dirname(target), raw))
  } catch { return false }
}

/** Migrate only our old unscoped local link; never touch an unrelated npm package. */
function removeLegacyLocalInstall() {
  if (legacyName === pluginName) return
  if (isProjectLinkSpec(pkg.dependencies?.[legacyName])) {
    delete pkg.dependencies[legacyName]
    if (Array.isArray(pkg.dsh?.profile?.bundles)) {
      pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter(name => name !== legacyName)
    }
  }
  if (isProjectJunction(legacyLinkPath)) fs.unlinkSync(legacyLinkPath)
}

if (uninstall) {
  delete pkg.dependencies?.[pluginName]
  if (Array.isArray(pkg.dsh?.profile?.bundles)) {
    pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter(name => name !== pluginName)
  }
  if (legacyName !== pluginName && isProjectLinkSpec(pkg.dependencies?.[legacyName])) {
    delete pkg.dependencies[legacyName]
    if (Array.isArray(pkg.dsh?.profile?.bundles)) {
      pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter(name => name !== legacyName)
    }
  }
  if (fs.existsSync(linkPath) && fs.lstatSync(linkPath).isSymbolicLink()) fs.unlinkSync(linkPath)
  if (isProjectJunction(legacyLinkPath)) fs.unlinkSync(legacyLinkPath)
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify({ uninstalled: true, profileDir, pluginName, backup }))
} else {
  removeLegacyLocalInstall()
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

  // Keep the existing override entry id and config, but update its module name
  // to the new scoped package so DSH can resolve it after the rename.
  const patchPath = path.join(profileDir, 'cordis.patch.yml')
  if (fs.existsSync(patchPath)) {
    const before = fs.readFileSync(patchPath, 'utf8')
    const pattern = /(^-\s*id:\s*dsh-advisor\s*\r?\n\s*name:\s*)['"]?dsh-advisor['"]?(?=\s*(?:\r?\n|$))/m
    const after = before.replace(pattern, `$1'${pluginName}'`)
    if (after !== before) {
      fs.copyFileSync(patchPath, `${patchPath}.bak-${safeName}-${stamp}`)
      fs.writeFileSync(patchPath, after, 'utf8')
    }
  }
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8')
  console.log(JSON.stringify({ installed: true, profileDir, pluginName, linkPath, project, backup, bundles: pkg.dsh.profile.bundles.length }))
}
