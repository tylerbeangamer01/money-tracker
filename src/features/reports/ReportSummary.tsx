import { Card } from '@/components/ui/Card'
import type { PayerFilter } from '@/features/contacts/payer'
import type { CategoryTotal } from '@/features/reports/api'
import { useReportSummary } from '@/features/reports/hooks'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import type { TransactionType } from '@/types/transaction'

interface ReportSummaryProps {
  startDate: string
  endDate: string
  payer: PayerFilter
  categoryNames: Map<string, string>
}

function sum(rows: CategoryTotal[]) {
  return rows.reduce((acc, r) => acc + r.total, 0)
}

export function ReportSummary({ startDate, endDate, payer, categoryNames }: ReportSummaryProps) {
  const { data, isPending, error } = useReportSummary(startDate, endDate, payer)

  if (isPending) return <p className="text-slate-500">Loading…</p>
  if (error) return <p className="text-expense">Failed to load report: {error.message}</p>

  const income = data.filter((r) => r.type === 'income')
  const expense = data.filter((r) => r.type === 'expense')
  const totalIncome = sum(income)
  const totalExpense = sum(expense)
  const balance = totalIncome - totalExpense

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Income</p>
          <p className="text-xl font-semibold text-income">{formatCurrency(totalIncome)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Expense</p>
          <p className="text-xl font-semibold text-expense">{formatCurrency(totalExpense)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Balance</p>
          <p
            className={cn(
              'text-xl font-semibold',
              balance > 0 && 'text-income',
              balance < 0 && 'text-expense',
            )}
          >
            {formatCurrency(balance)}
          </p>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <CategoryBreakdown
          type="income"
          rows={income}
          total={totalIncome}
          categoryNames={categoryNames}
        />
        <CategoryBreakdown
          type="expense"
          rows={expense}
          total={totalExpense}
          categoryNames={categoryNames}
        />
      </div>
    </div>
  )
}

interface CategoryBreakdownProps {
  type: TransactionType
  rows: CategoryTotal[]
  total: number
  categoryNames: Map<string, string>
}

function CategoryBreakdown({ type, rows, total, categoryNames }: CategoryBreakdownProps) {
  const isIncome = type === 'income'

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">{isIncome ? 'Income' : 'Expense'} by category</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">No {type} in this period.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => {
            const share = total > 0 ? (r.total / total) * 100 : 0
            return (
              <li key={r.categoryId} className="space-y-1">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate">
                    {categoryNames.get(r.categoryId) ?? 'Unknown category'}
                    <span className="ml-2 text-xs text-slate-400">
                      {r.count} {r.count === 1 ? 'transaction' : 'transactions'}
                    </span>
                  </span>
                  <span className="font-medium tabular-nums">{formatCurrency(r.total)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100">
                  <div
                    className={cn('h-full rounded-full', isIncome ? 'bg-income' : 'bg-expense')}
                    style={{ width: `${share}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
