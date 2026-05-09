import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PageShell from '@/components/layout/PageShell'
import TummyFormEdit from '@/components/forms/TummyFormEdit'

export default async function EditTummyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('tummy_time_logs').select('*').eq('id', id).single()
  if (!data) notFound()

  return (
    <PageShell>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Edit tummy time ⏱️</h2>
        <TummyFormEdit entry={data} />
      </div>
    </PageShell>
  )
}
