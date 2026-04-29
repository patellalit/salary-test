import { describe, expect, it } from 'vitest'
import { dollarsInputToCents, formatUsdFromCents } from './money'

describe('money', () => {
  it('formats cents as USD', () => {
    expect(formatUsdFromCents(123456)).toMatch(/\$1,234\.56/)
  })

  it('parses dollar input to cents', () => {
    expect(dollarsInputToCents('75,000.50')).toBe(7_500_050)
    expect(Number.isNaN(dollarsInputToCents('x'))).toBe(true)
  })
})
