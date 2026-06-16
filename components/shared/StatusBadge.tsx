import type { OrderStatus } from '@/lib/types'

interface StatusBadgeProps { status: OrderStatus }

const STYLES: Record<OrderStatus, string> = {
  pending: 'bg-[var(--gold)] text-white',
  preparing: 'bg-[var(--green)] text-[var(--gold)]',
  served: 'bg-[var(--muted)] text-white',
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  return (
    <span className={`rounded px-2 py-0.5 text-xs ${STYLES[status]}`}>{label}</span>
  )
}
