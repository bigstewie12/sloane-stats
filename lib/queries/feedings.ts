import type { SupabaseClient } from '@supabase/supabase-js'
import { subDays } from 'date-fns'
import type { FeedingLog } from '../types'
import { getCentralDayStart } from '../utils'

export async function getFeedingLogsLast7Days(supabase: SupabaseClient): Promise<FeedingLog[]> {
  const since = subDays(new Date(), 7).toISOString()
  const { data, error } = await supabase
    .from('feeding_logs')
    .select('*')
    .gte('logged_at', since)
    .order('logged_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function getFeedingLogs(
  supabase: SupabaseClient,
  limit = 50,
  offset = 0
): Promise<FeedingLog[]> {
  const { data, error } = await supabase
    .from('feeding_logs')
    .select('*')
    .order('logged_at', { ascending: false })
    .range(offset, offset + limit - 1)
  if (error) throw error
  return data ?? []
}

export async function getLastFeeding(supabase: SupabaseClient): Promise<FeedingLog | null> {
  const { data, error } = await supabase
    .from('feeding_logs')
    .select('*')
    .order('logged_at', { ascending: false })
    .limit(1)
    .single()
  if (error) return null
  return data
}

export async function getTodayFeedingSummary(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('feeding_logs')
    .select('feeding_type, ounces')
    .gte('logged_at', getCentralDayStart())
  if (error) throw error
  const logs = data ?? []
  return {
    totalSessions: logs.length,
    bottleOz: logs
      .filter((f) => f.feeding_type === 'bottle')
      .reduce((sum, f) => sum + (f.ounces ?? 0), 0),
    breastSessions: logs.filter((f) => f.feeding_type === 'breast').length,
  }
}
