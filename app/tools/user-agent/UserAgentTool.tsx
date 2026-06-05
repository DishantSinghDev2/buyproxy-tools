'use client'

import { useEffect, useState } from 'react'

interface ParsedUA {
  browser: string
  engine: string
  version?: string
  os: string
  device: string
  isBot: boolean
}

interface UAData {
  ua: string
  parsed: ParsedUA
  headers: Record<string, string>
}

function InfoRow({ label, value }: { label: string; value: string | boolean | undefined }) {
  if (value === undefined) return null
  const display = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value
  const color = typeof value === 'boolean' ? (value ? '#f59e0b' : '#22c55e') : undefined
  return (
    <div className="flex items-start gap-3 py-3 border-b border-[#111] last:border-0">
      <span className="text-xs font-mono text-[#6b7280] w-32 flex-shrink-0 pt-0.5">{label}</span>
      <span className="text-sm font-mono break-all" style={{ color: color ?? '#e5e7eb' }}>{display}</span>
    </div>
  )
}

export default function UserAgentTool() {
  const [data, setData] = useState<UAData | null>(null)
  const [loading, setLoading] = useState(true)
  const [customUA, setCustomUA] = useState('')
  const [customParsed, setCustomParsed] = useState<ParsedUA | null>(null)
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState<'browser' | 'headers'>('browser')

  useEffect(() => {
    fetch('/api/user-agent')
      .then(r => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  const parseCustom = async () => {
    if (!customUA.trim()) return
    try {
      const r = await fetch('/api/user-agent', {
        headers: { 'X-Custom-UA': customUA },
      })
      const d = await r.json() as UAData
      setCustomParsed(d.parsed)
    } catch { /* ignore */ }
  }

  const copyUA = () => {
    if (!data?.ua) return
    navigator.clipboard.writeText(data.ua)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const parsed = data?.parsed

  return (
    <div className="w-full max-w-3xl mx-auto">
      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && data && (
        <>
          {/* UA string */}
          <div className="mb-6 p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-mono text-[#6b7280] uppercase tracking-wider">Your User Agent String</p>
              <button
                onClick={copyUA}
                className="text-xs px-2 py-0.5 rounded border border-[#2a2a2a] text-[#6b7280] hover:text-white hover:border-[#444] transition-colors"
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs font-mono text-[#22c55e] break-all leading-relaxed">{data.ua || '(empty)'}</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-4 bg-[#1a1a1a] rounded-lg p-1 w-fit">
            {(['browser', 'headers'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize"
                style={tab === t
                  ? { background: '#22c55e', color: '#000' }
                  : { color: '#9ca3af' }
                }
              >
                {t === 'browser' ? 'Parsed Info' : 'Raw Headers'}
              </button>
            ))}
          </div>

          {tab === 'browser' && parsed && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] px-4 mb-6">
              <InfoRow label="Browser" value={parsed.browser} />
              <InfoRow label="Version" value={parsed.version} />
              <InfoRow label="Engine" value={parsed.engine} />
              <InfoRow label="OS" value={parsed.os} />
              <InfoRow label="Device" value={parsed.device} />
              <InfoRow label="Bot / Crawler" value={parsed.isBot} />
            </div>
          )}

          {tab === 'headers' && (
            <div className="rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] px-4 mb-6">
              {Object.entries(data.headers).map(([k, v]) => (
                <div key={k} className="flex items-start gap-3 py-3 border-b border-[#111] last:border-0">
                  <span className="text-xs font-mono text-[#6b7280] w-48 flex-shrink-0 pt-0.5 break-all">{k}</span>
                  <span className="text-xs font-mono text-[#e5e7eb] break-all leading-relaxed">{v}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Custom UA parser */}
      <div className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
        <p className="text-xs font-mono text-[#6b7280] mb-2 uppercase tracking-wider">Parse a Custom User Agent</p>
        <div className="flex gap-2 mb-3">
          <input
            value={customUA}
            onChange={e => setCustomUA(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') parseCustom() }}
            placeholder="Paste any user agent string here…"
            className="flex-1 bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-[#3a3a3a] focus:outline-none focus:border-[#22c55e] transition-colors"
          />
          <button
            onClick={parseCustom}
            disabled={!customUA.trim()}
            className="px-4 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40"
            style={{ background: '#22c55e', color: '#000' }}
          >
            Parse
          </button>
        </div>
        {customParsed && (
          <div className="space-y-1.5 mt-3">
            {[
              ['Browser', customParsed.browser],
              ['Version', customParsed.version ?? '—'],
              ['Engine', customParsed.engine],
              ['OS', customParsed.os],
              ['Device', customParsed.device],
              ['Bot', customParsed.isBot ? 'Yes' : 'No'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center gap-3 text-xs font-mono">
                <span className="text-[#6b7280] w-20 flex-shrink-0">{k}</span>
                <span className="text-[#e5e7eb]">{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
