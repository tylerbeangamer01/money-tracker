import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import type { PayerFilter } from '@/features/contacts/payer'
import { TransactionItem } from '@/features/transactions/TransactionItem'
import { useTransactionsInRange } from '@/features/transactions/hooks'
import { cn } from '@/lib/cn'

const PAGE_SIZE = 20

interface ReportTransactionsProps {
  startDate: string
  endDate: string
  payer: PayerFilter
  categoryNames: Map<string, string>
  contactNames: Map<string, string>
}

/** Read-only, paginated list of the transactions in a report's date range. */
export function ReportTransactions({
  startDate,
  endDate,
  payer,
  categoryNames,
  contactNames,
}: ReportTransactionsProps) {
  const [page, setPage] = useState(0)
  const { data, isPending, isPlaceholderData, error } = useTransactionsInRange(
    startDate,
    endDate,
    payer,
    page,
    PAGE_SIZE,
  )

  const total = data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  // Transactions may have been deleted since this page was opened: fall back to the last page.
  if (data && !isPlaceholderData && page >= pageCount) setPage(pageCount - 1)

  const first = page * PAGE_SIZE + 1
  const last = Math.min(total, (page + 1) * PAGE_SIZE)

  return (
    <Card className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">Transactions</h2>
        {total > 0 && (
          <span className="text-sm text-slate-500">
            {first}–{last} of {total}
          </span>
        )}
      </div>

      {error ? (
        <p className="text-expense">Failed to load transactions: {error.message}</p>
      ) : isPending ? (
        <p className="text-slate-500">Loading…</p>
      ) : total === 0 ? (
        <p className="text-sm text-slate-500">No transactions in this period.</p>
      ) : (
        <ul className={cn('divide-y divide-slate-100', isPlaceholderData && 'opacity-50')}>
          {data.rows.map((t) => (
            <TransactionItem
              key={t.id}
              transaction={t}
              categoryName={categoryNames.get(t.category_id) ?? 'Unknown category'}
              paidByName={t.paid_by ? (contactNames.get(t.paid_by) ?? 'Unknown') : undefined}
              showYear
            />
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0 || isPlaceholderData}
          >
            ← Previous
          </Button>
          <span className="text-sm text-slate-500">
            Page {page + 1} / {pageCount}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= pageCount - 1 || isPlaceholderData}
          >
            Next →
          </Button>
        </div>
      )}
    </Card>
  )
}
