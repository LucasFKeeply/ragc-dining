export type Category = 'starter' | 'main' | 'sandwich' | 'baguette' | 'side'
export type OrderStatus = 'pending' | 'preparing' | 'served'

export interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number
  category: Category
  available: boolean
  sort_order: number
  max_group_size: number | null
  created_at: string
}

export interface OrderItemInput {
  menu_item_id: string
  menu_item_name: string
  menu_item_price: number
  quantity: number
}

export interface OrderItem extends OrderItemInput {
  id: string
  order_id: string
}

export interface Order {
  id: string
  member_name: string
  tee_time: string
  tee_date: string | null
  member_email: string | null
  special_requests: string | null
  status: OrderStatus
  created_at: string
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[]
}

export interface CreateOrderRequest {
  member_name: string
  tee_time: string
  tee_date: string // "YYYY-MM-DD"
  member_email: string
  special_requests?: string | null
  items: OrderItemInput[]
}

export interface CartLine {
  item: MenuItem
  quantity: number
}

export const CATEGORY_ORDER: Category[] = ['main', 'sandwich', 'baguette', 'side', 'starter']
export const CATEGORY_LABELS: Record<Category, string> = {
  main: 'Mains',
  sandwich: 'Sandwiches',
  baguette: 'Baguettes',
  side: 'Sides',
  starter: 'Soup',
}

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'preparing', 'served']
export function nextStatus(current: OrderStatus): OrderStatus {
  const i = ORDER_STATUSES.indexOf(current)
  return ORDER_STATUSES[Math.min(i + 1, ORDER_STATUSES.length - 1)]
}
