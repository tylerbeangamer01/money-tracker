import type { Enums, Tables, TablesInsert, TablesUpdate } from '@/types/database'

// Domain types derived from the generated Supabase schema (src/types/database.ts).
// Regenerate with `pnpm db:types` after every migration.

export type TransactionType = Enums<'transaction_type'>

export type Category = Tables<'categories'>
export type CategoryInsert = TablesInsert<'categories'>
export type CategoryUpdate = TablesUpdate<'categories'>

export type Transaction = Tables<'transactions'>
export type TransactionInsert = TablesInsert<'transactions'>
export type TransactionUpdate = TablesUpdate<'transactions'>

export type Report = Tables<'reports'>
export type ReportInsert = TablesInsert<'reports'>

export type Contact = Tables<'contacts'>

export type Repayment = Tables<'repayments'>
export type RepaymentInsert = TablesInsert<'repayments'>
