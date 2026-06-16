export interface TeeTimeOption {
  value: string // "07:00".."15:00"
  label: string // "7:00am".."3:00pm"
}

export function formatTeeTimeLabel(value: string): string {
  const [hStr, mStr] = value.split(':')
  const h = Number(hStr)
  const period = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${mStr}${period}`
}

export function generateTeeTimes(): TeeTimeOption[] {
  const out: TeeTimeOption[] = []
  for (let m = 7 * 60; m <= 15 * 60; m += 10) {
    const value = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
    out.push({ value, label: formatTeeTimeLabel(value) })
  }
  return out
}
