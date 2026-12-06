import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import type { ReportInput } from '@/features/reports/api'
import { reportErrorMessage } from '@/features/reports/errors'
import { useCreateReport, useUpdateReport } from '@/features/reports/hooks'
import { monthOf, today } from '@/lib/date'
import type { Report } from '@/types/transaction'

interface ReportFormProps {
  /** When set, the form edits this report. */
  report?: Report
  onSaved: (report: Report) => void
  onCancel?: () => void
}

export function ReportForm({ report, onSaved, onCancel }: ReportFormProps) {
  const [name, setName] = useState(report?.name ?? '')
  // New reports default to the current month so far.
  const [startDate, setStartDate] = useState(report?.start_date ?? `${monthOf(today())}-01`)
  const [endDate, setEndDate] = useState(report?.end_date ?? today())
  const create = useCreateReport()
  const update = useUpdateReport()
  const isPending = create.isPending || update.isPending
  const error = create.error ?? update.error

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const input: ReportInput = { name: name.trim(), start_date: startDate, end_date: endDate }
    if (report) {
      update.mutate({ id: report.id, input }, { onSuccess: onSaved })
    } else {
      create.mutate(input, {
        onSuccess: (created) => {
          setName('')
          onSaved(created)
        },
      })
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-3">
        <h2 className="font-semibold">{report ? 'Edit report' : 'New report'}</h2>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-sm text-slate-600">Name</span>
            <Input
              required
              placeholder="e.g. Salary cycle Oct–Nov"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm text-slate-600">From</span>
            <Input
              type="date"
              required
              max={endDate}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm text-slate-600">To (inclusive)</span>
            <Input
              type="date"
              required
              min={startDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>
        </div>

        {error && <p className="text-sm text-expense">{reportErrorMessage(error)}</p>}

        <div className="flex gap-2">
          <Button type="submit" disabled={isPending}>
            {report ? 'Save' : 'Create report'}
          </Button>
          {onCancel && (
            <Button variant="ghost" onClick={onCancel} disabled={isPending}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  )
}
