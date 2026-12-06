import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { useCategories } from '@/features/categories/hooks'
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
  const report = useReport(id)
  const categories = useCategories()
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
        categoryNames={categoryNames}
      />

      {/* Keyed by range so editing the report's dates starts again from page 1. */}
      <ReportTransactions
        key={`${data.start_date}_${data.end_date}`}
        startDate={data.start_date}
        endDate={data.end_date}
        categoryNames={categoryNames}
      />
    </div>
  )
}
