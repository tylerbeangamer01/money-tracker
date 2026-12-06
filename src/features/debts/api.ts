import { supabase } from '@/lib/supabase'
import type { Repayment, RepaymentInsert } from '@/types/transaction'

export type RepaymentInput = Required<
  Pick<RepaymentInsert, 'contact_id' | 'amount' | 'date' | 'note'>
>

export interface DebtSummary {
  contactId: string
  /** Owed before the range starts. Negative = overpaid, carried over. */
  opening: number
  /** The user's share of what the contact paid in the range. */
  charged: number
  chargedCount: number
  repaid: number
  repaidCount: number
  /** opening + charged - repaid. Negative = overpaid. */
  closing: number
}

/** Per contact, what the user owes between two dates (both inclusive). */
export async function getDebtSummary(startDate: string, endDate: string) {
  const { data, error } = await supabase.rpc('debt_summary', {
    p_start_date: startDate,
    p_end_date: endDate,
  })
  if (error) throw error
  // `numeric` may arrive as a string depending on the PostgREST version.
  return data.map((row): DebtSummary => ({
    contactId: row.contact_id,
    opening: Number(row.opening),
    charged: Number(row.charged),
    chargedCount: Number(row.charged_count),
    repaid: Number(row.repaid),
    repaidCount: Number(row.repaid_count),
    closing: Number(row.closing),
  }))
}

/** Repayments to one contact between two dates (both inclusive), newest first. */
export async function listRepayments(
  contactId: string,
  startDate: string,
  endDate: string,
): Promise<Repayment[]> {
  const { data, error } = await supabase
    .from('repayments')
    .select('*')
    .eq('contact_id', contactId)
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createRepayment(input: RepaymentInput) {
  const { data, error } = await supabase.from('repayments').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateRepayment({ id, input }: { id: string; input: RepaymentInput }) {
  const { data, error } = await supabase
    .from('repayments')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteRepayment(id: string) {
  const { error } = await supabase.from('repayments').delete().eq('id', id)
  if (error) throw error
}
