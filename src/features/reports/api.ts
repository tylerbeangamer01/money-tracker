import { payerPaidBy, type PayerFilter } from '@/features/contacts/payer'
import { supabase } from '@/lib/supabase'
import type { Report, ReportInsert, TransactionType } from '@/types/transaction'

export type ReportInput = Required<Pick<ReportInsert, 'name' | 'start_date' | 'end_date'>>

export interface CategoryTotal {
  categoryId: string
  type: TransactionType
  total: number
  count: number
}

export async function listReports(): Promise<Report[]> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getReport(id: string): Promise<Report> {
  const { data, error } = await supabase.from('reports').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function createReport(input: ReportInput) {
  const { data, error } = await supabase.from('reports').insert(input).select().single()
  if (error) throw error
  return data
}

export async function updateReport({ id, input }: { id: string; input: ReportInput }) {
  const { data, error } = await supabase
    .from('reports')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteReport(id: string) {
  const { error } = await supabase.from('reports').delete().eq('id', id)
  if (error) throw error
}

/** Income/expense totals per category between two dates, both inclusive. */
export async function getReportSummary(startDate: string, endDate: string, payer: PayerFilter) {
  const paidBy = payerPaidBy(payer)
  const { data, error } = await supabase.rpc('report_summary', {
    p_start_date: startDate,
    p_end_date: endDate,
    p_filter_payer: paidBy !== undefined,
    // Omitted (SQL default null) when filtering on "paid by me".
    ...(paidBy ? { p_paid_by: paidBy } : {}),
  })
  if (error) throw error
  return data.map((row): CategoryTotal => ({
    categoryId: row.category_id,
    type: row.type,
    // `numeric` may arrive as a string depending on the PostgREST version.
    total: Number(row.total),
    count: Number(row.tx_count),
  }))
}
