import type { UserConfig } from 'tsdown'
import fs from 'node:fs'

// DSH's client module loader keys the factory by the npm package name. The
// unscoped "dsh-advisor" name belongs to another npm project; this package is
// published as @yjh051108/dsh-advisor, so keep the bundle id in sync with it.
const PLUGIN_ID = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8')).name as string
const CLIENT_EXTERNALS = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
]

export default [
  {
    entry: { index: 'src/host/index.ts' },
    outDir: 'lib',
    format: 'esm',
    platform: 'node',
    target: 'node22',
    dts: false,
    sourcemap: false,
    clean: false,
    deps: {
      alwaysBundle: ['@deepseek-ai/schemastery'],
    },
    outputOptions: {
      entryFileNames: 'index.js',
    },
  },
  {
    entry: { client: 'src/client/index.tsx' },
    outDir: 'lib',
    format: 'cjs',
    platform: 'browser',
    target: 'es2022',
    dts: false,
    sourcemap: true,
    clean: false,
    deps: {
      neverBundle: CLIENT_EXTERNALS,
    },
    outputOptions: {
      entryFileNames: 'client.js',
      banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(PLUGIN_ID)}, factory: (require) => {`,
      footer: 'return module.exports; } });',
      intro: 'var module = { exports: {} }; var exports = module.exports;',
    },
  },
] satisfies UserConfig[]
