'use client'
import type { MenuItem } from '@/lib/types'
import { formatPrice } from '@/lib/format'

interface MenuItemCardProps {
  item: MenuItem
  qty: number
  setQty: (id: string, qty: number) => void
}

export function MenuItemCard({ item, qty, setQty }: MenuItemCardProps) {
  return (
    <div className="flex items-start justify-between gap-3 rounded border border-[var(--border)] p-3">
      <div className="min-w-0">
        <p className="font-semibold">{item.name}</p>
        {item.description && (
          <p className="text-sm text-[var(--muted)]">{item.description}</p>
        )}
        <p className="mt-1 text-sm">{formatPrice(item.price)}</p>
      </div>
      <div className="shrink-0">
        {qty === 0 ? (
          <button
            type="button"
            onClick={() => setQty(item.id, 1)}
            className="rounded bg-[var(--green)] px-3 py-1 font-medium text-[var(--gold)]"
          >
            Add
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Decrease ${item.name}`}
              onClick={() => setQty(item.id, qty - 1)}
              className="rounded border border-[var(--border)] px-3 py-1 font-medium"
            >
              −
            </button>
            <span className="min-w-[1.5rem] text-center tabular-nums">{qty}</span>
            <button
              type="button"
              aria-label={`Increase ${item.name}`}
              onClick={() => setQty(item.id, qty + 1)}
              className="rounded border border-[var(--border)] px-3 py-1 font-medium"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
