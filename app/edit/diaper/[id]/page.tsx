import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PageShell from '@/components/layout/PageShell'
import DiaperFormEdit from '@/components/forms/DiaperFormEdit'

export default async function EditDiaperPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('diaper_logs').select('*').eq('id', id).single()
  if (!data) notFound()

  return (
    <PageShell>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Edit diaper change 🍑</h2>
        <DiaperFormEdit entry={data} />
      </div>
    </PageShell>
  )
}
