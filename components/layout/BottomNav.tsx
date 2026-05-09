'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/dashboard', label: 'Home', icon: '📊' },
  { href: '/log/diaper', label: 'Diaper', icon: '🍑' },
  { href: '/log/feeding', label: 'Feeding', icon: '🍼' },
  { href: '/log/tummy', label: 'Tummy', icon: '⏱️' },
  { href: '/log/sleep', label: 'Sleep', icon: '🌙' },
  { href: '/fitcheck', label: 'Fit Check', icon: '👗' },
  { href: '/history', label: 'History', icon: '📋' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-pink-100 pb-safe">
      <div className="max-w-2xl mx-auto flex">
        {tabs.map((tab) => {
          const active = pathname === tab.href || (tab.href !== '/dashboard' && pathname.startsWith(tab.href))
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex-1 flex flex-col items-center gap-0.5 py-2 text-xs transition-colors',
                active ? 'text-pink-500 font-semibold' : 'text-gray-400'
              )}
            >
              <span className="text-xl leading-none">{tab.icon}</span>
              <span>{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
