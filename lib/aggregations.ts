import { format, subDays, parseISO } from 'date-fns'
import type { DiaperLog, FeedingLog, TummyTimeLog, DiaperDayData, FeedingDayData, TummyDayData } from './types'

function last7DayLabels(): string[] {
  return Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), 6 - i), 'MM/dd')
  )
}

export function aggregateDiapersByDay(logs: DiaperLog[]): DiaperDayData[] {
  const days = last7DayLabels()
  const map: Record<string, { pee: number; poop: number }> = {}
  days.forEach((d) => { map[d] = { pee: 0, poop: 0 } })

  for (const log of logs) {
    const day = format(parseISO(log.logged_at), 'MM/dd')
    if (!map[day]) continue
    if (log.type === 'pee' || log.type === 'both') map[day].pee++
    if (log.type === 'poop' || log.type === 'both') map[day].poop++
  }

  return days.map((date) => ({ date, ...map[date] }))
}

export function aggregateFeedingsByDay(logs: FeedingLog[]): FeedingDayData[] {
  const days = last7DayLabels()
  const map: Record<string, FeedingDayData> = {}
  days.forEach((d) => { map[d] = { date: d, bottleOz: 0, breastSessions: 0, bottleSessions: 0 } })

  for (const log of logs) {
    const day = format(parseISO(log.logged_at), 'MM/dd')
    if (!map[day]) continue
    if (log.feeding_type === 'breast') {
      map[day].breastSessions++
    } else {
      map[day].bottleSessions++
      map[day].bottleOz += log.ounces ?? 0
    }
  }

  return days.map((date) => ({ ...map[date], date }))
}

export function aggregateTummyByDay(logs: TummyTimeLog[]): TummyDayData[] {
  const days = last7DayLabels()
  const map: Record<string, number> = {}
  days.forEach((d) => { map[d] = 0 })

  for (const log of logs) {
    const day = format(parseISO(log.logged_at), 'MM/dd')
    if (day in map) map[day]++
  }

  return days.map((date) => ({ date, occurrences: map[date] }))
}
