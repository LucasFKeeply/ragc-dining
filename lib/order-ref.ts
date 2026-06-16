/** RAGC-DDMM-XXXX — client-side only, not stored. Pass randomSuffix in tests for determinism. */
export function generateOrderRef(createdAt: Date | string, randomSuffix?: string): string {
  const d = typeof createdAt === 'string' ? new Date(createdAt) : createdAt
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const suffix = randomSuffix ?? String(Math.floor(1000 + Math.random() * 9000))
  return `RAGC-${dd}${mm}-${suffix}`
}
