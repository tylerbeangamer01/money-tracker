import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { RepaymentForm } from '@/features/debts/RepaymentForm'
import { repaymentErrorMessage } from '@/features/debts/errors'
import { useDeleteRepayment, useRepayments } from '@/features/debts/hooks'
import { cn } from '@/lib/cn'
import { formatFullDate, today } from '@/lib/date'
import { formatCurrency } from '@/lib/format'
import type { Contact, Repayment } from '@/types/transaction'

interface RepaymentListProps {
  contact: Contact
  startDate: string
  endDate: string
}

/** Repayments to one contact within a report's range, with a form to add or edit them. */
export function RepaymentList({ contact, startDate, endDate }: RepaymentListProps) {
  const [editing, setEditing] = useState<Repayment | null>(null)
  const [savedOutside, setSavedOutside] = useState<string | null>(null)
  const { data, isPending, error } = useRepayments(contact.id, startDate, endDate)

  // New repayments default to today when it falls inside the report, otherwise its last day.
  const now = today()
  const defaultDate = now >= startDate && now <= endDate ? now : endDate

  function handleSaved(saved: Repayment) {
    setEditing(null)
    setSavedOutside(saved.date < startDate || saved.date > endDate ? saved.date : null)
  }

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">Repayments to {contact.name}</h2>

      <RepaymentForm
        key={editing?.id ?? 'new'}
        contactId={contact.id}
        defaultDate={defaultDate}
        repayment={editing ?? undefined}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />
      {savedOutside && (
        <p className="text-sm text-slate-500">
          Saved on {formatFullDate(savedOutside)}, outside this report: it counts in the report that
          covers that date.
        </p>
      )}

      {error ? (
        <p className="text-expense">Failed to load repayments: {error.message}</p>
      ) : isPending ? (
        <p className="text-slate-500">Loading…</p>
      ) : data.length === 0 ? (
        <p className="text-sm text-slate-500">No repayments in this period.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.map((r) => (
            <RepaymentItem
              key={r.id}
              repayment={r}
              isEditing={editing?.id === r.id}
              onEdit={() => setEditing(r)}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}

interface RepaymentItemProps {
  repayment: Repayment
  isEditing: boolean
  onEdit: () => void
}

function RepaymentItem({ repayment, isEditing, onEdit }: RepaymentItemProps) {
  const remove = useDeleteRepayment()
  const amount = formatCurrency(repayment.amount)

  function handleDelete() {
    if (!window.confirm(`Delete repayment of ${amount}?`)) return
    remove.mutate(repayment.id)
  }

  return (
    <li className={cn('py-2', isEditing && 'bg-slate-50')}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="w-24 shrink-0 text-sm text-slate-500">
          {formatFullDate(repayment.date)}
        </span>
        <p className="min-w-0 flex-1 truncate text-sm text-slate-500">{repayment.note}</p>
        <span className="font-medium text-income tabular-nums">{amount}</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={onEdit} disabled={isEditing}>
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleDelete}
            disabled={isEditing || remove.isPending}
          >
            Delete
          </Button>
        </div>
      </div>
      {remove.error && (
        <p className="mt-1 text-xs text-expense">{repaymentErrorMessage(remove.error)}</p>
      )}
    </li>
  )
}
