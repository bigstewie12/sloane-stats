import type { SupabaseClient } from '@supabase/supabase-js'
import { subDays } from 'date-fns'
import type { DiaperLog } from '../types'
import { getCentralDayStart } from '../utils'

export async function getDiaperLogsLast7Days(supabase: SupabaseClient): Promise<DiaperLog[]> {
  const since = subDays(new Date(), 7).toISOString()
  const { data, error } = await supabase
    .from('diaper_logs')
    .select('*')
    .gte('logged_at', since)
    .order('logged_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function getDiaperLogs(
  supabase: SupabaseClient,
  limit = 50,
  offset = 0
): Promise<DiaperLog[]> {
  const { data, error } = await supabase
    .from('diaper_logs')
    .select('*')
    .order('logged_at', { ascending: false })
    .range(offset, offset + limit - 1)
  if (error) throw error
  return data ?? []
}

export async function getTodayDiaperCount(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('diaper_logs')
    .select('type')
    .gte('logged_at', getCentralDayStart())
  if (error) throw error
  return {
    pee: (data ?? []).filter((d) => d.type === 'pee' || d.type === 'both').length,
    poop: (data ?? []).filter((d) => d.type === 'poop' || d.type === 'both').length,
    total: (data ?? []).length,
  }
}
