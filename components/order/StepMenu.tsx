'use client'
import { useState } from 'react'
import type { Category, MenuItem } from '@/lib/types'
import { CATEGORY_ORDER, CATEGORY_LABELS } from '@/lib/types'
import { MenuItemCard } from './MenuItemCard'
import { CartBar } from './CartBar'

interface StepMenuProps {
  menu: MenuItem[]
  cart: Record<string, number>
  setQty: (menuItemId: string, qty: number) => void
  onBack: () => void
  onReview: () => void
}

export function StepMenu({ menu, cart, setQty, onBack, onReview }: StepMenuProps) {
  const [active, setActive] = useState<Category>('starter')
  const items = menu.filter((m) => m.category === active)
  const itemCount = Object.values(cart).reduce((s, q) => s + q, 0)
  const total = menu.reduce((s, m) => s + m.price * (cart[m.id] ?? 0), 0)

  return (
    <div>
      <button type="button" onClick={onBack} className="mb-4 text-sm text-[var(--muted)]">
        ← Back
      </button>

      <nav className="mb-4 flex gap-4 border-b border-[var(--border)]">
        {CATEGORY_ORDER.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActive(cat)}
            className={
              cat === active
                ? 'border-b-2 border-[var(--green)] pb-2 text-[var(--green)]'
                : 'pb-2 text-[var(--muted)]'
            }
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-3">
        {items.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No items in this category.</p>
        ) : (
          items.map((item) => (
            <MenuItemCard key={item.id} item={item} qty={cart[item.id] ?? 0} setQty={setQty} />
          ))
        )}
      </div>

      <CartBar itemCount={itemCount} total={total} onReview={onReview} />
    </div>
  )
}
