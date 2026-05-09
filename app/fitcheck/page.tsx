import PageShell from '@/components/layout/PageShell'
import FitCheckFeed from '@/components/fitcheck/FitCheckFeed'

export default function FitCheckPage() {
  return (
    <PageShell>
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Fit Check 👗</h2>
          <p className="text-sm text-gray-500 mt-0.5">One outfit photo per day</p>
        </div>
        <FitCheckFeed />
      </div>
    </PageShell>
  )
}
