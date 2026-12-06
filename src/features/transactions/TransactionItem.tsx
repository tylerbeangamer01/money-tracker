import { Button } from '@/components/ui/Button'
import { transactionErrorMessage } from '@/features/transactions/errors'
import { useDeleteTransaction } from '@/features/transactions/hooks'
import { cn } from '@/lib/cn'
import { formatDate, formatFullDate } from '@/lib/date'
import { formatCurrency } from '@/lib/format'
import type { Transaction } from '@/types/transaction'

interface TransactionItemProps {
  transaction: Transaction
  categoryName: string
  /** Name of the person who paid, when it was not the user. */
  paidByName?: string
  isEditing?: boolean
  /** Omit to render a read-only row without Edit/Delete. */
  onEdit?: () => void
  /** Show the year in the date, for lists that can span several years. */
  showYear?: boolean
}

export function TransactionItem({
  transaction,
  categoryName,
  paidByName,
  isEditing = false,
  onEdit,
  showYear = false,
}: TransactionItemProps) {
  const remove = useDeleteTransaction()
  const isIncome = transaction.type === 'income'
  const amount = `${isIncome ? '+' : '-'}${formatCurrency(transaction.amount)}`

  function handleDelete() {
    if (!window.confirm(`Delete "${categoryName}" ${amount}?`)) return
    remove.mutate(transaction.id)
  }

  return (
    <li className={cn('py-2', isEditing && 'bg-slate-50')}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className={cn('shrink-0 text-sm text-slate-500', showYear ? 'w-24' : 'w-14')}>
          {showYear ? formatFullDate(transaction.date) : formatDate(transaction.date)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate">
            {categoryName}
            {paidByName && (
              <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-700">
                Paid by {paidByName}
              </span>
            )}
          </p>
          {transaction.note && (
            <p className="truncate text-sm text-slate-500">{transaction.note}</p>
          )}
        </div>
        <span className={cn('font-medium tabular-nums', isIncome ? 'text-income' : 'text-expense')}>
          {amount}
        </span>
        {onEdit && (
          <div className="flex gap-1">
            {/* Both are locked while this row is open in the form. */}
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
        )}
      </div>
      {remove.error && (
        <p className="mt-1 text-xs text-expense">{transactionErrorMessage(remove.error)}</p>
      )}
    </li>
  )
}
