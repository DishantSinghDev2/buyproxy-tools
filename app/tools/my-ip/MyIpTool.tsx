'use client'

import { useEffect, useState } from 'react'

interface GeoData {
  clientIp: string
  status: string
  country?: string
  countryCode?: string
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
  return <span className="mr-1.5">{flag}</span>
}

function Badge({ label, value, color }: { label: string; value: boolean | undefined; color: string }) {
  if (value === undefined) return null
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-mono"
      style={value
        ? { color, background: `${color}18`, border: `1px solid ${color}30` }
        : { color: '#6b7280', background: '#1a1a1a', border: '1px solid #2a2a2a' }
      }
    >
      {value ? label : `Not ${label}`}
    </span>
  )
}

export default function MyIpTool() {
  const [data, setData] = useState<GeoData | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const r = await fetch('/api/my-ip')
      const d = await r.json()
      setData(d)
    } catch {
      setData({ clientIp: 'Error', status: 'fail', message: 'Failed to fetch IP data' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const copyIp = () => {
    if (!data?.clientIp) return
    navigator.clipboard.writeText(data.clientIp)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const fields = data && data.status === 'success' ? [
    { label: 'Country', value: data.country ? `${data.country}` : undefined, prefix: <FlagEmoji code={data.countryCode} /> },
    { label: 'Region', value: data.regionName },
    { label: 'City', value: data.city },
    { label: 'Postal Code', value: data.zip },
    { label: 'Coordinates', value: data.lat && data.lon ? `${data.lat.toFixed(4)}, ${data.lon.toFixed(4)}` : undefined },
    { label: 'Timezone', value: data.timezone },
    { label: 'ISP', value: data.isp },
    { label: 'Organization', value: data.org },
    { label: 'AS Number', value: data.as },
    { label: 'AS Name', value: data.asname },
  ] : []

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* IP Display */}
      <div className="flex flex-col items-center py-10 mb-6">
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-[#6b7280] font-mono">Detecting your IP…</p>
          </div>
        ) : (
          <>
            <p className="text-xs font-mono text-[#6b7280] mb-2 tracking-widest uppercase">Your Public IP Address</p>
            <div className="flex items-center gap-3">
              <span className="text-3xl md:text-5xl font-bold font-mono text-white tracking-tight">
                {data?.clientIp ?? '—'}
              </span>
              <button
                onClick={copyIp}
                className="p-2 rounded-lg border border-[#2a2a2a] text-[#6b7280] hover:text-white hover:border-[#444] transition-colors text-sm"
                title="Copy IP"
              >
                {copied ? '✓' : '⧉'}
              </button>
            </div>
            {data?.status === 'success' && (
              <div className="flex items-center gap-2 mt-3">
                <FlagEmoji code={data.countryCode} />
                <span className="text-sm text-[#9ca3af]">
                  {[data.city, data.regionName, data.country].filter(Boolean).join(', ')}
                </span>
              </div>
            )}
            {data?.status === 'success' && (
              <div className="flex items-center gap-2 mt-3 flex-wrap justify-center">
                <Badge label="Proxy/VPN" value={data.proxy} color="#f59e0b" />
                <Badge label="Hosting" value={data.hosting} color="#3b82f6" />
                <Badge label="Mobile" value={data.mobile} color="#22c55e" />
              </div>
            )}
          </>
        )}
      </div>

      {/* Details grid */}
      {!loading && data?.status === 'success' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {fields.filter(f => f.value).map(({ label, value, prefix }) => (
            <div key={label} className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
              <p className="text-xs text-[#6b7280] font-mono mb-1">{label}</p>
              <p className="text-sm text-white font-medium flex items-center">
                {prefix}{value}
              </p>
            </div>
          ))}
        </div>
      )}

      {!loading && data?.status === 'fail' && (
        <div className="p-4 rounded-xl border border-[#ef444430] bg-[#ef444408] text-center mb-6">
          <p className="text-sm text-[#ef4444]">{data.message ?? 'Failed to load IP data'}</p>
        </div>
      )}

      {/* Refresh */}
      <div className="flex justify-center">
        <button
          onClick={load}
          disabled={loading}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-[#2a2a2a] text-[#9ca3af] hover:text-white hover:border-[#444] transition-colors disabled:opacity-40"
        >
          {loading ? 'Checking…' : '↺ Refresh'}
        </button>
      </div>
    </div>
  )
}
