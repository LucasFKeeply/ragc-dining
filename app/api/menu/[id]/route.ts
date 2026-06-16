import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }
  const available = (body as { available?: unknown }).available
  if (typeof available !== 'boolean') {
    return NextResponse.json({ error: 'available must be a boolean' }, { status: 400 })
  }
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('menu_items')
    .update({ available })
    .eq('id', params.id)
    .select()
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Menu item not found' }, { status: 404 })
  return NextResponse.json(data)
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('menu_items').delete().eq('id', params.id)

  if (error) {
    // FK violation — item has been ordered
    if (error.code === '23503') {
      return NextResponse.json(
        { error: 'This item has existing orders and cannot be deleted. Mark it unavailable instead.' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return new Response(null, { status: 204 })
}
