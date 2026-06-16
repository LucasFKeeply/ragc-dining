import type { OrderWithItems, OrderStatus } from '@/lib/types'
import { nextStatus } from '@/lib/types'
import { formatTeeTimeLabel } from '@/lib/tee-times'
import { StatusBadge } from '@/components/shared/StatusBadge'

interface OrderCardProps {
  order: OrderWithItems
  onAdvance: (id: string, next: OrderStatus) => void
  updating: boolean
}

const ADVANCE_LABELS: Record<OrderStatus, string> = {
  pending: 'Mark preparing',
  preparing: 'Mark served',
  served: '',
}

export function OrderCard({ order, onAdvance, updating }: OrderCardProps) {
  const next = nextStatus(order.status)
  return (
    <div className="rounded border border-[var(--border)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{order.member_name}</span>
        <span className="text-[var(--muted)]">{formatTeeTimeLabel(order.tee_time)}</span>
        <StatusBadge status={order.status} />
      </div>
      <ul className="mt-2">
        {order.order_items.map((item) => (
          <li key={item.id}>{item.menu_item_name} × {item.quantity}</li>
        ))}
      </ul>
      {order.special_requests && (
        <p className="mt-2 text-[var(--muted)]">Note: {order.special_requests}</p>
      )}
      {order.status !== 'served' && (
        <button
          type="button"
          onClick={() => onAdvance(order.id, next)}
          disabled={updating}
          className="mt-3 rounded bg-[var(--green)] px-4 py-2 text-[var(--gold)] disabled:opacity-60"
        >
          {updating ? 'Updating…' : ADVANCE_LABELS[order.status]}
        </button>
      )}
    </div>
  )
}
