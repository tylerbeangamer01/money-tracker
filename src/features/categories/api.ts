import { supabase } from '@/lib/supabase'
import type { Category, TransactionType } from '@/types/transaction'

export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('name')
  if (error) throw error
  return data
}

export async function createCategory(input: { name: string; type: TransactionType }) {
  const { data, error } = await supabase.from('categories').insert(input).select().single()
  if (error) throw error
  return data
}

/** Only the name is editable: changing `type` would break transactions that use the category. */
export async function renameCategory({ id, name }: { id: string; name: string }) {
  const { data, error } = await supabase
    .from('categories')
    .update({ name })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCategory(id: string) {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw error
}
