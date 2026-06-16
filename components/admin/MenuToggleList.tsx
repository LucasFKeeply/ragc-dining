'use client'
import { useCallback, useEffect, useState } from 'react'
import type { MenuItem } from '@/lib/types'
import { CATEGORY_ORDER, CATEGORY_LABELS } from '@/lib/types'
import { fetchMenu, patchMenuItem } from '@/lib/api-client'
import { formatPrice } from '@/lib/format'

export function MenuToggleList() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try { setItems(await fetchMenu({ all: true })); setError(null) }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed to load menu') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function toggle(item: MenuItem) {
    const next = !item.available
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, available: next } : i)))
    setError(null)
    try {
      await patchMenuItem(item.id, next)
    } catch (e) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, available: item.available } : i)))
      setError(e instanceof Error ? e.message : 'Update failed')
    }
  }

  return (
    <main className="mx-auto w-full max-w-[800px] px-4 py-6">
      <h1 className="mb-4 text-xl font-semibold text-[var(--green)]">Menu availability</h1>
      {error && <p className="my-3 rounded border border-red-300 p-2 text-red-700">{error}</p>}
      {loading ? (
        <p className="text-[var(--muted)]">Loading…</p>
      ) : (
        CATEGORY_ORDER.map((category) => {
          const group = items.filter((i) => i.category === category)
          if (group.length === 0) return null
          return (
            <section key={category} className="mb-6">
              <h2 className="mb-2 font-semibold text-[var(--green)]">{CATEGORY_LABELS[category]}</h2>
              <div className="flex flex-col gap-2">
                {group.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded border border-[var(--border)] p-3"
                  >
                    <div>
                      <span className="font-medium">{item.name}</span>
                      <span className="ml-2 text-[var(--muted)]">{formatPrice(item.price)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggle(item)}
                      className={`rounded px-3 py-1 text-sm ${
                        item.available
                          ? 'bg-[var(--green)] text-[var(--gold)]'
                          : 'bg-[var(--muted)] text-white'
                      }`}
                    >
                      {item.available ? 'Available' : 'Unavailable'}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )
        })
      )}
    </main>
  )
}
