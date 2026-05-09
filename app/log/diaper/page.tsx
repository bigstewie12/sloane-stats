import PageShell from '@/components/layout/PageShell'
import DiaperForm from '@/components/forms/DiaperForm'

export default function DiaperLogPage() {
  return (
    <PageShell>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Log diaper change 🍑</h2>
        <DiaperForm />
      </div>
    </PageShell>
  )
}
