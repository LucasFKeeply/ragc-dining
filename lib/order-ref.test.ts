import { describe, it, expect } from 'vitest'
import { generateOrderRef } from './order-ref'

describe('generateOrderRef', () => {
  it('formats RAGC-DDMM-XXXX from a date + fixed suffix', () => {
    expect(generateOrderRef(new Date(2026, 5, 14), '8312')).toBe('RAGC-1406-8312')
  })
  it('generates 4 random digits when no suffix given', () => {
    expect(generateOrderRef(new Date(2026, 5, 14))).toMatch(/^RAGC-1406-\d{4}$/)
  })
})
