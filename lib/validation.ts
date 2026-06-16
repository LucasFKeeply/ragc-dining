import type { CreateOrderRequest } from './types'
import { CATEGORY_ORDER } from './types'

export function validateCreateOrder(
  body: Partial<CreateOrderRequest> | null | undefined
): string[] {
  const errors: string[] = []
  if (!body || typeof body !== 'object') return ['Invalid request body']

  if (typeof body.member_name !== 'string' || body.member_name.trim().length < 2) {
    errors.push('member_name must be at least 2 characters')
  }
  if (typeof body.tee_time !== 'string' || !/^\d{2}:\d{2}$/.test(body.tee_time)) {
    errors.push('tee_time is required (HH:MM)')
  }
  if (typeof body.tee_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.tee_date)) {
    errors.push('tee_date is required (YYYY-MM-DD)')
  }
  if (
    typeof body.member_email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.member_email)
  ) {
    errors.push('Please enter a valid email address')
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.push('At least one item is required')
  } else {
    for (const it of body.items) {
      if (
        !it ||
        typeof it.menu_item_id !== 'string' ||
        typeof it.menu_item_name !== 'string' ||
        typeof it.menu_item_price !== 'number' ||
        typeof it.quantity !== 'number' ||
        it.quantity < 1
      ) {
        errors.push('Each item needs menu_item_id, menu_item_name, menu_item_price, quantity>=1')
        break
      }
    }
  }
  if (body.special_requests != null && typeof body.special_requests !== 'string') {
    errors.push('special_requests must be a string')
  }
  return errors
}

export function validateMenuItem(body: unknown): string[] {
  const errors: string[] = []
  if (!body || typeof body !== 'object') return ['Invalid body']
  // Guarded as a non-null object above; index into it as an unknown-valued record.
  const b = body as Record<string, unknown>

  // Widen the readonly Category[] to string[] so an unknown value can be tested.
  const validCategories = CATEGORY_ORDER as readonly string[]

  if (typeof b.name !== 'string' || b.name.trim().length < 2)
    errors.push('Name must be at least 2 characters')
  if (typeof b.price !== 'number' || b.price <= 0)
    errors.push('Price must be a positive number')
  if (typeof b.category !== 'string' || !validCategories.includes(b.category))
    errors.push(`Category must be one of: ${CATEGORY_ORDER.join(', ')}`)
  if (b.max_group_size !== undefined && b.max_group_size !== null) {
    if (
      typeof b.max_group_size !== 'number' ||
      !Number.isInteger(b.max_group_size) ||
      b.max_group_size < 1
    )
      errors.push('Max group size must be a positive integer')
  }
  return errors
}
