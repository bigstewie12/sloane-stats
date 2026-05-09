import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PageShell from '@/components/layout/PageShell'
import FeedingFormEdit from '@/components/forms/FeedingFormEdit'

export default async function EditFeedingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('feeding_logs').select('*').eq('id', id).single()
  if (!data) notFound()

  return (
    <PageShell>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Edit feeding 🍼</h2>
        <FeedingFormEdit entry={data} />
      </div>
    </PageShell>
  )
}
