import PageShell from '@/components/layout/PageShell'
import { createClient } from '@/lib/supabase/server'
import { getTodayDiaperCount } from '@/lib/queries/diapers'
import { getLastFeeding, getTodayFeedingSummary } from '@/lib/queries/feedings'
import { getTodayTummyCount } from '@/lib/queries/tummy'
import { getLastSleepSession } from '@/lib/queries/sleep'
import DashboardCharts from '@/components/charts/DashboardCharts'
import ClientDate from '@/components/ClientDate'
import VitaminDCheck from '@/components/VitaminDCheck'
import Link from 'next/link'
import type { SleepSession } from '@/lib/types'

export const dynamic = 'force-dynamic'

function sleepSummary(session: SleepSession) {
  const fell = new Date(session.fell_asleep_at)
  const woke = session.woke_for_day_at ? new Date(session.woke_for_day_at) : null
  const totalMs = woke ? woke.getTime() - fell.getTime() : null
  const totalHrs = totalMs ? (totalMs / 3_600_000).toFixed(1) : null
  const wakeCount = session.wake_windows.length
  return { totalHrs, wakeCount, woke }
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const [todayDiapers, lastFeeding, todayFeedings, todayTummy, lastSleep] = await Promise.all([
    getTodayDiaperCount(supabase),
    getLastFeeding(supabase),
    getTodayFeedingSummary(supabase),
    getTodayTummyCount(supabase),
    getLastSleepSession(supabase),
  ])

  const sleep = lastSleep ? sleepSummary(lastSleep) : null

  return (
    <PageShell>
      <div className="space-y-4">
        {/* Today summary cards — each links to its log screen */}
        <div className="grid grid-cols-3 gap-3">
          <Link href="/log/diaper" className="card p-4 text-center active:scale-95 transition-transform">
            <div className="text-2xl mb-1">💛</div>
            <div className="text-2xl font-bold text-pink-500">{todayDiapers.pee}</div>
            <div className="text-xs text-gray-500">Pee today</div>
          </Link>
          <Link href="/log/diaper" className="card p-4 text-center active:scale-95 transition-transform">
            <div className="text-2xl mb-1">💩</div>
            <div className="text-2xl font-bold text-blue-400">{todayDiapers.poop}</div>
            <div className="text-xs text-gray-500">Poop today</div>
          </Link>
          <Link href="/log/feeding" className="card p-4 text-center active:scale-95 transition-transform">
            <div className="text-2xl mb-1">🍼</div>
            <div className="text-2xl font-bold text-purple-400">
              {todayFeedings.bottleOz > 0
                ? `${todayFeedings.bottleOz.toFixed(1)}oz`
                : todayFeedings.breastSessions > 0
                ? `${todayFeedings.breastSessions}×`
                : '0'}
            </div>
            <div className="text-xs text-gray-500">Fed today</div>
          </Link>
        </div>

        {/* Vitamin D checkbox */}
        <VitaminDCheck />

        {/* Last feeding callout */}
        {lastFeeding && (
          <div className="card p-4 flex items-center gap-3">
            <span className="text-2xl">🕐</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">Last feeding</p>
              <p className="font-semibold text-gray-800 text-sm">
                {lastFeeding.feeding_type === 'bottle'
                  ? `${lastFeeding.ounces} oz ${lastFeeding.milk_type === 'formula' ? 'formula' : 'breast milk'}`
                  : `Breast — L:${lastFeeding.left_minutes ?? 0}m R:${lastFeeding.right_minutes ?? 0}m`}
              </p>
              <p className="text-xs text-gray-400"><ClientDate isoString={lastFeeding.logged_at} /></p>
            </div>
          </div>
        )}

        {/* Tummy time today */}
        <Link href="/log/tummy" className="card p-4 flex items-center gap-3 active:scale-95 transition-transform">
          <span className="text-2xl">⏱️</span>
          <div>
            <p className="text-xs text-gray-500">Tummy time today</p>
            <p className="font-semibold text-gray-800">
              {todayTummy} {todayTummy === 1 ? 'session' : 'sessions'}
            </p>
          </div>
          <span className="ml-auto text-pink-400 text-sm font-medium">+ Add</span>
        </Link>

        {/* Last night's sleep */}
        <Link href="/log/sleep" className="card p-4 flex items-center gap-3 active:scale-95 transition-transform">
          <span className="text-2xl">🌙</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500">Last sleep session</p>
            {sleep ? (
              <p className="font-semibold text-gray-800 text-sm">
                {sleep.totalHrs ? `${sleep.totalHrs}h` : 'In progress'}
                {sleep.wakeCount > 0 ? ` · ${sleep.wakeCount} wake-up${sleep.wakeCount > 1 ? 's' : ''}` : ' · no wake-ups'}
              </p>
            ) : (
              <p className="font-semibold text-gray-800 text-sm">No session logged</p>
            )}
            {lastSleep && (
              <p className="text-xs text-gray-400"><ClientDate isoString={lastSleep.fell_asleep_at} /></p>
            )}
          </div>
          <span className="ml-auto text-pink-400 text-sm font-medium">+ Log</span>
        </Link>

        {/* Charts — rendered client-side so dates use browser timezone */}
        <DashboardCharts />

        {/* Quick log buttons */}
        <div className="grid grid-cols-4 gap-3">
          <Link href="/log/diaper" className="btn-primary text-center text-sm py-3">
            🍑 Diaper
          </Link>
          <Link href="/log/feeding" className="btn-primary text-center text-sm py-3">
            🍼 Feeding
          </Link>
          <Link href="/log/tummy" className="btn-primary text-center text-sm py-3">
            ⏱️ Tummy
          </Link>
          <Link href="/log/sleep" className="btn-primary text-center text-sm py-3">
            🌙 Sleep
          </Link>
        </div>
      </div>
    </PageShell>
  )
}
