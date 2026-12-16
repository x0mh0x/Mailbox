import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outDir = path.join(root, 'test-dist')
const outFile = path.join(outDir, 'render-screens.mjs')
const previewDir = '/tmp/mailbox-preview'
const fontsDir = path.join(previewDir, 'fonts')

fs.mkdirSync(outDir, { recursive: true })
fs.mkdirSync(fontsDir, { recursive: true })

const hermesHome = process.env.HERMES_HOME || path.join(os.homedir(), '.hermes')
const fontSources = [
  [
    path.join(hermesHome, 'hermes-agent/apps/docs/public/fonts/inter.woff2'),
    path.join(fontsDir, 'inter.woff2'),
  ],
  [
    path.join(hermesHome, 'hermes-agent/apps/desktop/src/fonts/JetBrainsMono-Regular.woff2'),
    path.join(fontsDir, 'JetBrainsMono-Regular.woff2'),
  ],
]
for (const [source, target] of fontSources) {
  if (fs.existsSync(source) && !fs.existsSync(target)) {
    fs.copyFileSync(source, target)
  }
}

await build({
  entryPoints: [path.join(__dirname, 'render-screens.tsx')],
  outfile: outFile,
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: ['node22'],
  jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', 'react-dom/server', 'node:*'],
  alias: {
    '@hermes/plugin-sdk': path.join(__dirname, 'sdk-mock.ts'),
  },
  legalComments: 'none',
})

execFileSync(process.execPath, [outFile], { cwd: root, stdio: 'inherit' })
