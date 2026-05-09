'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function Header() {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-pink-100">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌸</span>
          <h1 className="font-script text-3xl text-pink-500 leading-none">Sloane Stats</h1>
        </div>
        <button
          onClick={handleSignOut}
          className="text-xs text-gray-400 hover:text-pink-400 transition-colors"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}
