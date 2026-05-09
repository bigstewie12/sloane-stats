'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toLocalISOString } from '@/lib/utils'

export default function FeedingForm() {
  const router = useRouter()
  const [feedingType, setFeedingType] = useState<'breast' | 'bottle'>('bottle')
  const [leftMinutes, setLeftMinutes] = useState('')
  const [rightMinutes, setRightMinutes] = useState('')
  const [ounces, setOunces] = useState('')
  const [milkType, setMilkType] = useState<'breast_milk' | 'formula'>('breast_milk')
  const [loggedAt, setLoggedAt] = useState(toLocalISOString(new Date()))
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const body: Record<string, unknown> = {
      feeding_type: feedingType,
      logged_at: new Date(loggedAt).toISOString(),
      notes: notes || null,
    }

    if (feedingType === 'breast') {
      body.left_minutes = leftMinutes ? parseInt(leftMinutes) : null
      body.right_minutes = rightMinutes ? parseInt(rightMinutes) : null
    } else {
      body.ounces = ounces ? parseFloat(ounces) : null
      body.milk_type = milkType
    }

    const res = await fetch('/api/feeding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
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
        <p className="font-semibold text-gray-700">Feeding logged!</p>
        <p className="text-gray-400 text-sm">Redirecting to dashboard…</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-5">
      {/* Feeding type toggle */}
      <div>
        <label className="label">Feeding type</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'bottle', label: '🍼 Bottle' },
            { value: 'breast', label: '🤱 Breast' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFeedingType(opt.value as typeof feedingType)}
              className={`py-4 rounded-xl border-2 text-sm font-medium transition-all ${
                feedingType === opt.value
                  ? 'border-pink-400 bg-pink-50 text-pink-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-pink-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottle fields */}
      {feedingType === 'bottle' && (
        <>
          <div>
            <label htmlFor="ounces" className="label">Ounces</label>
            <input
              id="ounces"
              type="number"
              step="0.5"
              min="0"
              max="16"
              required
              value={ounces}
              onChange={(e) => setOunces(e.target.value)}
              placeholder="e.g. 3.5"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="milk-type" className="label">Milk type</label>
            <div className="relative">
              <select
                id="milk-type"
                value={milkType}
                onChange={(e) => setMilkType(e.target.value as typeof milkType)}
                className="select pr-10"
              >
                <option value="breast_milk">🤱 Breast milk</option>
                <option value="formula">🥛 Formula</option>
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">▾</span>
            </div>
          </div>
        </>
      )}

      {/* Breast fields */}
      {feedingType === 'breast' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="left-min" className="label">Left side (min)</label>
            <input
              id="left-min"
              type="number"
              min="0"
              max="60"
              value={leftMinutes}
              onChange={(e) => setLeftMinutes(e.target.value)}
              placeholder="0"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="right-min" className="label">Right side (min)</label>
            <input
              id="right-min"
              type="number"
              min="0"
              max="60"
              value={rightMinutes}
              onChange={(e) => setRightMinutes(e.target.value)}
              placeholder="0"
              className="input"
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="feeding-at" className="label">Date &amp; time</label>
        <input
          id="feeding-at"
          type="datetime-local"
          value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)}
          className="input"
        />
      </div>

      <div>
        <label htmlFor="feeding-notes" className="label">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <input
          id="feeding-notes"
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any observations…"
          className="input"
        />
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button type="submit" disabled={saving} className="btn-primary w-full">
        {saving ? 'Saving…' : 'Save feeding 💾'}
      </button>
    </form>
  )
}
