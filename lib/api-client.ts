import type { MenuItem, OrderWithItems, CreateOrderRequest, OrderStatus } from './types'

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export async function fetchMenu(opts?: { all?: boolean; groupSize?: number }): Promise<MenuItem[]> {
  const params = new URLSearchParams()
  if (opts?.all) params.set('all', 'true')
  if (opts?.groupSize) params.set('group_size', String(opts.groupSize))
  const qs = params.toString() ? `?${params.toString()}` : ''
  return jsonOrThrow<MenuItem[]>(await fetch(`/api/menu${qs}`, { cache: 'no-store' }))
}

export async function patchMenuItem(id: string, available: boolean): Promise<MenuItem> {
  return jsonOrThrow<MenuItem>(
    await fetch(`/api/menu/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ available }),
    })
  )
}

export async function fetchOrders(): Promise<OrderWithItems[]> {
  return jsonOrThrow<OrderWithItems[]>(await fetch('/api/orders', { cache: 'no-store' }))
}

export async function createOrder(payload: CreateOrderRequest): Promise<{ id: string; orderRef: string }> {
  return jsonOrThrow<{ id: string; orderRef: string }>(
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  )
}

export async function patchOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await jsonOrThrow(
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
  )
}

export async function createMenuItem(payload: {
  name: string
  description?: string
  price: number
  category: string
  max_group_size?: number | null
}): Promise<MenuItem> {
  return jsonOrThrow<MenuItem>(
    await fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  )
}

export async function deleteMenuItem(id: string): Promise<void> {
  const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' })
  if (res.status === 204) return
  const body = await res.json().catch(() => ({}))
  throw new Error(body.error || `Delete failed (${res.status})`)
}
