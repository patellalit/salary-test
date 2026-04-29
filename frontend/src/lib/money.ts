const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** Display integer cents as USD (assumes USD for this assessment UI). */
export function formatUsdFromCents(cents: number): string {
  return usd.format(cents / 100)
}

/** Parse user-entered dollar string to integer cents; returns NaN if invalid. */
export function dollarsInputToCents(input: string): number {
  const n = Number.parseFloat(input.replace(/,/g, '').trim())
  if (Number.isNaN(n)) return Number.NaN
  return Math.round(n * 100)
}
