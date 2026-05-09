'use client'

import { useEffect, useState } from 'react'

function fmt(isoString: string, includeDate: boolean) {
  const d = new Date(isoString)
  if (includeDate) {
    return d.toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    })
  }
  return d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

export default function ClientDate({
  isoString,
  includeDate = true,
}: {
  isoString: string
  includeDate?: boolean
}) {
  const [display, setDisplay] = useState('')

  useEffect(() => {
    setDisplay(fmt(isoString, includeDate))
  }, [isoString, includeDate])

  // Render nothing on the server, formatted local time on the client
  return <span suppressHydrationWarning>{display || ''}</span>
}
