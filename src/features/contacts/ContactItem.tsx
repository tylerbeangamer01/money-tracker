import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { contactErrorMessage } from '@/features/contacts/errors'
import { useDeleteContact, useRenameContact } from '@/features/contacts/hooks'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import type { Contact } from '@/types/transaction'

interface ContactItemProps {
  contact: Contact
  /** What the user owes this person today. Negative = overpaid. */
  balance?: number
}

export function ContactItem({ contact, balance }: ContactItemProps) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(contact.name)
  const rename = useRenameContact()
  const remove = useDeleteContact()
  const error = rename.error ?? remove.error

  function startEditing() {
    setName(contact.name)
    rename.reset()
    setEditing(true)
  }

  function handleRename(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || trimmed === contact.name) {
      setEditing(false)
      return
    }
    rename.mutate({ id: contact.id, name: trimmed }, { onSuccess: () => setEditing(false) })
  }

  function handleDelete() {
    if (!window.confirm(`Delete "${contact.name}"?`)) return
    remove.mutate(contact.id)
  }

  return (
    <li className="py-2">
      {editing ? (
        <form onSubmit={handleRename} className="flex items-center gap-2">
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
            className="py-1"
          />
          <Button type="submit" size="sm" disabled={rename.isPending}>
            Save
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex-1 truncate">{contact.name}</span>
          {balance !== undefined && (
            <span
              className={cn(
                'text-sm tabular-nums',
                balance > 0 ? 'text-expense' : balance < 0 ? 'text-income' : 'text-slate-500',
              )}
            >
              {balance > 0
                ? `You owe ${formatCurrency(balance)}`
                : balance < 0
                  ? `Overpaid ${formatCurrency(-balance)}`
                  : 'Settled'}
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={startEditing}>
            Rename
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={remove.isPending}>
            Delete
          </Button>
        </div>
      )}
      {error && <p className="mt-1 text-xs text-expense">{contactErrorMessage(error)}</p>}
    </li>
  )
}
