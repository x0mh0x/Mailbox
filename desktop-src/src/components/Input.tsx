import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { Icon } from './Icon'

interface FieldShellProps {
  label: string
  htmlFor: string
  error?: string
  children: ReactNode
}

function FieldShell({ label, htmlFor, error, children }: FieldShellProps) {
  return (
    <div className="mb-field">
      <label className="mb-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <span className="mb-field-error" role="alert">
          <Icon name="alert" size={13} />
          {error}
        </span>
      ) : null}
    </div>
  )
}

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function TextInput({ label, error, id, ...rest }: TextInputProps) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <FieldShell label={label} htmlFor={inputId} error={error}>
      <input id={inputId} className="mb-input" aria-invalid={Boolean(error)} {...rest} />
    </FieldShell>
  )
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export function TextArea({ label, error, id, ...rest }: TextAreaProps) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <FieldShell label={label} htmlFor={inputId} error={error}>
      <textarea id={inputId} className="mb-textarea" aria-invalid={Boolean(error)} {...rest} />
    </FieldShell>
  )
}
