import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDateTime(isoString: string): string {
  return format(parseISO(isoString), 'MMM d, yyyy h:mm a')
}

export function formatTime(isoString: string): string {
  return format(parseISO(isoString), 'h:mm a')
}

export function formatDate(isoString: string): string {
  return format(parseISO(isoString), 'MMM d')
}

export function toLocalISOString(date: Date): string {
  const offset = date.getTimezoneOffset()
  const localDate = new Date(date.getTime() - offset * 60 * 1000)
  return localDate.toISOString().slice(0, 16)
}

// Returns the ISO string for midnight Central Time (America/Chicago) today.
// Used by server-side "today" KPI queries so the boundary is always correct
// regardless of what timezone the hosting server is in.
export function getCentralDayStart(): string {
  const now = new Date()
  // Parse what the wall clock looks like in Chicago right now
  const chicagoWall = new Date(now.toLocaleString('en-US', { timeZone: 'America/Chicago' }))
  // Determine the offset between UTC and Chicago wall clock
  const offsetMs = now.getTime() - chicagoWall.getTime()
  // Zero out to midnight in Chicago wall-clock time
  chicagoWall.setHours(0, 0, 0, 0)
  // Shift back to UTC
  return new Date(chicagoWall.getTime() + offsetMs).toISOString()
}
