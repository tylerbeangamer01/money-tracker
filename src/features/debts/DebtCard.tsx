import { Card } from '@/components/ui/Card'
import type { DebtSummary } from '@/features/debts/api'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'

interface DebtCardProps {
  contactName: string
  summary: DebtSummary
}

/** A positive balance is owed to the contact; a negative one was overpaid and carries over. */
function Balance({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p
        className={cn(
          'text-lg font-semibold tabular-nums',
          value > 0 && 'text-expense',
          value < 0 && 'text-income',
        )}
      >
        {formatCurrency(Math.abs(value))}
      </p>
      <p className="text-xs text-slate-400">
        {value > 0 ? 'owed' : value < 0 ? 'overpaid (credit)' : 'settled'}
      </p>
    </div>
  )
}

export function DebtCard({ contactName, summary }: DebtCardProps) {
  const { opening, charged, chargedCount, repaid, repaidCount, closing } = summary

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">Debt with {contactName}</h2>
      <div className="grid gap-4 sm:grid-cols-4">
        <Balance label="Carried over" value={opening} />
        <div>
          <p className="text-sm text-slate-500">+ Paid for you</p>
          <p className="text-lg font-semibold tabular-nums">{formatCurrency(charged)}</p>
          <p className="text-xs text-slate-400">
            {chargedCount} {chargedCount === 1 ? 'transaction' : 'transactions'}
          </p>
        </div>
        <div>
          <p className="text-sm text-slate-500">− You paid back</p>
          <p className="text-lg font-semibold tabular-nums">{formatCurrency(repaid)}</p>
          <p className="text-xs text-slate-400">
            {repaidCount} {repaidCount === 1 ? 'repayment' : 'repayments'}
          </p>
        </div>
        <Balance label="End of period" value={closing} />
      </div>
    </Card>
  )
}
