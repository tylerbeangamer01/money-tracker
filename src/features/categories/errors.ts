/** Turn a Supabase/Postgres error into a message that makes sense to the user. */
export function categoryErrorMessage(error: unknown): string {
  const { code, message } = (error ?? {}) as { code?: string; message?: string }
  switch (code) {
    case '23505': // unique_violation
      return 'A category with this name already exists.'
    case '23503': // foreign_key_violation
      return 'This category is used by transactions and cannot be deleted.'
    case '23514': // check_violation
      return 'Category name cannot be empty.'
    default:
      return message ?? 'Something went wrong. Please try again.'
  }
}
