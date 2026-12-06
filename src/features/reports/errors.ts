/** Turn a Supabase/Postgres error into a message that makes sense to the user. */
export function reportErrorMessage(error: unknown): string {
  const { code, message } = (error ?? {}) as { code?: string; message?: string }
  switch (code) {
    case '23514': // check_violation
      return 'Name cannot be empty and the end date must not be before the start date.'
    case 'PGRST116': // no row returned
      return 'This report no longer exists.'
    default:
      return message ?? 'Something went wrong. Please try again.'
  }
}
