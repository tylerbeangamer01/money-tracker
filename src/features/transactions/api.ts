import { shiftMonth } from '@/lib/date'
import { supabase } from '@/lib/supabase'
import type { Transaction, TransactionInsert } from '@/types/transaction'

export type TransactionInput = Required<
  Pick<TransactionInsert, 'type' | 'amount' | 'category_id' | 'date' | 'note'>
>

/** Transactions of one month ("YYYY-MM"), newest first. */
export async function listTransactions(month: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .gte('date', `${month}-01`)
    .lt('date', `${shiftMonth(month, 1)}-01`)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createTransaction(input: TransactionInput) {
  const { data, error } = await supabase.from('transactions').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateTransaction({ id, input }: { id: string; input: TransactionInput }) {
  const { data, error } = await supabase
    .from('transactions')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteTransaction(id: string) {
  const { error } = await supabase.from('transactions').delete().eq('id', id)
  if (error) throw error
}
