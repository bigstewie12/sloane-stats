'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import type { FeedingDayData } from '@/lib/types'

export default function FeedingChart({ data }: { data: FeedingDayData[] }) {
  return (
    <div className="card p-4">
      <h2 className="text-sm font-semibold text-gray-600 mb-3">🍼 Feedings — last 7 days</h2>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ borderRadius: '12px', border: '1px solid #fbcfe8', fontSize: '12px' }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="bottleOz"
            name="Bottle oz 🍼"
            stroke="#a78bfa"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#a78bfa' }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="breastSessions"
            name="Breast sessions 🤱"
            stroke="#f9a8d4"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#f9a8d4' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
