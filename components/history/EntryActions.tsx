'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface EntryActionsProps {
  id: string
  kind: 'diaper' | 'feeding' | 'tummy'
}

const API_MAP = {
  diaper: '/api/diaper',
  feeding: '/api/feeding',
  tummy: '/api/tummy',
}

const EDIT_MAP = {
  diaper: '/edit/diaper',
  feeding: '/edit/feeding',
  tummy: '/edit/tummy',
}

export default function EntryActions({ id, kind }: EntryActionsProps) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    await fetch(`${API_MAP[kind]}?id=${id}`, { method: 'DELETE' })
    router.refresh()
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Delete?</span>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-xs font-semibold text-red-500 hover:text-red-600"
        >
          {deleting ? '…' : 'Yes'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="text-xs text-gray-400 hover:text-gray-600"
        >
          No
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => router.push(`${EDIT_MAP[kind]}/${id}`)}
        className="text-xs text-pink-500 hover:text-pink-600 font-medium"
      >
        Edit
      </button>
      <button
        onClick={() => setConfirming(true)}
        className="text-xs text-gray-400 hover:text-red-500"
      >
        Delete
      </button>
    </div>
  )
}
