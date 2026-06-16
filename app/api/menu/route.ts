import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { validateMenuItem } from '@/lib/validation'

export const dynamic = 'force-dynamic'
// force-dynamic alone doesn't disable Next's Data Cache on the supabase-js
// fetch (keyed by PostgREST URL); force-no-store guarantees fresh reads.
export const fetchCache = 'force-no-store'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const all = params.get('all') === 'true'

  // Parse group_size to a positive integer before it touches the filter string.
  // Anything else is ignored so no untrusted text reaches the PostgREST `.or()`.
  const groupSizeRaw = params.get('group_size')
  const groupSize = groupSizeRaw !== null ? Number.parseInt(groupSizeRaw, 10) : null
  const validGroupSize =
    groupSize !== null && Number.isInteger(groupSize) && groupSize > 0 ? groupSize : null

  const supabase = getSupabaseAdmin()
  let query = supabase.from('menu_items').select('*').order('category').order('sort_order')
  if (!all) query = query.eq('available', true)
  // Keep items with no group-size cap, plus those whose cap is >= the group size.
  if (validGroupSize) {
    query = query.or(`max_group_size.is.null,max_group_size.gte.${validGroupSize}`)
  }
  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const errors = validateMenuItem(body)
  if (errors.length) return NextResponse.json({ error: errors.join('; ') }, { status: 400 })

  // validateMenuItem above already verified these fields; safe to narrow.
  const b = body as {
    name: string
    description?: string
    price: number
    category: string
    max_group_size?: number
  }
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('menu_items')
    .insert({
      name: b.name.trim(),
      description: b.description?.trim() || null,
      price: b.price,
      category: b.category,
      max_group_size: b.max_group_size ?? null,
      sort_order: 99,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
