import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('fit_checks')
    .select('*')
    .order('logged_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { photo_url, caption, local_date } = body

  if (!photo_url) return NextResponse.json({ error: 'photo_url required' }, { status: 400 })

  // Enforce one fit check per calendar day (using client-supplied local date)
  if (local_date) {
    const start = new Date(local_date)
    start.setHours(0, 0, 0, 0)
    const end = new Date(local_date)
    end.setHours(23, 59, 59, 999)

    const { count } = await supabase
      .from('fit_checks')
      .select('*', { count: 'exact', head: true })
      .gte('logged_at', start.toISOString())
      .lte('logged_at', end.toISOString())

    if (count && count > 0) {
      return NextResponse.json({ error: 'A fit check already exists for today!' }, { status: 409 })
    }
  }

  const { data, error } = await supabase
    .from('fit_checks')
    .insert({ photo_url, caption: caption || null })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
