import type { PayerFilter } from '@/features/contacts/payer'
import { DebtCard } from '@/features/debts/DebtCard'
import { RepaymentList } from '@/features/debts/RepaymentList'
import { useDebtSummary } from '@/features/debts/hooks'
import type { Contact } from '@/types/transaction'

interface ReportDebtsProps {
  startDate: string
  endDate: string
  payer: PayerFilter
  contacts: Contact[]
}

/**
 * What the user owes over a report's range. All payers: a card per contact.
 * One contact: their card plus the repayments. "Me": nothing, nobody is owed.
 */
export function ReportDebts({ startDate, endDate, payer, contacts }: ReportDebtsProps) {
  const { data, isPending, error } = useDebtSummary(startDate, endDate)

  if (payer.kind === 'me' || contacts.length === 0) return null
  if (isPending) return <p className="text-slate-500">Loading…</p>
  if (error) return <p className="text-expense">Failed to load debts: {error.message}</p>

  const shown =
    payer.kind === 'contact' ? contacts.filter((c) => c.id === payer.contactId) : contacts
  const summaries = new Map(data.map((s) => [s.contactId, s]))

  return (
    <div className="space-y-4">
      {shown.map((contact) => {
        const summary = summaries.get(contact.id)
        return summary ? (
          <DebtCard key={contact.id} contactName={contact.name} summary={summary} />
        ) : null
      })}
      {payer.kind === 'contact' && shown[0] && (
        <RepaymentList contact={shown[0]} startDate={startDate} endDate={endDate} />
      )}
    </div>
  )
}
