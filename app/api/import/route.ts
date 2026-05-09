import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

interface ImportRow {
  table: 'diaper_logs' | 'feeding_logs'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: Record<string, any>
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const rows: ImportRow[] = body.rows ?? []

  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ error: 'No rows provided' }, { status: 400 })
  }

  let inserted = 0
  const errors: string[] = []

  const diaperRows = rows.filter((r) => r.table === 'diaper_logs').map((r) => r.data)
  const feedingRows = rows.filter((r) => r.table === 'feeding_logs').map((r) => r.data)

  if (diaperRows.length > 0) {
    const chunks = chunkArray(diaperRows, 100)
    for (const chunk of chunks) {
      const { error, count } = await supabase.from('diaper_logs').insert(chunk)
      if (error) {
        errors.push(`Diaper batch error: ${error.message}`)
      } else {
        inserted += count ?? chunk.length
      }
    }
  }

  if (feedingRows.length > 0) {
    const chunks = chunkArray(feedingRows, 100)
    for (const chunk of chunks) {
      const { error, count } = await supabase.from('feeding_logs').insert(chunk)
      if (error) {
        errors.push(`Feeding batch error: ${error.message}`)
      } else {
        inserted += count ?? chunk.length
      }
    }
  }

  return NextResponse.json({ inserted, errors })
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size))
  return chunks
}
