'use client'
import { useCallback, useEffect, useState } from 'react'
import type { OrderWithItems, OrderStatus } from '@/lib/types'
import { fetchOrders, patchOrderStatus } from '@/lib/api-client'
import { StatsBar } from './StatsBar'
import { OrderCard } from './OrderCard'

export function KitchenDashboard() {
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    try { setOrders(await fetchOrders()); setError(null) }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed to load orders') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, 30000) // 30s poll (spec)
    return () => clearInterval(id)
  }, [load])

  async function advance(id: string, next: OrderStatus) {
    setUpdatingId(id)
    try { await patchOrderStatus(id, next); await load() }
    catch (e) { setError(e instanceof Error ? e.message : 'Update failed') }
    finally { setUpdatingId(null) }
  }

  return (
    <main className="mx-auto w-full max-w-[800px] px-4 py-6">
      <h1 className="mb-4 text-xl font-semibold text-[var(--green)]">
        Kitchen — {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
      </h1>
      <StatsBar orders={orders} />
      {error && <p className="my-3 rounded border border-red-300 p-2 text-red-700">{error}</p>}
      {loading ? <p className="text-[var(--muted)]">Loading…</p>
        : orders.length === 0 ? <p className="text-[var(--muted)]">No orders yet today.</p>
        : <div className="flex flex-col gap-3">
            {orders.map((o) => <OrderCard key={o.id} order={o} onAdvance={advance} updating={updatingId === o.id} />)}
          </div>}
    </main>
  )
}
