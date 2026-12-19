'use client'

import { useState } from 'react'
import { IP_LOOKUP, countryName, fill, localizeError, type ErrorStrings, type IpLookupStrings } from '../../i18n/tool-strings'
import { chipStyle } from '../../lib/tint'

interface GeoResult {
  status: string
  query?: string
  country?: string
  countryCode?: string
  region?: string
  regionName?: string
  city?: string
  zip?: string
  lat?: number
  lon?: number
  timezone?: string
  isp?: string
  org?: string
  as?: string
  asname?: string
  mobile?: boolean
  proxy?: boolean
  hosting?: boolean
  message?: string
}

function FlagEmoji({ code }: { code?: string }) {
  if (!code || code.length !== 2) return null
  const flag = [...code.toUpperCase()].map(c => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65)).join('')
  return <span>{flag}</span>
}

function Tag({ label, active, color }: { label: string; active: boolean; color: string }) {
  if (!active) return null
  return (
    <span className="text-xs px-2 py-0.5 rounded-full font-mono"
      style={chipStyle(color)}>
      {label}
    </span>
  )
}

export default function IpLookupTool({ t = IP_LOOKUP, errors, lang }: { t?: IpLookupStrings; errors?: ErrorStrings; lang?: string }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GeoResult | null>(null)

  const lookup = async (q?: string) => {
    const target = (q ?? query).trim()
    if (!target) return
    setLoading(true)
    setResult(null)
    try {
      const r = await fetch(`/api/ip-lookup?ip=${encodeURIComponent(target)}`)
      const d = await r.json()
      setResult(d)
    } catch {
      setResult({ status: 'fail', message: 'Request failed' })
    } finally {
      setLoading(false)
    }
  }

  const country = countryName(lang, result?.countryCode, result?.country)

  const FIELDS = result && result.status === 'success' ? [
    { label: t.fields.host, value: result.query },
    { label: t.fields.country, value: country, prefix: <FlagEmoji code={result.countryCode} /> },
    { label: t.fields.region, value: result.regionName },
    { label: t.fields.city, value: result.city },
    { label: t.fields.postalCode, value: result.zip },
    { label: t.fields.coordinates, value: result.lat != null && result.lon != null ? `${result.lat.toFixed(4)}, ${result.lon.toFixed(4)}` : undefined },
    { label: t.fields.timezone, value: result.timezone },
    { label: t.fields.isp, value: result.isp },
    { label: t.fields.organization, value: result.org },
    { label: t.fields.asNumber, value: result.as },
    { label: t.fields.asName, value: result.asname },
  ] : []

  const EXAMPLES = ['1.1.1.1', '8.8.8.8', '104.16.0.1', '185.220.101.1']

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Input */}
      <div className="flex gap-2 mb-4">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') lookup() }}
          placeholder={t.placeholder}
          className={`flex-1 ${lang ? 'min-w-0 ' : ''}bg-background border border-line-strong rounded-lg px-4 py-2.5 text-sm text-ink font-mono placeholder-ink-4 focus:outline-none focus:border-brand transition-colors`}
        />
        <button
          onClick={() => lookup()}
          disabled={loading || !query.trim()}
          className="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40"
        >
          {loading ? '…' : t.button}
        </button>
      </div>

      {/* Examples */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <span className="text-xs text-ink-3 font-mono">{t.examples}</span>
        {EXAMPLES.map(ip => (
          <button
            key={ip}
            onClick={() => { setQuery(ip); lookup(ip) }}
            className="text-xs font-mono text-brand-ink hover:underline"
          >
            {ip}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error */}
      {!loading && result?.status === 'fail' && (
        <div className="p-4 rounded-xl border border-bad/30 bg-bad/5">
          <p className="text-sm text-bad">{localizeError(errors, result.message).error ?? t.failed}</p>
          {result.query && <p className="text-xs text-ink-3 mt-1 font-mono">{fill(t.query, { query: result.query })}</p>}
        </div>
      )}

      {/* Results */}
      {!loading && result?.status === 'success' && (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 rounded-xl border border-ok/30 bg-ok/5">
            <span className="text-2xl"><FlagEmoji code={result.countryCode} /></span>
            <div>
              <p className="text-lg font-bold font-mono text-ink">{result.query}</p>
              <p className="text-sm text-ink-2">{[result.city, result.regionName, country].filter(Boolean).join(', ')}</p>
            </div>
            <div className="ms-auto flex gap-2 flex-wrap">
              <Tag label={t.badges.proxy} active={!!result.proxy} color="var(--warn)" />
              <Tag label={t.badges.hosting} active={!!result.hosting} color="var(--brand-ink)" />
              <Tag label={t.badges.mobile} active={!!result.mobile} color="var(--ok)" />
            </div>
          </div>

          {/* Fields grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FIELDS.filter(f => f.value).map(({ label, value, prefix }) => (
              <div key={label} className="p-4 rounded-xl border border-line bg-muted">
                <p className="text-xs text-ink-3 font-mono mb-1">{label}</p>
                <p className="text-sm text-ink font-medium flex items-center gap-1.5">{prefix}{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
