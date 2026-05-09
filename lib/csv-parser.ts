import Papa from 'papaparse'

export interface ParsedRow {
  [key: string]: string
}

export function parseCsvFile(file: File): Promise<ParsedRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<ParsedRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results.data),
      error: (err) => reject(err),
    })
  })
}

export function normalizeDiaperRow(row: ParsedRow, mapping: Record<string, string>) {
  const get = (field: string) => row[mapping[field]]?.trim() ?? ''
  const loggedAt = get('logged_at')
  const type = get('type')?.toLowerCase()

  if (!loggedAt || !Date.parse(loggedAt)) return null
  if (!['pee', 'poop', 'both'].includes(type)) return null

  return {
    logged_at: new Date(loggedAt).toISOString(),
    type: type as 'pee' | 'poop' | 'both',
    notes: get('notes') || null,
  }
}

export function normalizeFeedingRow(row: ParsedRow, mapping: Record<string, string>) {
  const get = (field: string) => row[mapping[field]]?.trim() ?? ''
  const loggedAt = get('logged_at')
  const feedingType = get('feeding_type')?.toLowerCase()

  if (!loggedAt || !Date.parse(loggedAt)) return null
  if (!['breast', 'bottle'].includes(feedingType)) return null

  const base = {
    logged_at: new Date(loggedAt).toISOString(),
    feeding_type: feedingType as 'breast' | 'bottle',
    notes: get('notes') || null,
    left_minutes: null as number | null,
    right_minutes: null as number | null,
    ounces: null as number | null,
    milk_type: null as string | null,
  }

  if (feedingType === 'breast') {
    base.left_minutes = parseFloat(get('left_minutes')) || null
    base.right_minutes = parseFloat(get('right_minutes')) || null
  } else {
    const oz = parseFloat(get('ounces'))
    if (!oz || oz <= 0) return null
    base.ounces = oz
    const mt = get('milk_type')?.toLowerCase().replace(' ', '_')
    base.milk_type = ['breast_milk', 'formula'].includes(mt) ? mt : null
  }

  return base
}
