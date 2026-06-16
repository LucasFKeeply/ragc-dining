import { describe, it, expect } from 'vitest'
import { generateTeeTimes, formatTeeTimeLabel } from './tee-times'

describe('generateTeeTimes', () => {
  it('produces 49 slots 07:00–15:00 every 10 min', () => {
    const t = generateTeeTimes()
    expect(t).toHaveLength(49)
    expect(t[0]).toEqual({ value: '07:00', label: '7:00am' })
    expect(t.at(-1)).toEqual({ value: '15:00', label: '3:00pm' })
  })
})

describe('formatTeeTimeLabel', () => {
  it('formats am/pm with zero-padded minutes', () => {
    expect(formatTeeTimeLabel('07:00')).toBe('7:00am')
    expect(formatTeeTimeLabel('10:30')).toBe('10:30am')
    expect(formatTeeTimeLabel('12:00')).toBe('12:00pm')
    expect(formatTeeTimeLabel('15:00')).toBe('3:00pm')
  })
})
