import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { useCategories } from '@/features/categories/hooks'
import { useContacts } from '@/features/contacts/hooks'
import { parsePayer, serializePayer } from '@/features/contacts/payer'
import { ReportDebts } from '@/features/debts/ReportDebts'
import { ReportForm } from '@/features/reports/ReportForm'
import { ReportSummary } from '@/features/reports/ReportSummary'
import { ReportTransactions } from '@/features/reports/ReportTransactions'
import { reportErrorMessage } from '@/features/reports/errors'
import { useDeleteReport, useReport } from '@/features/reports/hooks'
import { formatFullDate } from '@/lib/date'

export function ReportDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  // Kept in the URL so a filtered report can be bookmarked or reloaded.
  const [searchParams, setSearchParams] = useSearchParams()
  const payer = parsePayer(searchParams.get('payer'))
  const report = useReport(id)
  const categories = useCategories()
  const contacts = useContacts()
  const remove = useDeleteReport()

  const backLink = (
    <Link to="/reports" className="text-sm text-slate-500 hover:text-slate-900">
      ← All reports
    </Link>
  )

  if (report.isPending) return <p className="text-slate-500">Loading…</p>
  if (report.error) {
    return (
      <div className="space-y-2">
        {backLink}
        <p className="text-expense">{reportErrorMessage(report.error)}</p>
      </div>
    )
  }

  const { data } = report
  const categoryNames = new Map(categories.data?.map((c) => [c.id, c.name]))
  const contactNames = new Map(contacts.data?.map((c) => [c.id, c.name]))

  function handlePayerChange(value: string) {
    setSearchParams(value ? { payer: value } : {}, { replace: true })
  }

  function handleDelete() {
    if (!window.confirm(`Delete report "${data.name}"? Your transactions are not affected.`)) return
    remove.mutate(data.id, { onSuccess: () => navigate('/reports') })
  }

  return (
    <div className="space-y-4">
      {backLink}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{data.name}</h1>
          <p className="text-sm text-slate-500">
            {formatFullDate(data.start_date)} – {formatFullDate(data.end_date)}
          </p>
        </div>
        <div className="flex gap-1">
          <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete} disabled={remove.isPending}>
            Delete
          </Button>
        </div>
      </div>
      {remove.error && <p className="text-sm text-expense">{reportErrorMessage(remove.error)}</p>}

      {contacts.data && contacts.data.length > 0 && (
        <label className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">Paid by</span>
          <Select
            className="w-auto"
            value={serializePayer(payer)}
            onChange={(e) => handlePayerChange(e.target.value)}
          >
            <option value="">Everyone</option>
            <option value="me">Me</option>
            {contacts.data.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </label>
      )}

      {isEditing && (
        <ReportForm
          report={data}
          onSaved={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      )}

      <ReportSummary
        startDate={data.start_date}
        endDate={data.end_date}
        payer={payer}
        categoryNames={categoryNames}
      />

      {contacts.data && (
        <ReportDebts
          startDate={data.start_date}
          endDate={data.end_date}
          payer={payer}
          contacts={contacts.data}
        />
      )}

      {/* Keyed by range and payer so changing either starts again from page 1. */}
      <ReportTransactions
        key={`${data.start_date}_${data.end_date}_${serializePayer(payer)}`}
        startDate={data.start_date}
        endDate={data.end_date}
        payer={payer}
        categoryNames={categoryNames}
        contactNames={contactNames}
      />
    </div>
  )
}
