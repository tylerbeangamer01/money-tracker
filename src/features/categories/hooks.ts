import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createCategory,
  deleteCategory,
  listCategories,
  renameCategory,
} from '@/features/categories/api'

export const categoriesQueryKey = ['categories'] as const

export function useCategories() {
  return useQuery({ queryKey: categoriesQueryKey, queryFn: listCategories })
}

function useInvalidateCategories() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: categoriesQueryKey })
}

export function useCreateCategory() {
  const onSuccess = useInvalidateCategories()
  return useMutation({ mutationFn: createCategory, onSuccess })
}

export function useRenameCategory() {
  const onSuccess = useInvalidateCategories()
  return useMutation({ mutationFn: renameCategory, onSuccess })
}

export function useDeleteCategory() {
  const onSuccess = useInvalidateCategories()
  return useMutation({ mutationFn: deleteCategory, onSuccess })
}
