'use client'

import { useState } from 'react'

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
      style={{ color, background: `${color}18`, border: `1px solid ${color}30` }}>
      {label}
    </span>
  )
}

export default function IpLookupTool() {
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

  const FIELDS = result && result.status === 'success' ? [
    { label: 'IP / Host', value: result.query },
    { label: 'Country', value: result.country, prefix: <FlagEmoji code={result.countryCode} /> },
    { label: 'Region', value: result.regionName },
    { label: 'City', value: result.city },
    { label: 'Postal Code', value: result.zip },
    { label: 'Coordinates', value: result.lat != null && result.lon != null ? `${result.lat.toFixed(4)}, ${result.lon.toFixed(4)}` : undefined },
    { label: 'Timezone', value: result.timezone },
    { label: 'ISP', value: result.isp },
    { label: 'Organization', value: result.org },
    { label: 'AS Number', value: result.as },
    { label: 'AS Name', value: result.asname },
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
          placeholder="Enter IP address or domain — e.g. 1.1.1.1"
          className="flex-1 bg-[#111] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-sm text-white font-mono placeholder-[#3a3a3a] focus:outline-none focus:border-[#22c55e] transition-colors"
        />
        <button
          onClick={() => lookup()}
          disabled={loading || !query.trim()}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40"
          style={{ background: '#22c55e', color: '#000' }}
        >
          {loading ? '…' : 'Lookup'}
        </button>
      </div>

      {/* Examples */}
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <span className="text-xs text-[#6b7280] font-mono">Try:</span>
        {EXAMPLES.map(ip => (
          <button
            key={ip}
            onClick={() => { setQuery(ip); lookup(ip) }}
            className="text-xs font-mono text-[#22c55e] hover:underline"
          >
            {ip}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error */}
      {!loading && result?.status === 'fail' && (
        <div className="p-4 rounded-xl border border-[#ef444430] bg-[#ef444408]">
          <p className="text-sm text-[#ef4444]">{result.message ?? 'Lookup failed'}</p>
          {result.query && <p className="text-xs text-[#6b7280] mt-1 font-mono">Query: {result.query}</p>}
        </div>
      )}

      {/* Results */}
      {!loading && result?.status === 'success' && (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 rounded-xl border border-[#22c55e30] bg-[#22c55e08]">
            <span className="text-2xl"><FlagEmoji code={result.countryCode} /></span>
            <div>
              <p className="text-lg font-bold font-mono text-white">{result.query}</p>
              <p className="text-sm text-[#9ca3af]">{[result.city, result.regionName, result.country].filter(Boolean).join(', ')}</p>
            </div>
            <div className="ml-auto flex gap-2 flex-wrap">
              <Tag label="Proxy/VPN" active={!!result.proxy} color="#f59e0b" />
              <Tag label="Hosting" active={!!result.hosting} color="#3b82f6" />
              <Tag label="Mobile" active={!!result.mobile} color="#22c55e" />
            </div>
          </div>

          {/* Fields grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FIELDS.filter(f => f.value).map(({ label, value, prefix }) => (
              <div key={label} className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
                <p className="text-xs text-[#6b7280] font-mono mb-1">{label}</p>
                <p className="text-sm text-white font-medium flex items-center gap-1.5">{prefix}{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
