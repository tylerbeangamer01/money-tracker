import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createContact, deleteContact, listContacts, renameContact } from '@/features/contacts/api'
import { debtSummaryQueryKey } from '@/features/debts/hooks'

export const contactsQueryKey = ['contacts'] as const

export function useContacts() {
  return useQuery({ queryKey: contactsQueryKey, queryFn: listContacts })
}

function useInvalidateContacts() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: contactsQueryKey }),
      // Debt summaries list every contact, sorted by name.
      queryClient.invalidateQueries({ queryKey: debtSummaryQueryKey }),
    ])
}

export function useCreateContact() {
  const onSuccess = useInvalidateContacts()
  return useMutation({ mutationFn: createContact, onSuccess })
}

export function useRenameContact() {
  const onSuccess = useInvalidateContacts()
  return useMutation({ mutationFn: renameContact, onSuccess })
}

export function useDeleteContact() {
  const onSuccess = useInvalidateContacts()
  return useMutation({ mutationFn: deleteContact, onSuccess })
}
