import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  listTransactionsInRange,
  updateTransaction,
} from '@/features/transactions/api'
import { serializePayer, type PayerFilter } from '@/features/contacts/payer'

export const transactionsQueryKey = ['transactions'] as const

export function useTransactions(month: string) {
  return useQuery({
    queryKey: [...transactionsQueryKey, month],
    queryFn: () => listTransactions(month),
  })
}

export function useTransactionsInRange(
  startDate: string,
  endDate: string,
  payer: PayerFilter,
  page: number,
  pageSize: number,
) {
  return useQuery({
    queryKey: [
      ...transactionsQueryKey,
      'range',
      startDate,
      endDate,
      serializePayer(payer),
      page,
      pageSize,
    ],
    queryFn: () => listTransactionsInRange(startDate, endDate, payer, page, pageSize),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}

// Invalidates every month: an edit can move a transaction from one month to another.
function useInvalidateTransactions() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: transactionsQueryKey })
}

export function useCreateTransaction() {
  const onSuccess = useInvalidateTransactions()
  return useMutation({ mutationFn: createTransaction, onSuccess })
}

export function useUpdateTransaction() {
  const onSuccess = useInvalidateTransactions()
  return useMutation({ mutationFn: updateTransaction, onSuccess })
}

export function useDeleteTransaction() {
  const onSuccess = useInvalidateTransactions()
  return useMutation({ mutationFn: deleteTransaction, onSuccess })
}
