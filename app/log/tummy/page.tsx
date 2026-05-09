import PageShell from '@/components/layout/PageShell'
import TummyTimeForm from '@/components/forms/TummyTimeForm'

export default function TummyLogPage() {
  return (
    <PageShell>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Log tummy time ⏱️</h2>
        <TummyTimeForm />
      </div>
    </PageShell>
  )
}
