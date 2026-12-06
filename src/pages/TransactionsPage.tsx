import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useCategories } from '@/features/categories/hooks'
import { useContacts } from '@/features/contacts/hooks'
import { TransactionForm } from '@/features/transactions/TransactionForm'
import { TransactionItem } from '@/features/transactions/TransactionItem'
import { useTransactions } from '@/features/transactions/hooks'
import { formatMonth, monthOf, shiftMonth, today } from '@/lib/date'
import type { Transaction } from '@/types/transaction'

export function TransactionsPage() {
  const [month, setMonth] = useState(() => monthOf(today()))
  const [editing, setEditing] = useState<Transaction | null>(null)
  const categories = useCategories()
  const contacts = useContacts()
  const transactions = useTransactions(month)

  const isPending = categories.isPending || contacts.isPending || transactions.isPending
  const error = categories.error ?? contacts.error ?? transactions.error
  const list = transactions.data ?? []

  function changeMonth(delta: number) {
    setMonth(shiftMonth(month, delta))
    setEditing(null)
  }

  function handleSaved(saved: Transaction) {
    setEditing(null)
    // Follow the transaction if it was dated in another month.
    setMonth(monthOf(saved.date))
  }

  function handleEdit(transaction: Transaction) {
    setEditing(transaction)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const categoryNames = new Map(categories.data?.map((c) => [c.id, c.name]))
  const contactNames = new Map(contacts.data?.map((c) => [c.id, c.name]))

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Transactions</h1>

      {categories.data && contacts.data && (
        <TransactionForm
          key={editing?.id ?? 'new'}
          categories={categories.data}
          contacts={contacts.data}
          transaction={editing ?? undefined}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={() => changeMonth(-1)}>
            ← Previous
          </Button>
          <h2 className="font-semibold">{formatMonth(month)}</h2>
          <Button variant="secondary" size="sm" onClick={() => changeMonth(1)}>
            Next →
          </Button>
        </div>

        {error ? (
          <p className="text-expense">Failed to load transactions: {error.message}</p>
        ) : isPending ? (
          <p className="text-slate-500">Loading…</p>
        ) : list.length === 0 ? (
          <p className="text-sm text-slate-500">No transactions this month.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {list.map((t) => (
              <TransactionItem
                key={t.id}
                transaction={t}
                categoryName={categoryNames.get(t.category_id) ?? 'Unknown category'}
                paidByName={t.paid_by ? (contactNames.get(t.paid_by) ?? 'Unknown') : undefined}
                isEditing={editing?.id === t.id}
                onEdit={() => handleEdit(t)}
              />
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
