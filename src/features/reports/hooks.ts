import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createReport,
  deleteReport,
  getReport,
  getReportSummary,
  listReports,
  updateReport,
} from '@/features/reports/api'
import { serializePayer, type PayerFilter } from '@/features/contacts/payer'
import { transactionsQueryKey } from '@/features/transactions/hooks'

export const reportsQueryKey = ['reports'] as const

export function useReports() {
  return useQuery({ queryKey: reportsQueryKey, queryFn: listReports })
}

export function useReport(id: string) {
  return useQuery({ queryKey: [...reportsQueryKey, id], queryFn: () => getReport(id) })
}

/**
 * Keyed under `transactions` so adding, editing or deleting a transaction
 * refreshes every open summary (see useInvalidateTransactions).
 */
export function useReportSummary(startDate: string, endDate: string, payer: PayerFilter) {
  return useQuery({
    queryKey: [...transactionsQueryKey, 'summary', startDate, endDate, serializePayer(payer)],
    queryFn: () => getReportSummary(startDate, endDate, payer),
  })
}

function useInvalidateReports() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: reportsQueryKey })
}

export function useCreateReport() {
  const onSuccess = useInvalidateReports()
  return useMutation({ mutationFn: createReport, onSuccess })
}

export function useUpdateReport() {
  const onSuccess = useInvalidateReports()
  return useMutation({ mutationFn: updateReport, onSuccess })
}

export function useDeleteReport() {
  const onSuccess = useInvalidateReports()
  return useMutation({ mutationFn: deleteReport, onSuccess })
}
