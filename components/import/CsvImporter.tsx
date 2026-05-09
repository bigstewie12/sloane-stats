'use client'

import { useState, useRef } from 'react'
import { parseCsvFile, normalizeDiaperRow, normalizeFeedingRow, type ParsedRow } from '@/lib/csv-parser'

type ImportType = 'diaper' | 'feeding'

const DIAPER_FIELDS = ['logged_at', 'type', 'notes']
const FEEDING_FIELDS = ['logged_at', 'feeding_type', 'left_minutes', 'right_minutes', 'ounces', 'milk_type', 'notes']

export default function CsvImporter() {
  const [importType, setImportType] = useState<ImportType>('diaper')
  const [rows, setRows] = useState<ParsedRow[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [step, setStep] = useState<'upload' | 'map' | 'preview' | 'done'>('upload')
  const [result, setResult] = useState<{ inserted: number; errors: string[] } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const fields = importType === 'diaper' ? DIAPER_FIELDS : FEEDING_FIELDS

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const parsed = await parseCsvFile(file)
      if (parsed.length === 0) { setError('File is empty'); return }
      setRows(parsed)
      setHeaders(Object.keys(parsed[0]))
      // Auto-map fields with matching names
      const autoMap: Record<string, string> = {}
      for (const field of fields) {
        const match = Object.keys(parsed[0]).find(
          (h) => h.toLowerCase().replace(/[^a-z_]/g, '') === field
        )
        autoMap[field] = match ?? ''
      }
      setMapping(autoMap)
      setStep('map')
    } catch {
      setError('Could not parse file. Make sure it is a valid CSV.')
    }
  }

  function handleProceedToPreview() {
    if (!mapping['logged_at'] || !mapping[importType === 'diaper' ? 'type' : 'feeding_type']) {
      setError('You must map the required fields (logged_at and type/feeding_type).')
      return
    }
    setError('')
    setStep('preview')
  }

  async function handleImport() {
    setLoading(true)
    setError('')
    const importRows = rows
      .map((row) =>
        importType === 'diaper'
          ? normalizeDiaperRow(row, mapping)
            ? { table: 'diaper_logs' as const, data: normalizeDiaperRow(row, mapping)! }
            : null
          : normalizeFeedingRow(row, mapping)
            ? { table: 'feeding_logs' as const, data: normalizeFeedingRow(row, mapping)! }
            : null
      )
      .filter(Boolean)

    if (importRows.length === 0) {
      setError('No valid rows to import. Check your column mapping.')
      setLoading(false)
      return
    }

    const res = await fetch('/api/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: importRows }),
    })
    setLoading(false)
    const data = await res.json()
    if (!res.ok) { setError(data.error ?? 'Import failed'); return }
    setResult(data)
    setStep('done')
  }

  function reset() {
    setRows([])
    setHeaders([])
    setMapping({})
    setStep('upload')
    setResult(null)
    setError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="space-y-5">
      {/* Type selector */}
      <div className="card p-4 space-y-3">
        <label className="label">What are you importing?</label>
        <div className="grid grid-cols-2 gap-2">
          {(['diaper', 'feeding'] as ImportType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setImportType(t); reset() }}
              className={`py-3 rounded-xl border-2 text-sm font-medium transition-all capitalize ${
                importType === t
                  ? 'border-pink-400 bg-pink-50 text-pink-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-pink-200'
              }`}
            >
              {t === 'diaper' ? '🍑 Diapers' : '🍼 Feedings'}
            </button>
          ))}
        </div>
      </div>

      {/* Download templates */}
      <div className="card p-4 space-y-2">
        <p className="text-sm font-medium text-gray-700">Download template</p>
        <p className="text-xs text-gray-500">
          Fill in the CSV template with your existing data, then upload it below.
        </p>
        <a
          href={`/templates/${importType}_import_template.csv`}
          download
          className="btn-secondary text-sm py-2 px-4 inline-block"
        >
          ⬇️ Download {importType} template
        </a>
      </div>

      {/* Upload step */}
      {step === 'upload' && (
        <div className="card p-4 space-y-3">
          <label className="label">Upload your CSV file</label>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            onChange={handleFile}
            className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-pink-100 file:text-pink-700 hover:file:bg-pink-200 cursor-pointer"
          />
        </div>
      )}

      {/* Column mapping step */}
      {step === 'map' && (
        <div className="card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">Map columns</p>
            <span className="text-xs text-gray-400">{rows.length} rows found</span>
          </div>
          <p className="text-xs text-gray-500">Match your CSV columns to the app fields.</p>
          {fields.map((field) => (
            <div key={field}>
              <label className="label capitalize">{field.replace(/_/g, ' ')}
                {['logged_at', importType === 'diaper' ? 'type' : 'feeding_type'].includes(field) && (
                  <span className="text-red-400 ml-1">*</span>
                )}
              </label>
              <div className="relative">
                <select
                  value={mapping[field] ?? ''}
                  onChange={(e) => setMapping((m) => ({ ...m, [field]: e.target.value }))}
                  className="select pr-10"
                >
                  <option value="">— skip —</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">▾</span>
              </div>
            </div>
          ))}
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={reset} className="btn-secondary flex-1">Back</button>
            <button type="button" onClick={handleProceedToPreview} className="btn-primary flex-1">
              Preview →
            </button>
          </div>
        </div>
      )}

      {/* Preview step */}
      {step === 'preview' && (
        <div className="card p-4 space-y-4">
          <p className="text-sm font-semibold text-gray-700">Preview (first 5 rows)</p>
          <div className="overflow-x-auto">
            <table className="text-xs w-full">
              <thead>
                <tr className="bg-pink-50">
                  {fields.filter((f) => mapping[f]).map((f) => (
                    <th key={f} className="px-2 py-1 text-left text-gray-600 capitalize">
                      {f.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-t border-pink-50">
                    {fields.filter((f) => mapping[f]).map((f) => (
                      <td key={f} className="px-2 py-1 text-gray-700">{row[mapping[f]] ?? '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500">{rows.length} total rows will be imported.</p>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep('map')} className="btn-secondary flex-1">Back</button>
            <button type="button" onClick={handleImport} disabled={loading} className="btn-primary flex-1">
              {loading ? 'Importing…' : `Import ${rows.length} rows`}
            </button>
          </div>
        </div>
      )}

      {/* Done step */}
      {step === 'done' && result && (
        <div className="card p-6 text-center space-y-3">
          <div className="text-5xl">{result.errors.length === 0 ? '🎉' : '⚠️'}</div>
          <p className="font-semibold text-gray-800">Import complete!</p>
          <p className="text-gray-600 text-sm">{result.inserted} rows inserted.</p>
          {result.errors.length > 0 && (
            <div className="text-left bg-red-50 rounded-xl p-3 space-y-1">
              <p className="text-xs font-semibold text-red-600">Errors:</p>
              {result.errors.map((e, i) => (
                <p key={i} className="text-xs text-red-500">{e}</p>
              ))}
            </div>
          )}
          <button type="button" onClick={reset} className="btn-primary w-full">
            Import more
          </button>
        </div>
      )}
    </div>
  )
}
