'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toLocalISOString } from '@/lib/utils'
import type { TummyTimeLog } from '@/lib/types'

export default function TummyFormEdit({ entry }: { entry: TummyTimeLog }) {
  const router = useRouter()
  const [loggedAt, setLoggedAt] = useState(toLocalISOString(new Date(entry.logged_at)))
  const [notes, setNotes] = useState(entry.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/tummy', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: entry.id, logged_at: new Date(loggedAt).toISOString(), notes }),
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
        <label htmlFor="tummy-at" className="label">Date &amp; time</label>
        <input id="tummy-at" type="datetime-local" value={loggedAt}
          onChange={(e) => setLoggedAt(e.target.value)} className="input" />
      </div>

      <div>
        <label htmlFor="notes" className="label">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
        <input id="notes" type="text" value={notes}
          onChange={(e) => setNotes(e.target.value)} placeholder="How did she do?" className="input" />
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-3">
        <button type="button" onClick={() => router.back()} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" disabled={saving} className="btn-primary flex-1">
          {saving ? 'Saving…' : 'Save changes 💾'}
        </button>
      </div>
    </form>
  )
}
