'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function FitCheckUpload({ onUploaded }: { onUploaded: () => void }) {
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [caption, setCaption] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) { setError('Please choose a photo first'); return }
    setUploading(true)
    setError('')

    const supabase = createClient()

    // Upload to Supabase Storage
    const ext = file.name.split('.').pop() ?? 'jpg'
    const path = `${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('fit-checks')
      .upload(path, file, { contentType: file.type, upsert: false })

    if (uploadError) {
      setUploading(false)
      setError(`Upload failed: ${uploadError.message}`)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('fit-checks').getPublicUrl(path)

    // Save to database
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const res = await fetch('/api/fitcheck', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        photo_url: publicUrl,
        caption: caption || null,
        local_date: today.toISOString(),
      }),
    })

    setUploading(false)

    if (!res.ok) {
      const d = await res.json()
      // Clean up uploaded file if DB insert failed
      await supabase.storage.from('fit-checks').remove([path])
      setError(d.error ?? 'Something went wrong')
      return
    }

    setPreview(null)
    setFile(null)
    setCaption('')
    if (inputRef.current) inputRef.current.value = ''
    onUploaded()
  }

  return (
    <div className="card p-4 space-y-4">
      <p className="font-semibold text-gray-700 text-sm">Today&apos;s fit check 👗</p>

      {!preview ? (
        <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-pink-200 rounded-2xl p-8 cursor-pointer hover:bg-pink-50 transition-colors">
          <span className="text-4xl">📸</span>
          <span className="text-sm text-gray-500">Tap to take or choose a photo</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      ) : (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Preview" className="w-full rounded-2xl object-cover max-h-80" />
          <button
            type="button"
            onClick={() => { setPreview(null); setFile(null) }}
            className="text-xs text-gray-400 hover:text-red-400"
          >
            ✕ Remove photo
          </button>
        </div>
      )}

      {preview && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Add a caption… (optional)"
            maxLength={200}
            className="input"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={uploading} className="btn-primary w-full">
            {uploading ? 'Posting…' : 'Post fit check ✨'}
          </button>
        </form>
      )}

      {error && !preview && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  )
}
