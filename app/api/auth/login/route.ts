import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { password } = await request.json()

  if (!password || password !== process.env.APP_PASSWORD) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInAnonymously()

  if (error) {
    return NextResponse.json({ error: 'Sign-in failed' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
