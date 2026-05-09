'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toLocalISOString } from '@/lib/utils'
import type { SleepSession, WakeWindow } from '@/lib/types'

interface Props {
  existing?: SleepSession
}

function blankWindow(): WakeWindow {
  return { woke_at: toLocalISOString(new Date()), slept_again_at: null }
}

export default function SleepForm({ existing }: Props) {
  const router = useRouter()
  const now = toLocalISOString(new Date())

  const [fellAsleep, setFellAsleep] = useState(
    existing ? toLocalISOString(new Date(existing.fell_asleep_at)) : now
  )
  const [wokeForDay, setWokeForDay] = useState(
    existing?.woke_for_day_at ? toLocalISOString(new Date(existing.woke_for_day_at)) : ''
  )
  const [windows, setWindows] = useState<WakeWindow[]>(
    existing?.wake_windows ?? []
  )
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function addWindow() {
    setWindows((w) => [...w, blankWindow()])
  }

  function removeWindow(i: number) {
    setWindows((w) => w.filter((_, idx) => idx !== i))
  }

  function updateWindow(i: number, field: keyof WakeWindow, value: string) {
    setWindows((w) =>
      w.map((win, idx) =>
        idx === i ? { ...win, [field]: value || null } : win
      )
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      fell_asleep_at: new Date(fellAsleep).toISOString(),
      woke_for_day_at: wokeForDay ? new Date(wokeForDay).toISOString() : null,
      wake_windows: windows.map((w) => ({
        woke_at: new Date(w.woke_at).toISOString(),
        slept_again_at: w.slept_again_at ? new Date(w.slept_again_at).toISOString() : null,
      })),
      notes,
    }

    const res = await fetch('/api/sleep', {
      method: existing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(existing ? { id: existing.id, ...payload } : payload),
    })

    setSaving(false)

    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Something went wrong')
      return
    }

    if (existing) {
      router.push('/history')
      router.refresh()
    } else {
      setSuccess(true)
      setTimeout(() => router.push('/dashboard'), 1200)
    }
  }

  if (success) {
    return (
      <div className="card p-8 text-center space-y-2">
        <div className="text-5xl">✅</div>
        <p className="font-semibold text-gray-700">Sleep logged!</p>
        <p className="text-gray-400 text-sm">Redirecting to dashboard…</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Fell asleep */}
      <div className="card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">😴</span>
          <h3 className="font-semibold text-gray-700">Fell asleep</h3>
        </div>
        <input
          type="datetime-local"
          required
          value={fellAsleep}
          onChange={(e) => setFellAsleep(e.target.value)}
          className="input"
        />
      </div>

      {/* Wake windows */}
      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌙</span>
            <h3 className="font-semibold text-gray-700">Night wake-ups</h3>
          </div>
          <button
            type="button"
            onClick={addWindow}
            className="text-pink-500 text-sm font-medium"
          >
            + Add
          </button>
        </div>

        {windows.length === 0 && (
          <p className="text-xs text-gray-400">No wake-ups — tap + Add if she woke during the night.</p>
        )}

        {windows.map((win, i) => (
          <div key={i} className="border border-pink-100 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">Wake-up #{i + 1}</span>
              <button
                type="button"
                onClick={() => removeWindow(i)}
                className="text-gray-300 text-xs hover:text-red-400 transition-colors"
              >
                Remove
              </button>
            </div>
            <div>
              <label className="label text-xs">Woke at</label>
              <input
                type="datetime-local"
                required
                value={win.woke_at}
                onChange={(e) => updateWindow(i, 'woke_at', e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label text-xs">Back to sleep at <span className="text-gray-400 font-normal">(optional)</span></label>
              <input
                type="datetime-local"
                value={win.slept_again_at ?? ''}
                onChange={(e) => updateWindow(i, 'slept_again_at', e.target.value)}
                className="input"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Woke for the day */}
      <div className="card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">☀️</span>
          <h3 className="font-semibold text-gray-700">Up for the day <span className="text-gray-400 font-normal text-sm">(optional)</span></h3>
        </div>
        <input
          type="datetime-local"
          value={wokeForDay}
          onChange={(e) => setWokeForDay(e.target.value)}
          className="input"
        />
        <p className="text-xs text-gray-400">Leave blank if she&apos;s still sleeping.</p>
      </div>

      {/* Notes */}
      <div className="card p-4 space-y-2">
        <label className="label">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="How did the night go?"
          className="input"
        />
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-3">
        {existing && (
          <button type="button" onClick={() => router.back()} className="btn-secondary flex-1">
            Cancel
          </button>
        )}
        <button type="submit" disabled={saving} className="btn-primary flex-1">
          {saving ? 'Saving…' : existing ? 'Save changes 💾' : 'Log sleep 🌙'}
        </button>
      </div>
    </form>
  )
}
