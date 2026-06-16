'use client'

interface StepConfirmedProps {
  orderRef: string
  onReset: () => void
}

export function StepConfirmed({ orderRef, onReset }: StepConfirmedProps) {
  return (
    <div className="text-center">
      <h2 className="mb-2 text-base font-semibold">Order confirmed</h2>
      <p className="mb-6 text-sm text-[var(--muted)]">Show this reference at the clubhouse.</p>
      <p className="mb-8 text-2xl font-bold tracking-wide text-[var(--green)]">{orderRef}</p>
      <button
        type="button"
        onClick={onReset}
        className="rounded border border-[var(--green)] px-4 py-2 font-medium text-[var(--green)]"
      >
        Place another order
      </button>
    </div>
  )
}
