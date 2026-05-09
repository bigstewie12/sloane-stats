'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { TummyDayData } from '@/lib/types'

export default function TummyChart({ data }: { data: TummyDayData[] }) {
  return (
    <div className="card p-4">
      <h2 className="text-sm font-semibold text-gray-600 mb-3">⏱️ Tummy time — last 7 days</h2>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(v) => [`${v}`, 'Sessions']}
            contentStyle={{ borderRadius: '12px', border: '1px solid #fbcfe8', fontSize: '12px' }}
          />
          <Bar dataKey="occurrences" name="Sessions" fill="#fb7185" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
