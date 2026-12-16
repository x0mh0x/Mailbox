import {
  PALETTE_AREA,
  ROUTES_AREA,
  SIDEBAR_NAV_AREA,
  host,
  type PluginContext,
} from '@hermes/plugin-sdk'
import { openCompose, resetUiState } from './state/ui'
import { MailboxShell } from './views/MailboxShell'

const PLUGIN_ID = 'mailbox'
const ROUTE_PATH = '/mailbox'

export default {
  id: PLUGIN_ID,
  name: 'Mailbox',
  register(ctx: PluginContext) {
    ctx.registerMany([
      {
        id: 'page',
        area: ROUTES_AREA,
        data: { path: ROUTE_PATH },
        render: () => <MailboxShell ctx={ctx} />,
      },
      {
        id: 'nav',
        area: SIDEBAR_NAV_AREA,
        order: 55,
        data: {
          path: ROUTE_PATH,
          label: 'Mailbox',
          codicon: 'mail',
        },
      },
      {
        id: 'open',
        area: PALETTE_AREA,
        data: {
          id: 'mailbox.open',
          label: 'Open Mailbox',
          keywords: ['mail', 'email', 'zoho', 'inbox'],
          run: () => host.navigate(ROUTE_PATH),
        },
      },
      {
        id: 'compose',
        area: PALETTE_AREA,
        data: {
          id: 'mailbox.compose',
          label: 'Compose email',
          keywords: ['mail', 'email', 'compose', 'new', 'zoho'],
          run: () => {
            openCompose('new')
            host.navigate(ROUTE_PATH)
          },
        },
      },
    ])

    ctx.onDispose(() => {
      resetUiState()
    })
  },
}
