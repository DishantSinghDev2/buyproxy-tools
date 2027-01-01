'use client'

import { useEffect, useState } from 'react'
import { USER_AGENT, type UserAgentStrings } from '../../i18n/tool-strings'
import { getJson } from '../../lib/early'

interface ParsedUA {
  browser: string
  engine: string
  version?: string
  os: string
  device: string
  isBot: boolean
}

export interface UAData {
  ua: string
  parsed: ParsedUA
  headers: Record<string, string>
}

function InfoRow({ label, value, t }: { label: string; value: string | boolean | undefined; t: UserAgentStrings }) {
  if (value === undefined) return null
  const display = typeof value === 'boolean' ? (value ? t.yes : t.no) : localValue(t, value)
  const color = typeof value === 'boolean' ? (value ? 'var(--warn)' : 'var(--ok)') : undefined
  return (
    <div className="flex items-start gap-3 py-3 border-b border-line last:border-0">
      <span className="text-xs font-mono text-ink-3 w-32 flex-shrink-0 pt-0.5">{label}</span>
      <span className="text-sm font-mono break-all" style={{ color: color ?? 'var(--ink)' }}>{display}</span>
    </div>
  )
}

/** The API answers in English; a few of its fixed values ("Unknown", "Desktop") have translations. */
function localValue(t: UserAgentStrings, value: string): string {
  return (t.values as Record<string, string>)[value] ?? value
}

/** `initial` is the visitor's own result, read by the server from the page request, so it is in the HTML. */
export default function UserAgentTool({ t = USER_AGENT, initial }: { t?: UserAgentStrings; initial?: UAData }) {
  const [data, setData] = useState<UAData | null>(initial ?? null)
  const [loading, setLoading] = useState(!initial)
  const [customUA, setCustomUA] = useState('')
  const [customParsed, setCustomParsed] = useState<ParsedUA | null>(null)
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState<'browser' | 'headers'>('browser')

  useEffect(() => {
    if (initial) return
    getJson<UAData>('/api/user-agent')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [initial])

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
      {/* Empty boxes the size of the result, so the page doesn't move when it arrives */}
      {loading && (
        <div>
          <div className="h-[138px] sm:h-[98px] mb-6 rounded-xl border border-line bg-muted" aria-hidden="true" />
          <div className="h-[40px] w-60 mb-4 rounded-lg bg-subtle" aria-hidden="true" />
          <div className="h-[272px] mb-6 rounded-xl border border-line bg-muted flex justify-center items-start py-10">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      )}

      {!loading && data && (
        <>
          {/* UA string */}
          <div className="mb-6 p-4 rounded-xl border border-line bg-muted">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-mono text-ink-3 uppercase tracking-wider">{t.yours}</p>
              <button
                onClick={copyUA}
                className="text-xs px-2 py-0.5 rounded border border-line-strong text-ink-3 hover:text-ink hover:border-ink-4 transition-colors"
              >
                {copied ? `✓ ${t.copied}` : t.copy}
              </button>
            </div>
            <p className="text-xs font-mono text-brand-ink break-all leading-relaxed">{data.ua || t.empty}</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-4 bg-subtle rounded-lg p-1 w-fit">
            {(['browser', 'headers'] as const).map(id => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
                style={tab === id
                  ? { background: 'var(--btn)', color: 'var(--btn-ink)' }
                  : { color: 'var(--ink-2)' }
                }
              >
                {id === 'browser' ? t.parsedTab : t.rawTab}
              </button>
            ))}
          </div>

          {tab === 'browser' && parsed && (
            <div className="rounded-xl border border-line bg-muted px-4 mb-6">
              <InfoRow t={t} label={t.browser} value={parsed.browser} />
              <InfoRow t={t} label={t.version} value={parsed.version} />
              <InfoRow t={t} label={t.engine} value={parsed.engine} />
              <InfoRow t={t} label={t.os} value={parsed.os} />
              <InfoRow t={t} label={t.device} value={parsed.device} />
              <InfoRow t={t} label={t.botCrawler} value={parsed.isBot} />
            </div>
          )}

          {tab === 'headers' && (
            <div className="rounded-xl border border-line bg-muted px-4 mb-6">
              {Object.entries(data.headers).map(([k, v]) => (
                <div key={k} className="flex items-start gap-3 py-3 border-b border-line last:border-0">
                  <span className="text-xs font-mono text-ink-3 w-48 flex-shrink-0 pt-0.5 break-all">{k}</span>
                  <span className="text-xs font-mono text-ink break-all leading-relaxed">{v}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Custom UA parser */}
      <div className="p-4 rounded-xl border border-line bg-muted">
        <p className="text-xs font-mono text-ink-3 mb-2 uppercase tracking-wider">{t.customHeading}</p>
        <div className="flex gap-2 mb-3">
          <input
            value={customUA}
            onChange={e => setCustomUA(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') parseCustom() }}
            placeholder={t.customPlaceholder}
            className="flex-1 bg-background border border-line-strong rounded-lg px-3 py-2 text-xs font-mono text-ink placeholder-ink-4 focus:outline-none focus:border-brand transition-colors"
          />
          <button
            onClick={parseCustom}
            disabled={!customUA.trim()}
            className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40"
          >
            {t.parse}
          </button>
        </div>
        {customParsed && (
          <div className="space-y-1.5 mt-3">
            {[
              [t.browser, localValue(t, customParsed.browser)],
              [t.version, customParsed.version ?? '—'],
              [t.engine, localValue(t, customParsed.engine)],
              [t.os, localValue(t, customParsed.os)],
              [t.device, localValue(t, customParsed.device)],
              [t.bot, customParsed.isBot ? t.yes : t.no],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center gap-3 text-xs font-mono">
                <span className="text-ink-3 w-20 flex-shrink-0">{k}</span>
                <span className="text-ink">{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
