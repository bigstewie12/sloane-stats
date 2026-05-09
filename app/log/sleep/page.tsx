import PageShell from '@/components/layout/PageShell'
import SleepForm from '@/components/forms/SleepForm'

export default function SleepLogPage() {
  return (
    <PageShell>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Log sleep 🌙</h2>
        <p className="text-sm text-gray-500">
          Log in real time as the night unfolds, or fill it all in the next morning.
        </p>
        <SleepForm />
      </div>
    </PageShell>
  )
}
