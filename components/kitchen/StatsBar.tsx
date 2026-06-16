import type { OrderWithItems, OrderStatus } from '@/lib/types'

interface StatsBarProps { orders: OrderWithItems[] }

const CELLS: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'Pending' },
  { status: 'preparing', label: 'Preparing' },
  { status: 'served', label: 'Served' },
]

export function StatsBar({ orders }: StatsBarProps) {
  return (
    <div className="flex gap-4">
      {CELLS.map(({ status, label }) => {
        const count = orders.filter((o) => o.status === status).length
        return (
          <div key={status} className="flex-1 rounded border border-[var(--border)] p-3">
            <div className="text-2xl font-semibold text-[var(--green)]">{count}</div>
            <div className="text-sm text-[var(--muted)]">{label}</div>
          </div>
        )
      })}
    </div>
  )
}
