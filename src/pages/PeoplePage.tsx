import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { ContactItem } from '@/features/contacts/ContactItem'
import { contactErrorMessage } from '@/features/contacts/errors'
import { useContacts, useCreateContact } from '@/features/contacts/hooks'
import { useDebtSummary } from '@/features/debts/hooks'
import { today } from '@/lib/date'

/** People who pay for some expenses on the user's behalf. */
export function PeoplePage() {
  const [name, setName] = useState('')
  const { data: contacts = [], isPending, error } = useContacts()
  const create = useCreateContact()
  // A one-day range ending today: its closing balance is what is owed as of today.
  const now = today()
  const debts = useDebtSummary(now, now)
  const balances = new Map(debts.data?.map((d) => [d.contactId, d.closing]))

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    create.mutate(trimmed, { onSuccess: () => setName('') })
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">People</h1>

      <Card className="space-y-3">
        <p className="text-sm text-slate-500">
          People who pay for some of your expenses. Pick them as “Paid by” on an expense, then
          record what you pay back from a report.
        </p>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (create.error) create.reset()
            }}
          />
          <Button type="submit" disabled={create.isPending || !name.trim()}>
            Add
          </Button>
        </form>
        {create.error && (
          <p className="text-xs text-expense">{contactErrorMessage(create.error)}</p>
        )}

        {isPending ? (
          <p className="text-slate-500">Loading…</p>
        ) : error ? (
          <p className="text-expense">Failed to load people: {error.message}</p>
        ) : contacts.length === 0 ? (
          <p className="text-sm text-slate-500">No one yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {contacts.map((c) => (
              <ContactItem key={c.id} contact={c} balance={balances.get(c.id)} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
