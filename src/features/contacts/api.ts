import { supabase } from '@/lib/supabase'
import type { Contact } from '@/types/transaction'

export async function listContacts(): Promise<Contact[]> {
  const { data, error } = await supabase.from('contacts').select('*').order('name')
  if (error) throw error
  return data
}

export async function createContact(name: string) {
  const { data, error } = await supabase.from('contacts').insert({ name }).select().single()
  if (error) throw error
  return data
}

export async function renameContact({ id, name }: { id: string; name: string }) {
  const { data, error } = await supabase
    .from('contacts')
    .update({ name })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteContact(id: string) {
  const { error } = await supabase.from('contacts').delete().eq('id', id)
  if (error) throw error
}
