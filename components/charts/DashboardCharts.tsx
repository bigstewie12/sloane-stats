'use client'

import { useState, useEffect } from 'react'
import DiaperChart from './DiaperChart'
import FeedingChart from './FeedingChart'
import TummyChart from './TummyChart'
import type { DiaperDayData, FeedingDayData, TummyDayData, DiaperLog, FeedingLog, TummyTimeLog } from '@/lib/types'

function localDayLabel(date: Date): string {
  return `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
}

function last7DayLabels(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return localDayLabel(d)
  })
}

function aggregateDiapers(logs: DiaperLog[]): DiaperDayData[] {
  const days = last7DayLabels()
  const map: Record<string, { pee: number; poop: number }> = {}
  days.forEach((d) => { map[d] = { pee: 0, poop: 0 } })
  for (const log of logs) {
    const day = localDayLabel(new Date(log.logged_at))
    if (!map[day]) continue
    if (log.type === 'pee' || log.type === 'both') map[day].pee++
    if (log.type === 'poop' || log.type === 'both') map[day].poop++
  }
  return days.map((date) => ({ date, ...map[date] }))
}

function aggregateFeedings(logs: FeedingLog[]): FeedingDayData[] {
  const days = last7DayLabels()
  const map: Record<string, FeedingDayData> = {}
  days.forEach((d) => { map[d] = { date: d, bottleOz: 0, breastSessions: 0, bottleSessions: 0 } })
  for (const log of logs) {
    const day = localDayLabel(new Date(log.logged_at))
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

function aggregateTummy(logs: TummyTimeLog[]): TummyDayData[] {
  const days = last7DayLabels()
  const map: Record<string, number> = {}
  days.forEach((d) => { map[d] = 0 })
  for (const log of logs) {
    const day = localDayLabel(new Date(log.logged_at))
    if (day in map) map[day]++
  }
  return days.map((date) => ({ date, occurrences: map[date] }))
}

export default function DashboardCharts() {
  const [diaperData, setDiaperData] = useState<DiaperDayData[]>([])
  const [feedingData, setFeedingData] = useState<FeedingDayData[]>([])
  const [tummyData, setTummyData] = useState<TummyDayData[]>([])

  useEffect(() => {
    async function load() {
      const [d, f, t] = await Promise.all([
        fetch('/api/diaper?days=7').then((r) => r.json()),
        fetch('/api/feeding?days=7').then((r) => r.json()),
        fetch('/api/tummy?days=7').then((r) => r.json()),
      ])
      setDiaperData(aggregateDiapers(d))
      setFeedingData(aggregateFeedings(f))
      setTummyData(aggregateTummy(t))
    }
    load()
  }, [])

  return (
    <>
      <DiaperChart data={diaperData} />
      <FeedingChart data={feedingData} />
      <TummyChart data={tummyData} />
    </>
  )
}
