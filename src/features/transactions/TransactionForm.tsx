import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import type { TransactionInput } from '@/features/transactions/api'
import { transactionErrorMessage } from '@/features/transactions/errors'
import { useCreateTransaction, useUpdateTransaction } from '@/features/transactions/hooks'
import { cn } from '@/lib/cn'
import { today } from '@/lib/date'
import type { Category, Contact, Transaction, TransactionType } from '@/types/transaction'

const types: { value: TransactionType; label: string; activeClass: string }[] = [
  { value: 'expense', label: 'Expense', activeClass: 'text-expense' },
  { value: 'income', label: 'Income', activeClass: 'text-income' },
]

interface TransactionFormProps {
  categories: Category[]
  /** People who can pay for an expense on the user's behalf. */
  contacts: Contact[]
  /** When set, the form edits this transaction. Pass a matching `key` to reset the fields. */
  transaction?: Transaction
  onSaved: (transaction: Transaction) => void
  onCancel: () => void
}

export function TransactionForm({
  categories,
  contacts,
  transaction,
  onSaved,
  onCancel,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense')
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : '')
  const [categoryId, setCategoryId] = useState(transaction?.category_id ?? '')
  const [date, setDate] = useState(transaction?.date ?? today())
  const [note, setNote] = useState(transaction?.note ?? '')
  // '' = paid by the user.
  const [paidBy, setPaidBy] = useState(transaction?.paid_by ?? '')
  const create = useCreateTransaction()
  const update = useUpdateTransaction()
  const isPending = create.isPending || update.isPending
  const error = create.error ?? update.error

  const options = categories.filter((c) => c.type === type)

  function handleTypeChange(next: TransactionType) {
    if (next === type) return
    setType(next)
    // Categories belong to one type, so the current choice is no longer valid.
    setCategoryId('')
    // Only expenses can be paid by someone else.
    setPaidBy('')
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const input: TransactionInput = {
      type,
      amount: Number(amount),
      category_id: categoryId,
      date,
      note: note.trim() || null,
      paid_by: type === 'expense' && paidBy ? paidBy : null,
    }
    if (transaction) {
      update.mutate({ id: transaction.id, input }, { onSuccess: onSaved })
    } else {
      create.mutate(input, {
        onSuccess: (created) => {
          // Keep type, category and date to make entering several in a row quicker.
          setAmount('')
          setNote('')
          onSaved(created)
        },
      })
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{transaction ? 'Edit transaction' : 'New transaction'}</h2>
          <div className="flex rounded-lg bg-slate-100 p-1">
            {types.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-pressed={type === t.value}
                onClick={() => handleTypeChange(t.value)}
                className={cn(
                  'rounded-md px-3 py-1 text-sm text-slate-500',
                  type === t.value && ['bg-white font-medium shadow-sm', t.activeClass],
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={cn(
            'grid gap-3 sm:grid-cols-2',
            type === 'expense' ? 'lg:grid-cols-5' : 'lg:grid-cols-4',
          )}
        >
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
            <span className="text-sm text-slate-600">Category</span>
            <Select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={options.length === 0}
            >
              <option value="">Select a category</option>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="block space-y-1">
            <span className="text-sm text-slate-600">Date</span>
            <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          {type === 'expense' && (
            <label className="block space-y-1">
              <span className="text-sm text-slate-600">Paid by</span>
              <Select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                <option value="">Me</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </label>
          )}
          <label className="block space-y-1">
            <span className="text-sm text-slate-600">Note</span>
            <Input placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>

        {options.length === 0 && (
          <p className="text-sm text-slate-500">
            You have no {type} categories yet.{' '}
            <Link to="/categories" className="underline">
              Create one first
            </Link>
            .
          </p>
        )}
        {error && <p className="text-sm text-expense">{transactionErrorMessage(error)}</p>}

        <div className="flex gap-2">
          <Button type="submit" disabled={isPending || options.length === 0}>
            {transaction ? 'Save' : 'Add'}
          </Button>
          {transaction && (
            <Button variant="ghost" onClick={onCancel} disabled={isPending}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  )
}
