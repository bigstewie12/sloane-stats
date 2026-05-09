import PageShell from '@/components/layout/PageShell'
import FeedingForm from '@/components/forms/FeedingForm'

export default function FeedingLogPage() {
  return (
    <PageShell>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Log feeding 🍼</h2>
        <FeedingForm />
      </div>
    </PageShell>
  )
}
