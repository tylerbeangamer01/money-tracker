import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '@/features/transactions/api'

export const transactionsQueryKey = ['transactions'] as const

export function useTransactions(month: string) {
  return useQuery({
    queryKey: [...transactionsQueryKey, month],
    queryFn: () => listTransactions(month),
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
