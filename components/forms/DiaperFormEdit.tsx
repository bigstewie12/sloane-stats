'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toLocalISOString } from '@/lib/utils'
import type { DiaperLog } from '@/lib/types'

const DIAPER_TYPES = [
  { value: 'pee', label: '💛 Pee only' },
  { value: 'poop', label: '💩 Poop only' },
  { value: 'both', label: '🌊 Both' },
]

export default function DiaperFormEdit({ entry }: { entry: DiaperLog }) {
  const router = useRouter()
  const [type, setType] = useState<'pee' | 'poop' | 'both'>(entry.type)
  const [loggedAt, setLoggedAt] = useState(toLocalISOString(new Date(entry.logged_at)))
  const [notes, setNotes] = useState(entry.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/diaper', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: entry.id, type, logged_at: new Date(loggedAt).toISOString(), notes }),
    })
    setSaving(false)
    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Something went wrong')
      return
    }
    router.push('/history')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-5">
      <div>
        <label className="label">Diaper type</label>
        <div className="grid grid-cols-3 gap-2">
          {DIAPER_TYPES.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setType(opt.value as typeof type)}
              className={`py-4 rounded-xl border-2 text-sm font-medium transition-all ${
                type === opt.value
                  ? 'border-pink-400 bg-pink-50 text-pink-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-pink-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="logged-at" className="label">Date &amp; time</label>
        <input
          id="logged-at"
          type="datetime-local"
          value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)}
          className="input"
        />
      </div>

      <div>
        <label htmlFor="notes" className="label">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <input
          id="notes"
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any observations…"
          className="input"
        />
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-3">
        <button type="button" onClick={() => router.back()} className="btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-primary flex-1">
          {saving ? 'Saving…' : 'Save changes 💾'}
        </button>
      </div>
    </form>
  )
}
