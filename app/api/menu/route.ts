import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'
// force-dynamic alone doesn't disable Next's Data Cache on the supabase-js
// fetch (keyed by PostgREST URL); force-no-store guarantees fresh reads.
export const fetchCache = 'force-no-store'

export async function GET(request: Request) {
  const all = new URL(request.url).searchParams.get('all') === 'true'
  const supabase = getSupabaseAdmin()
  let query = supabase.from('menu_items').select('*').order('category').order('sort_order')
  if (!all) query = query.eq('available', true)
  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
