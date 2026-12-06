import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createRepayment,
  deleteRepayment,
  getDebtSummary,
  listRepayments,
  updateRepayment,
} from '@/features/debts/api'
import { transactionsQueryKey } from '@/features/transactions/hooks'

export const repaymentsQueryKey = ['repayments'] as const
/**
 * Keyed under `transactions` so adding, editing or deleting a transaction
 * refreshes every open debt summary (see useInvalidateTransactions).
 */
export const debtSummaryQueryKey = [...transactionsQueryKey, 'debt'] as const

export function useDebtSummary(startDate: string, endDate: string) {
  return useQuery({
    queryKey: [...debtSummaryQueryKey, startDate, endDate],
    queryFn: () => getDebtSummary(startDate, endDate),
  })
}

export function useRepayments(contactId: string, startDate: string, endDate: string) {
  return useQuery({
    queryKey: [...repaymentsQueryKey, contactId, startDate, endDate],
    queryFn: () => listRepayments(contactId, startDate, endDate),
  })
}

function useInvalidateRepayments() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: repaymentsQueryKey }),
      queryClient.invalidateQueries({ queryKey: debtSummaryQueryKey }),
    ])
}

export function useCreateRepayment() {
  const onSuccess = useInvalidateRepayments()
  return useMutation({ mutationFn: createRepayment, onSuccess })
}

export function useUpdateRepayment() {
  const onSuccess = useInvalidateRepayments()
  return useMutation({ mutationFn: updateRepayment, onSuccess })
}

export function useDeleteRepayment() {
  const onSuccess = useInvalidateRepayments()
  return useMutation({ mutationFn: deleteRepayment, onSuccess })
}
