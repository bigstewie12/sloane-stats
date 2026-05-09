'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toLocalISOString } from '@/lib/utils'

export default function TummyTimeForm() {
  const router = useRouter()
  const [loggedAt, setLoggedAt] = useState(toLocalISOString(new Date()))
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/tummy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logged_at: new Date(loggedAt).toISOString(), notes }),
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
        <p className="font-semibold text-gray-700">Tummy time logged!</p>
        <p className="text-gray-400 text-sm">Redirecting to dashboard…</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-5">
      <div>
        <label htmlFor="tummy-at" className="label">Date &amp; time</label>
        <input
          id="tummy-at"
          type="datetime-local"
          value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)}
          className="input"
        />
      </div>

      <div>
        <label htmlFor="tummy-notes" className="label">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <input
          id="tummy-notes"
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="How did she do?"
          className="input"
        />
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button type="submit" disabled={saving} className="btn-primary w-full">
        {saving ? 'Saving…' : 'Log tummy time ⏱️'}
      </button>
    </form>
  )
}
