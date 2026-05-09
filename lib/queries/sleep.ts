import type { SupabaseClient } from '@supabase/supabase-js'
import type { SleepSession } from '../types'

export async function getLastSleepSession(supabase: SupabaseClient): Promise<SleepSession | null> {
  const { data, error } = await supabase
    .from('sleep_sessions')
    .select('*')
    .order('fell_asleep_at', { ascending: false })
    .limit(1)
    .single()
  if (error) return null
  return data
}

export async function getSleepSessions(
  supabase: SupabaseClient,
  limit = 30,
  offset = 0
): Promise<SleepSession[]> {
  const { data, error } = await supabase
    .from('sleep_sessions')
    .select('*')
    .order('fell_asleep_at', { ascending: false })
    .range(offset, offset + limit - 1)
  if (error) throw error
  return data ?? []
}
