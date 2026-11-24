import { Card } from '@/components/ui/Card'
import { formatCurrency } from '@/lib/format'

export function DashboardPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Income</p>
          <p className="text-xl font-semibold text-income">{formatCurrency(0)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Expense</p>
          <p className="text-xl font-semibold text-expense">{formatCurrency(0)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Balance</p>
          <p className="text-xl font-semibold">{formatCurrency(0)}</p>
        </Card>
      </div>
    </div>
  )
}
