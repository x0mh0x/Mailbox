import type { PluginContext } from '@hermes/plugin-sdk'
import { MailboxView } from './MailboxView'
import { useMailbox } from './useMailbox'

export interface MailboxShellProps {
  ctx: PluginContext
}

export function MailboxShell({ ctx }: MailboxShellProps) {
  const { state, actions } = useMailbox(ctx)
  return <MailboxView state={state} actions={actions} />
}
