import type { SupabaseClient } from '@supabase/supabase-js'
import { subDays } from 'date-fns'
import type { TummyTimeLog } from '../types'
import { getCentralDayStart } from '../utils'

export async function getTummyLogsLast7Days(supabase: SupabaseClient): Promise<TummyTimeLog[]> {
  const since = subDays(new Date(), 7).toISOString()
  const { data, error } = await supabase
    .from('tummy_time_logs')
    .select('*')
    .gte('logged_at', since)
    .order('logged_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function getTummyLogs(
  supabase: SupabaseClient,
  limit = 50,
  offset = 0
): Promise<TummyTimeLog[]> {
  const { data, error } = await supabase
    .from('tummy_time_logs')
    .select('*')
    .order('logged_at', { ascending: false })
    .range(offset, offset + limit - 1)
  if (error) throw error
  return data ?? []
}

export async function getTodayTummyCount(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase
    .from('tummy_time_logs')
    .select('id')
    .gte('logged_at', getCentralDayStart())
  if (error) return 0
  return (data ?? []).length
}
