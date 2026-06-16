'use client'
import { formatPrice } from '@/lib/format'

interface CartBarProps {
  itemCount: number
  total: number
  onReview: () => void
}

export function CartBar({ itemCount, total, onReview }: CartBarProps) {
  const empty = itemCount === 0
  return (
    <div className="fixed bottom-0 left-1/2 flex w-full max-w-[420px] -translate-x-1/2 items-center justify-between border-t border-[var(--border)] bg-[var(--cream)] px-4 py-3">
      <span className="text-sm">
        {itemCount} {itemCount === 1 ? 'item' : 'items'} · {formatPrice(total)}
      </span>
      <button
        type="button"
        onClick={onReview}
        disabled={empty}
        className="rounded bg-[var(--green)] px-3 py-2 font-medium text-[var(--gold)] disabled:opacity-50"
      >
        Review order
      </button>
    </div>
  )
}
