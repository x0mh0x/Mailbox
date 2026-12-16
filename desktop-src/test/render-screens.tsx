import fs from 'node:fs'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'

import { resetThemeState, setTheme } from '../src/state/theme'
import { resetUiState, setComposeOpen } from '../src/state/ui'
import { MailboxView } from '../src/views/MailboxView'
import { createSampleState, SAMPLE_ACTIONS } from '../src/views/sampleData'

const outDir = '/tmp/mailbox-preview'
fs.mkdirSync(outDir, { recursive: true })

const previewCss = `
@font-face {
  font-family: 'Inter';
  src: url('./fonts/inter.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}
@font-face {
  font-family: 'JetBrains Mono';
  src: url('./fonts/JetBrainsMono-Regular.woff2') format('woff2');
  font-weight: 100 800;
  font-display: swap;
}
html, body, #root { height: 100%; margin: 0; }
body { overflow: hidden; }
`

function writePreview(name: string, theme: 'dark' | 'light', compose: boolean) {
  resetUiState()
  resetThemeState()
  setTheme(theme)
  if (compose) setComposeOpen(true)
  const markup = renderToStaticMarkup(<MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />)
  const html = `<!doctype html>
<html lang="en" data-preview-theme="${theme}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Mailbox — ${theme}${compose ? ' — compose' : ''}</title>
<style>${previewCss}</style>
</head>
<body><div id="root">${markup}</div></body>
</html>`
  fs.writeFileSync(path.join(outDir, name), html, 'utf8')
}

writePreview('desktop-dark.html', 'dark', false)
writePreview('desktop-light.html', 'light', false)
writePreview('mobile-dark.html', 'dark', false)
writePreview('mobile-light.html', 'light', false)
writePreview('compose-dark.html', 'dark', true)
writePreview('compose-light.html', 'light', true)
resetUiState()
resetThemeState()
setTheme('dark')
console.log(`Wrote preview HTML files to ${outDir}`)
