import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outDir = path.join(root, 'test-dist')
const outFile = path.join(outDir, 'tests.mjs')

fs.mkdirSync(outDir, { recursive: true })
await build({
  entryPoints: [path.join(__dirname, 'tests.tsx')],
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
