import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await request.json()
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const { data, error } = await supabase.rpc('increment_hearts', { row_id: id })
  if (error) {
    // Fallback if RPC not set up: manual increment
    const { data: current } = await supabase
      .from('fit_checks').select('hearts').eq('id', id).single()
    const { data: updated, error: updateError } = await supabase
      .from('fit_checks')
      .update({ hearts: (current?.hearts ?? 0) + 1 })
      .eq('id', id)
      .select('hearts')
      .single()
    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })
    return NextResponse.json({ hearts: updated.hearts })
  }

  return NextResponse.json({ hearts: data })
}
