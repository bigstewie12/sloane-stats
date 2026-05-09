import PageShell from '@/components/layout/PageShell'
import CsvImporter from '@/components/import/CsvImporter'

export default function ImportPage() {
  return (
    <PageShell>
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Import data 📥</h2>
          <p className="text-sm text-gray-500 mt-1">
            Upload a CSV to bulk-import your existing records.
          </p>
        </div>
        <CsvImporter />
      </div>
    </PageShell>
  )
}
