import { Link, useNavigate } from 'react-router'
import { Card } from '@/components/ui/Card'
import { ReportForm } from '@/features/reports/ReportForm'
import { useReports } from '@/features/reports/hooks'
import { formatFullDate } from '@/lib/date'

export function ReportsPage() {
  const navigate = useNavigate()
  const { data: reports = [], isPending, error } = useReports()

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Reports</h1>

      <ReportForm onSaved={(report) => navigate(`/reports/${report.id}`)} />

      <Card className="space-y-3">
        <h2 className="font-semibold">Saved reports</h2>
        {isPending ? (
          <p className="text-slate-500">Loading…</p>
        ) : error ? (
          <p className="text-expense">Failed to load reports: {error.message}</p>
        ) : reports.length === 0 ? (
          <p className="text-sm text-slate-500">No reports yet. Create one above.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {reports.map((r) => (
              <li key={r.id}>
                <Link
                  to={`/reports/${r.id}`}
                  className="-mx-2 flex flex-wrap items-center justify-between gap-x-3 rounded-lg px-2 py-2 hover:bg-slate-50"
                >
                  <span className="font-medium">{r.name}</span>
                  <span className="text-sm text-slate-500">
                    {formatFullDate(r.start_date)} – {formatFullDate(r.end_date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
