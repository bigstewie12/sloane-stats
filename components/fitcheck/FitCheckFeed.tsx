'use client'

import { useState, useEffect, useCallback } from 'react'
import FitCheckUpload from './FitCheckUpload'

interface FitCheck {
  id: string
  photo_url: string
  caption: string | null
  hearts: number
  logged_at: string
}

function localDateLabel(isoString: string): string {
  return new Date(isoString).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  })
}

function isToday(isoString: string): boolean {
  const d = new Date(isoString)
  const now = new Date()
  return d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
}

export default function FitCheckFeed() {
  const [fitChecks, setFitChecks] = useState<FitCheck[]>([])
  const [loading, setLoading] = useState(true)
  const [heartedIds, setHeartedIds] = useState<Set<string>>(new Set())

  const load = useCallback(async () => {
    const res = await fetch('/api/fitcheck')
    const data = await res.json()
    setFitChecks(data)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleHeart(id: string) {
    if (heartedIds.has(id)) return
    setHeartedIds((prev) => new Set([...prev, id]))
    setFitChecks((prev) =>
      prev.map((fc) => fc.id === id ? { ...fc, hearts: fc.hearts + 1 } : fc)
    )
    await fetch('/api/fitcheck/react', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
  }

  const hasPostToday = fitChecks.some((fc) => isToday(fc.logged_at))

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-pink-300 text-4xl animate-pulse">🌸</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Upload — only show if no post today */}
      {!hasPostToday && <FitCheckUpload onUploaded={load} />}

      {hasPostToday && (
        <div className="card p-4 text-center text-sm text-gray-500">
          ✨ Today&apos;s fit check is posted! Come back tomorrow.
        </div>
      )}

      {/* Feed */}
      {fitChecks.length === 0 && (
        <div className="card p-8 text-center text-gray-400">
          <div className="text-4xl mb-2">👗</div>
          <p>No fit checks yet — post Sloane&apos;s first outfit!</p>
        </div>
      )}

      {fitChecks.map((fc) => (
        <div key={fc.id} className="card overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fc.photo_url}
            alt={fc.caption ?? "Sloane's outfit"}
            className="w-full object-cover max-h-[480px]"
          />
          <div className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                {fc.caption && (
                  <p className="text-gray-800 font-medium text-sm">{fc.caption}</p>
                )}
                <p className="text-xs text-gray-400 mt-0.5">{localDateLabel(fc.logged_at)}</p>
              </div>
              <button
                onClick={() => handleHeart(fc.id)}
                disabled={heartedIds.has(fc.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border transition-all text-sm font-medium ${
                  heartedIds.has(fc.id)
                    ? 'border-pink-300 bg-pink-50 text-pink-500'
                    : 'border-gray-200 hover:border-pink-300 hover:bg-pink-50 text-gray-500 hover:text-pink-500'
                }`}
              >
                <span>{heartedIds.has(fc.id) ? '❤️' : '🤍'}</span>
                <span>{fc.hearts}</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
