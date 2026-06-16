import type { MenuItem, OrderWithItems, CreateOrderRequest, OrderStatus } from './types'

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export async function fetchMenu(opts?: { all?: boolean }): Promise<MenuItem[]> {
  const qs = opts?.all ? '?all=true' : ''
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
