import PageShell from '@/components/layout/PageShell'
import { createClient } from '@/lib/supabase/server'
import { getDiaperLogs } from '@/lib/queries/diapers'
import { getFeedingLogs } from '@/lib/queries/feedings'
import { getTummyLogs } from '@/lib/queries/tummy'
import EntryActions from '@/components/history/EntryActions'
import ClientDate from '@/components/ClientDate'

export const dynamic = 'force-dynamic'

function DiaperBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    pee: 'bg-yellow-100 text-yellow-700',
    poop: 'bg-blue-100 text-blue-700',
    both: 'bg-purple-100 text-purple-700',
  }
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${map[type] ?? ''}`}>
      {type}
    </span>
  )
}

export default async function HistoryPage() {
  const supabase = await createClient()
  const [diapers, feedings, tummy] = await Promise.all([
    getDiaperLogs(supabase, 50),
    getFeedingLogs(supabase, 50),
    getTummyLogs(supabase, 50),
  ])

  type Entry =
    | { kind: 'diaper'; at: string; id: string; type: string }
    | { kind: 'feeding'; at: string; id: string; feeding_type: string; left_minutes?: number | null; right_minutes?: number | null; ounces?: number | null; milk_type?: string | null }
    | { kind: 'tummy'; at: string; id: string; minutes: number }

  const entries: Entry[] = [
    ...diapers.map((d) => ({ kind: 'diaper' as const, at: d.logged_at, id: d.id, type: d.type })),
    ...feedings.map((f) => ({
      kind: 'feeding' as const,
      at: f.logged_at,
      id: f.id,
      feeding_type: f.feeding_type,
      left_minutes: f.left_minutes,
      right_minutes: f.right_minutes,
      ounces: f.ounces,
      milk_type: f.milk_type,
    })),
    ...tummy.map((t) => ({ kind: 'tummy' as const, at: t.logged_at, id: t.id, minutes: t.minutes })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())

  return (
    <PageShell>
      <div className="space-y-3">
        <h2 className="text-xl font-semibold text-gray-800">History 📋</h2>
        <p className="text-sm text-gray-500">{entries.length} most recent entries</p>

        {entries.length === 0 && (
          <div className="card p-8 text-center text-gray-400">
            <div className="text-4xl mb-2">🌸</div>
            <p>No entries yet. Start logging!</p>
          </div>
        )}

        <div className="space-y-2">
          {entries.map((entry) => (
            <div key={entry.id} className="card px-4 py-3">
              <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5">
                  {entry.kind === 'diaper' ? '🍑' : entry.kind === 'feeding' ? '🍼' : '⏱️'}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-gray-800 capitalize text-sm">
                      {entry.kind === 'tummy' ? 'Tummy time' : entry.kind}
                    </span>
                    {entry.kind === 'diaper' && <DiaperBadge type={entry.type} />}
                    {entry.kind === 'feeding' && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-pink-100 text-pink-700">
                        {entry.feeding_type}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {entry.kind === 'feeding' &&
                      (entry.feeding_type === 'bottle'
                        ? `${entry.ounces} oz • ${entry.milk_type === 'formula' ? 'Formula' : 'Breast milk'}`
                        : `L: ${entry.left_minutes ?? 0}m  R: ${entry.right_minutes ?? 0}m`)}
                    {entry.kind === 'tummy' && 'Tummy time session'}
                  </p>
                  <p className="text-xs text-gray-400"><ClientDate isoString={entry.at} /></p>
                </div>
                <EntryActions id={entry.id} kind={entry.kind} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  )
}
