/**
 * Deterministic esbuild pipeline for the Mailbox Hermes Desktop plugin.
 *
 * - Always runs `tsc --noEmit` first.
 * - Builds into a temporary `dist/plugin.js` first.
 * - Enforces the Hermes desktop plugin external import allowlist.
 * - Verifies syntax and forbidden constructs before optional `--promote`.
 */

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ENTRY_FILE = path.join(__dirname, 'src', 'plugin.tsx')
const TEMP_DIR = path.join(__dirname, 'dist')
const TEMP_OUT = path.join(TEMP_DIR, 'plugin.js')
const TARGET_OUT = path.resolve(__dirname, '..', 'desktop', 'plugin.js')

const ALLOWED_EXTERNALS = new Set([
  '@hermes/plugin-sdk',
  'react',
  'react/jsx-runtime',
])

const promote = process.argv.includes('--promote')

function verifyBundleContract(bundlePath) {
  const source = fs.readFileSync(bundlePath, 'utf8')
  const importMatches = [...source.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)]
  const specifiers = [...new Set(importMatches.map((m) => m[1]))]
  if (specifiers.length === 0) {
    throw new Error('Built bundle has no ESM imports; expected Hermes plugin externals')
  }
  for (const spec of specifiers) {
    if (!ALLOWED_EXTERNALS.has(spec)) {
      throw new Error(`Disallowed external import specifier in built bundle: ${spec}`)
    }
  }

  const forbidden = [
    ['dynamic import', /\bimport\s*\(/],
    ['eval', /(?<![\w$.])eval\s*\(/],
    ['new Function', /\bnew\s+Function\s*\(/],
    ['raw fetch', /(?<![\w$.])fetch\s*\(/],
    ['XMLHttpRequest', /\bXMLHttpRequest\b/],
    ['window.hermesDesktop', /\b(?:window|globalThis|self)\s*(?:\?\.|\.)\s*hermesDesktop\b/],
  ]
  for (const [label, regex] of forbidden) {
    if (regex.test(source)) {
      throw new Error(`Forbidden construct detected in built bundle: ${label}`)
    }
  }

  execFileSync(process.execPath, ['--check', bundlePath], { stdio: 'inherit' })
  return { specifiers, sizeBytes: fs.statSync(bundlePath).size }
}

async function main() {
  const tscBin = path.join(__dirname, 'node_modules', '.bin', 'tsc')
  execFileSync(tscBin, ['--noEmit'], { cwd: __dirname, stdio: 'inherit' })

  fs.mkdirSync(TEMP_DIR, { recursive: true })
  await build({
    entryPoints: [ENTRY_FILE],
    outfile: TEMP_OUT,
    bundle: true,
    format: 'esm',
    splitting: false,
    platform: 'browser',
    target: ['es2022', 'chrome124'],
    jsx: 'automatic',
    external: [...ALLOWED_EXTERNALS],
    legalComments: 'none',
    minify: false,
    banner: {
      js: [
        '// Mailbox — Hermes Desktop Plugin (Built Artifact · Husain Bento UI)',
        '// Built deterministically from desktop-src via esbuild.',
        '// External imports ONLY: @hermes/plugin-sdk, react, react/jsx-runtime.',
      ].join('\n'),
    },
  })

  const { specifiers, sizeBytes } = verifyBundleContract(TEMP_OUT)
  console.log(
    `Built temporary bundle: ${path.relative(__dirname, TEMP_OUT)} (${sizeBytes} bytes, imports: ${specifiers.join(', ')})`
  )

  if (promote) {
    fs.mkdirSync(path.dirname(TARGET_OUT), { recursive: true })
    fs.copyFileSync(TEMP_OUT, TARGET_OUT)
    console.log(`Promoted validated bundle -> ${TARGET_OUT} (${sizeBytes} bytes)`)
  }
}

main().catch((err) => {
  console.error('Build failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
