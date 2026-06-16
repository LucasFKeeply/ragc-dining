'use client'
import type { CartLine } from '@/lib/types'
import { formatPrice } from '@/lib/format'

interface StepReviewProps {
  lines: CartLine[]
  total: number
  specialRequests: string
  onSpecialRequests: (v: string) => void
  submitting: boolean
  error: string | null
  onBack: () => void
  onConfirm: () => void
}

export function StepReview({
  lines,
  total,
  specialRequests,
  onSpecialRequests,
  submitting,
  error,
  onBack,
  onConfirm,
}: StepReviewProps) {
  return (
    <div>
      <button type="button" onClick={onBack} className="mb-4 text-sm text-[var(--muted)]">
        ← Back
      </button>

      <h2 className="mb-4 text-base font-semibold">Review your order</h2>

      <ul className="mb-4">
        {lines.map((l) => (
          <li key={l.item.id} className="flex items-center justify-between py-1">
            <span>
              {l.item.name} × {l.quantity}
            </span>
            <span className="tabular-nums">{formatPrice(l.item.price * l.quantity)}</span>
          </li>
        ))}
        <li className="flex items-center justify-between border-t border-[var(--border)] py-2 font-bold">
          <span>Total</span>
          <span className="tabular-nums">{formatPrice(total)}</span>
        </li>
      </ul>

      <textarea
        value={specialRequests}
        onChange={(e) => onSpecialRequests(e.target.value)}
        placeholder="Allergies or special requests (optional)"
        rows={3}
        className="w-full rounded border border-[var(--border)] px-3 py-2"
      />

      {error && (
        <p className="mt-3 rounded border border-red-300 p-2 text-red-700">{error}</p>
      )}

      <button
        type="button"
        onClick={onConfirm}
        disabled={submitting}
        className="mt-6 w-full rounded bg-[var(--green)] px-3 py-2 font-medium text-[var(--gold)] disabled:opacity-50"
      >
        {submitting ? 'Placing…' : 'Confirm order'}
      </button>
    </div>
  )
}
