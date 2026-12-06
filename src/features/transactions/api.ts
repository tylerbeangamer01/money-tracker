import { payerPaidBy, type PayerFilter } from '@/features/contacts/payer'
import { shiftMonth } from '@/lib/date'
import { supabase } from '@/lib/supabase'
import type { Transaction, TransactionInsert } from '@/types/transaction'

export type TransactionInput = Required<
  Pick<TransactionInsert, 'type' | 'amount' | 'category_id' | 'date' | 'note' | 'paid_by'>
>
// `share_percent` is left out on purpose: it keeps its default (100%) until the UI exposes it.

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

/**
 * One page of transactions between two dates (both inclusive), newest first.
 * Pages are 0-based; `pageSize` must stay within the API's `max_rows` (1000).
 */
export async function listTransactionsInRange(
  startDate: string,
  endDate: string,
  payer: PayerFilter,
  page: number,
  pageSize: number,
): Promise<{ rows: Transaction[]; total: number }> {
  const from = page * pageSize
  let query = supabase
    .from('transactions')
    .select('*', { count: 'exact' })
    .gte('date', startDate)
    .lte('date', endDate)
  const paidBy = payerPaidBy(payer)
  if (paidBy === null) query = query.is('paid_by', null)
  else if (paidBy !== undefined) query = query.eq('paid_by', paidBy)
  const { data, count, error } = await query
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    // Tie-breaker so rows never shift between pages.
    .order('id', { ascending: false })
    .range(from, from + pageSize - 1)
  if (error) throw error
  return { rows: data, total: count ?? 0 }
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
