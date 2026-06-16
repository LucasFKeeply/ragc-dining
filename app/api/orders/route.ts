import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { validateCreateOrder } from '@/lib/validation'
import { generateOrderRef } from '@/lib/order-ref'
import { sendOrderConfirmation } from '@/lib/email'
import type { CreateOrderRequest } from '@/lib/types'

export const dynamic = 'force-dynamic'
// force-dynamic alone doesn't disable Next's Data Cache on the supabase-js
// fetch (keyed by PostgREST URL); force-no-store guarantees fresh reads.
export const fetchCache = 'force-no-store'

export async function GET() {
  const supabase = getSupabaseAdmin()
  // Filter by the date the round is played, not when the order was placed.
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('tee_date', new Date().toISOString().slice(0, 10))
    .order('tee_time', { ascending: true })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  let body: CreateOrderRequest
  try {
    body = (await request.json()) as CreateOrderRequest
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }
  const errors = validateCreateOrder(body)
  if (errors.length) return NextResponse.json({ error: errors.join('; ') }, { status: 400 })

  const supabase = getSupabaseAdmin()
  const { data: orderId, error } = await supabase.rpc('create_order_with_items', {
    p_member_name: body.member_name.trim(),
    p_tee_time: body.tee_time,
    p_tee_date: body.tee_date,
    p_member_email: body.member_email.trim(),
    p_special_requests: body.special_requests?.trim() || null,
    p_items: body.items,
  })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const orderRef = generateOrderRef(new Date())

  // A failed confirmation email must never fail the order — log and move on.
  try {
    await sendOrderConfirmation({
      to: body.member_email,
      memberName: body.member_name,
      teeDate: body.tee_date,
      teeTime: body.tee_time,
      items: body.items,
      specialRequests: body.special_requests ?? null,
      orderRef,
    })
  } catch (err) {
    console.error('Email send failed (order still created):', err)
  }

  return NextResponse.json({ id: orderId, orderRef }, { status: 201 })
}
