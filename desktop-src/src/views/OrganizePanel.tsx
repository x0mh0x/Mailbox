import { useEffect, useState } from 'react'
import { toMailboxError } from '../api/client'
import type {
  MailFolder,
  MailLabel,
  MailMessageDetail,
  MailboxErrorInfo,
} from '../api/types'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'

export interface OrganizePanelProps {
  messageIds: string[]
  selectedMessage: MailMessageDetail | null
  folders: MailFolder[]
  currentFolderId: string
  labels: MailLabel[]
  labelsLoading: boolean
  labelsError: MailboxErrorInfo | null
  actionBusy: string | null
  onClose: () => void
  onMove: (folderId: string) => void
  onApplyFlag: (flagId: string) => void
  onApplyLabels: (add: string[], remove: string[]) => void
  onCreateLabel: (name: string) => Promise<MailLabel>
}

function sameMembers(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  const set = new Set(a)
  return b.every((item) => set.has(item))
}

export function OrganizePanel({
  messageIds,
  selectedMessage,
  folders,
  currentFolderId,
  labels,
  labelsLoading,
  labelsError,
  actionBusy,
  onClose,
  onMove,
  onApplyFlag,
  onApplyLabels,
  onCreateLabel,
}: OrganizePanelProps) {
  const singleTarget = messageIds.length === 1 && selectedMessage?.id === messageIds[0]
  const messageIdsKey = messageIds.join(',')
  const labelsKey = (singleTarget ? selectedMessage?.labelIds ?? [] : []).join(',')

  const [folderId, setFolderId] = useState('')
  const [flagId, setFlagId] = useState('0')
  const [initialLabels, setInitialLabels] = useState<string[]>([])
  const [selectedLabels, setSelectedLabels] = useState<string[]>([])
  const [newLabelName, setNewLabelName] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  useEffect(() => {
    const starting = singleTarget ? selectedMessage?.labelIds ?? [] : []
    setFolderId('')
    setFlagId(singleTarget ? selectedMessage?.flagId || '0' : '0')
    setInitialLabels(starting)
    setSelectedLabels(starting)
    setCreateError(null)
  }, [messageIdsKey, labelsKey, singleTarget, selectedMessage?.id, selectedMessage?.flagId])

  function toggleLabel(labelId: string) {
    setSelectedLabels((current) =>
      current.includes(labelId)
        ? current.filter((id) => id !== labelId)
        : [...current, labelId]
    )
  }

  async function handleCreateLabel() {
    const name = newLabelName.trim()
    if (!name || creating) return
    setCreating(true)
    setCreateError(null)
    try {
      const created = await onCreateLabel(name)
      if (created.id) {
        setSelectedLabels((current) =>
          current.includes(created.id) ? current : [...current, created.id]
        )
      }
      setNewLabelName('')
    } catch (caught) {
      setCreateError(toMailboxError(caught).message)
    } finally {
      setCreating(false)
    }
  }

  function handleApplyLabels() {
    const add = selectedLabels.filter((id) => !initialLabels.includes(id))
    const remove = initialLabels.filter((id) => !selectedLabels.includes(id))
    if (!add.length && !remove.length) return
    onApplyLabels(add, remove)
  }

  const hasLabelChanges = singleTarget
    ? !sameMembers(selectedLabels, initialLabels)
    : selectedLabels.length > 0
  const folderOptions = folders.filter((folder) => folder.id !== currentFolderId)

  return (
    <section className="mb-organize" aria-label="Organize messages">
      <div className="mb-organize-head">
        <span className="mb-organize-title">
          <Icon name="label" size={14} />
          Organize
        </span>
        <span className="mb-tag">
          {messageIds.length === 1 ? '1 message' : `${messageIds.length} messages`}
        </span>
        <span className="mb-reader-spacer" />
        <button
          type="button"
          className="mb-chip-remove"
          aria-label="Close organize panel"
          title="Close"
          onClick={onClose}
        >
          <Icon name="close" size={11} />
        </button>
      </div>

      <div className="mb-organize-grid">
        <div className="mb-field">
          <span className="mb-label">Move to folder</span>
          <div className="mb-organize-row">
            <select
              className="mb-input mb-select"
              aria-label="Move to folder"
              value={folderId}
              onChange={(event) => setFolderId(event.target.value)}
            >
              <option value="">Choose folder…</option>
              {folderOptions.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
            <Button
              variant="secondary"
              compact
              disabled={!folderId || Boolean(actionBusy)}
              onClick={() => onMove(folderId)}
            >
              Move
            </Button>
          </div>
        </div>

        <div className="mb-field">
          <span className="mb-label">Flag</span>
          <div className="mb-organize-row">
            <select
              className="mb-input mb-select"
              aria-label="Flag"
              value={flagId}
              onChange={(event) => setFlagId(event.target.value)}
            >
              <option value="0">No flag</option>
              <option value="1">Info</option>
              <option value="2">Important</option>
              <option value="3">Follow-up</option>
            </select>
            <Button
              variant="secondary"
              compact
              disabled={Boolean(actionBusy)}
              onClick={() => onApplyFlag(flagId)}
            >
              Apply flag
            </Button>
          </div>
        </div>
      </div>

      <div className="mb-organize-labels">
        <span className="mb-label">Labels</span>
        {labelsLoading ? (
          <div
            className="mb-skeleton mb-skeleton--line mb-skeleton--medium"
            aria-label="Loading labels"
            aria-busy="true"
          />
        ) : labelsError ? (
          <span className="mb-field-error" role="alert">
            <Icon name="alert" size={13} />
            {labelsError.message}
          </span>
        ) : labels.length ? (
          <div className="mb-label-list" role="group" aria-label="Labels">
            {labels.map((label) => (
              <label className="mb-label-option" key={label.id}>
                <input
                  type="checkbox"
                  checked={selectedLabels.includes(label.id)}
                  onChange={() => toggleLabel(label.id)}
                />
                <span>{label.name}</span>
              </label>
            ))}
          </div>
        ) : (
          <span className="mb-compose-hint">No labels yet. Create one below.</span>
        )}

        <div className="mb-organize-row">
          <input
            className="mb-input"
            type="text"
            aria-label="New label name"
            placeholder="New label name"
            value={newLabelName}
            onChange={(event) => setNewLabelName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                void handleCreateLabel()
              }
            }}
          />
          <Button
            variant="secondary"
            compact
            disabled={creating || !newLabelName.trim()}
            onClick={() => void handleCreateLabel()}
          >
            {creating ? 'Creating…' : 'Create'}
          </Button>
          <Button
            variant="primary"
            compact
            disabled={Boolean(actionBusy) || !hasLabelChanges}
            onClick={handleApplyLabels}
          >
            Apply labels
          </Button>
        </div>
        {createError ? (
          <span className="mb-field-error" role="alert">
            <Icon name="alert" size={13} />
            {createError}
          </span>
        ) : null}
      </div>
    </section>
  )
}
