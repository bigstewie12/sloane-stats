import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { feeding_type, left_minutes, right_minutes, ounces, milk_type, logged_at, notes } = body

  if (!['breast', 'bottle'].includes(feeding_type)) {
    return NextResponse.json({ error: 'Invalid feeding_type' }, { status: 400 })
  }
  if (feeding_type === 'bottle' && (!ounces || ounces <= 0)) {
    return NextResponse.json({ error: 'ounces required for bottle' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('feeding_logs')
    .insert({
      feeding_type,
      left_minutes: left_minutes || null,
      right_minutes: right_minutes || null,
      ounces: ounces || null,
      milk_type: milk_type || null,
      logged_at: logged_at ?? new Date().toISOString(),
      notes: notes || null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}

export async function PUT(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { id, feeding_type, left_minutes, right_minutes, ounces, milk_type, logged_at, notes } = body

  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  if (!['breast', 'bottle'].includes(feeding_type)) {
    return NextResponse.json({ error: 'Invalid feeding_type' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('feeding_logs')
    .update({
      feeding_type,
      left_minutes: left_minutes || null,
      right_minutes: right_minutes || null,
      ounces: ounces || null,
      milk_type: milk_type || null,
      logged_at,
      notes: notes || null,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const { error } = await supabase.from('feeding_logs').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const days = parseInt(searchParams.get('days') ?? '7')
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('feeding_logs')
    .select('*')
    .gte('logged_at', since)
    .order('logged_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
