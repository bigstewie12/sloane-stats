'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toLocalISOString } from '@/lib/utils'

const DIAPER_TYPES = [
  { value: 'pee', label: '💛 Pee only' },
  { value: 'poop', label: '💩 Poop only' },
  { value: 'both', label: '🌊 Both' },
]

export default function DiaperForm() {
  const router = useRouter()
  const [type, setType] = useState<'pee' | 'poop' | 'both'>('pee')
  const [loggedAt, setLoggedAt] = useState(toLocalISOString(new Date()))
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/diaper', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, logged_at: new Date(loggedAt).toISOString(), notes }),
    })
    setSaving(false)
    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Something went wrong')
      return
    }
    setSuccess(true)
    setTimeout(() => router.push('/dashboard'), 1200)
  }

  if (success) {
    return (
      <div className="card p-8 text-center space-y-2">
        <div className="text-5xl">✅</div>
        <p className="font-semibold text-gray-700">Diaper logged!</p>
        <p className="text-gray-400 text-sm">Redirecting to dashboard…</p>
      </div>
    )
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

      <button type="submit" disabled={saving} className="btn-primary w-full">
        {saving ? 'Saving…' : 'Save diaper change 💾'}
      </button>
    </form>
  )
}
