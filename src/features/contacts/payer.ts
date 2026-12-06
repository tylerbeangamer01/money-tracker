/**
 * Who paid for a transaction, used to filter lists and reports.
 * In URLs: no value = all, `me` = paid by the user, anything else = a contact id.
 */
export type PayerFilter = { kind: 'all' } | { kind: 'me' } | { kind: 'contact'; contactId: string }

export const ALL_PAYERS: PayerFilter = { kind: 'all' }

export function parsePayer(value: string | null): PayerFilter {
  if (!value) return ALL_PAYERS
  if (value === 'me') return { kind: 'me' }
  return { kind: 'contact', contactId: value }
}

export function serializePayer(payer: PayerFilter): string {
  switch (payer.kind) {
    case 'all':
      return ''
    case 'me':
      return 'me'
    case 'contact':
      return payer.contactId
  }
}

/** The `paid_by` value to match, or `undefined` when every payer is included. */
export function payerPaidBy(payer: PayerFilter): string | null | undefined {
  switch (payer.kind) {
    case 'all':
      return undefined
    case 'me':
      return null
    case 'contact':
      return payer.contactId
  }
}
