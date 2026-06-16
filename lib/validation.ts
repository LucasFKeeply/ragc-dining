import type { CreateOrderRequest } from './types'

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
