import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { RepaymentInput } from '@/features/debts/api'
import { repaymentErrorMessage } from '@/features/debts/errors'
import { useCreateRepayment, useUpdateRepayment } from '@/features/debts/hooks'
import type { Repayment } from '@/types/transaction'

interface RepaymentFormProps {
  contactId: string
  defaultDate: string
  /** When set, the form edits this repayment. Pass a matching `key` to reset the fields. */
  repayment?: Repayment
  onSaved: (repayment: Repayment) => void
  onCancel: () => void
}

export function RepaymentForm({
  contactId,
  defaultDate,
  repayment,
  onSaved,
  onCancel,
}: RepaymentFormProps) {
  const [amount, setAmount] = useState(repayment ? String(repayment.amount) : '')
  const [date, setDate] = useState(repayment?.date ?? defaultDate)
  const [note, setNote] = useState(repayment?.note ?? '')
  const create = useCreateRepayment()
  const update = useUpdateRepayment()
  const isPending = create.isPending || update.isPending
  const error = create.error ?? update.error

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const input: RepaymentInput = {
      contact_id: contactId,
      amount: Number(amount),
      date,
      note: note.trim() || null,
    }
    if (repayment) {
      update.mutate({ id: repayment.id, input }, { onSuccess: onSaved })
    } else {
      create.mutate(input, {
        onSuccess: (created) => {
          setAmount('')
          setNote('')
          onSaved(created)
        },
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1">
          <span className="text-sm text-slate-600">Amount (₫)</span>
          <Input
            type="number"
            inputMode="numeric"
            required
            min={1}
            step={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-600">Date</span>
          <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-600">Note</span>
          <Input placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
      </div>
      {error && <p className="text-sm text-expense">{repaymentErrorMessage(error)}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isPending}>
          {repayment ? 'Save' : 'Add repayment'}
        </Button>
        {repayment && (
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
