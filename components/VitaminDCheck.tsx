'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'vitamind_check'

function getTodayCST(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' })
}

export default function VitaminDCheck() {
  const [checked, setChecked] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const { date, done } = JSON.parse(stored)
      if (date === getTodayCST()) {
        setChecked(done)
      } else {
        // New day — reset
        localStorage.removeItem(STORAGE_KEY)
      }
    }
    setMounted(true)
  }, [])

  function toggle() {
    const next = !checked
    setChecked(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: getTodayCST(), done: next }))
  }

  if (!mounted) return null

  return (
    <button
      onClick={toggle}
      className={`card p-4 w-full text-left flex items-center gap-3 transition-colors active:scale-95 transition-transform ${
        checked ? 'bg-yellow-50 border-yellow-200' : ''
      }`}
    >
      <span className="text-2xl">☀️</span>
      <div className="flex-1">
        <p className="text-xs text-gray-500">Vitamin D</p>
        <p className={`font-semibold text-sm ${checked ? 'text-yellow-600' : 'text-gray-800'}`}>
          {checked ? 'Given today ✓' : 'Not given yet'}
        </p>
      </div>
      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
        checked ? 'bg-yellow-400 border-yellow-400' : 'border-gray-300'
      }`}>
        {checked && <span className="text-white text-xs font-bold">✓</span>}
      </div>
    </button>
  )
}
