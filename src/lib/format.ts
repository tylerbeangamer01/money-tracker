const vndFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'VND' })

export function formatCurrency(amount: number) {
  return vndFormatter.format(amount)
}
