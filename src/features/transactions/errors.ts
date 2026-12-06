/** Turn a Supabase/Postgres error into a message that makes sense to the user. */
export function transactionErrorMessage(error: unknown): string {
  const { code, message } = (error ?? {}) as { code?: string; message?: string }
  switch (code) {
    case '23503': // foreign_key_violation
      return 'This category or person no longer exists. Please pick another one.'
    case '23514': // check_violation
      return 'Amount must be greater than 0.'
    case '22003': // numeric_value_out_of_range
      return 'Amount is too large.'
    case 'PGRST116': // no row returned
      return 'This transaction no longer exists.'
    default:
      return message ?? 'Something went wrong. Please try again.'
  }
}
