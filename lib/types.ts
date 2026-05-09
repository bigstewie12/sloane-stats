export interface DiaperLog {
  id: string
  logged_at: string
  type: 'pee' | 'poop' | 'both'
  notes?: string
  created_at: string
}

export interface FeedingLog {
  id: string
  logged_at: string
  feeding_type: 'breast' | 'bottle'
  left_minutes?: number
  right_minutes?: number
  ounces?: number
  milk_type?: 'breast_milk' | 'formula'
  notes?: string
  created_at: string
}

export interface TummyTimeLog {
  id: string
  logged_at: string
  minutes: number
  notes?: string
  created_at: string
}

export interface DiaperDayData {
  date: string
  pee: number
  poop: number
}

export interface FeedingDayData {
  date: string
  bottleOz: number
  breastSessions: number
  bottleSessions: number
}

export interface TummyDayData {
  date: string
  occurrences: number
}

export interface WakeWindow {
  woke_at: string
  slept_again_at: string | null
}

export interface SleepSession {
  id: string
  fell_asleep_at: string
  woke_for_day_at: string | null
  wake_windows: WakeWindow[]
  notes?: string
  created_at: string
}
