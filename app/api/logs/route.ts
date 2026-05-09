import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const days = parseInt(searchParams.get('days') ?? '30')
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const [diapers, feedings, tummy] = await Promise.all([
    supabase
      .from('diaper_logs')
      .select('*')
      .gte('logged_at', since)
      .order('logged_at', { ascending: false }),
    supabase
      .from('feeding_logs')
      .select('*')
      .gte('logged_at', since)
      .order('logged_at', { ascending: false }),
    supabase
      .from('tummy_time_logs')
      .select('*')
      .gte('logged_at', since)
      .order('logged_at', { ascending: false }),
  ])

  return NextResponse.json({
    diapers: diapers.data ?? [],
    feedings: feedings.data ?? [],
    tummy: tummy.data ?? [],
  })
}
