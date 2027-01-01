'use client'

import { useState } from 'react'
import { BLACKLIST, fill, type BlacklistStrings } from '../../i18n/tool-strings'
import { DNSBLS, type DnsblResult, type DnsblStatus } from '../../lib/dnsbl'
import { chipStyle } from '../../lib/tint'

interface Answer {
  ip?: string
  host?: string
  results?: DnsblResult[]
  error?: keyof BlacklistStrings['errors']
}

const COLOR: Record<DnsblStatus, string> = { listed: 'var(--bad)', clean: 'var(--ok)', unknown: 'var(--warn)' }
const ORDER: Record<DnsblStatus, number> = { listed: 0, unknown: 1, clean: 2 }
const EXAMPLES = ['8.8.8.8', '1.1.1.1', 'gmail.com']

export default function BlacklistCheckerTool({ t = BLACKLIST }: { t?: BlacklistStrings }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [answer, setAnswer] = useState<Answer | null>(null)

  const check = async (q: string | null) => {
    setLoading(true)
    setAnswer(null)
    try {
      const url = q === null ? '/api/blacklist-check?self=1' : `/api/blacklist-check?q=${encodeURIComponent(q.trim())}`
      const r = await fetch(url)
      const d = (await r.json()) as Answer
      setAnswer(d.error && !(d.error in t.errors) ? { error: 'failed' } : d)
      if (q === null && d.ip) setQuery(d.ip)
    } catch {
      setAnswer({ error: 'failed' })
    } finally {
      setLoading(false)
    }
  }

  const results = answer?.results ?? []
  const listed = results.filter(r => r.status === 'listed').length
  const unknown = results.filter(r => r.status === 'unknown').length
  const answered = results.length - unknown
  const sorted = [...results].sort((a, b) => ORDER[a.status] - ORDER[b.status])

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form
        className="flex gap-2 mb-3"
        onSubmit={e => { e.preventDefault(); if (query.trim()) check(query) }}
      >
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t.placeholder}
          spellCheck={false}
          autoComplete="off"
          dir="ltr"
          className="flex-1 min-w-0 bg-background border border-line-strong rounded-lg px-4 py-2.5 text-sm text-ink font-mono placeholder-ink-4 focus:outline-none focus:border-brand transition-colors"
        />
        <button type="submit" disabled={loading || !query.trim()} className="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40">
          {loading ? '…' : t.button}
        </button>
      </form>
      <div className="flex items-center gap-3 flex-wrap mb-6">
        <button type="button" onClick={() => check(null)} disabled={loading} className="text-xs font-semibold text-brand-ink hover:underline disabled:opacity-40">
          {t.useMyIp}
        </button>
        <span className="text-ink-4">·</span>
        {EXAMPLES.map(x => (
          <button key={x} type="button" onClick={() => { setQuery(x); check(x) }} disabled={loading} className="text-xs font-mono text-brand-ink hover:underline disabled:opacity-40">
            {x}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-3 py-10 text-sm text-ink-3">
          <div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          {fill(t.checking, { count: DNSBLS.length })}
        </div>
      )}

      {!loading && answer?.error && (
        <div className="p-4 rounded-xl border border-bad/30 bg-bad/5 text-sm text-bad">{t.errors[answer.error]}</div>
      )}

      {!loading && answer?.results && (
        <div className="space-y-4">
          <div
            className="p-4 rounded-xl border"
            style={{ borderColor: `color-mix(in srgb, ${listed ? 'var(--bad)' : 'var(--ok)'} 30%, transparent)`, background: `color-mix(in srgb, ${listed ? 'var(--bad)' : 'var(--ok)'} 5%, transparent)` }}
          >
            <p className="text-lg font-bold font-mono text-ink" dir="ltr">{answer.ip}</p>
            {answer.host && <p className="text-xs text-ink-3 font-mono mb-1">{fill(t.resolved, { host: answer.host, ip: answer.ip ?? '' })}</p>}
            <p className="text-sm font-semibold" style={{ color: listed ? 'var(--bad)' : 'var(--ok)' }}>
              {listed ? fill(t.summaryListed, { listed, count: answered }) : fill(t.summaryClean, { count: answered })}
            </p>
            {unknown > 0 && <p className="text-xs text-ink-3 mt-0.5">{fill(t.summaryUnknown, { count: unknown })}</p>}
          </div>

          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm text-start">
              <thead className="bg-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start">{t.columns.list}</th>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start hidden sm:table-cell">{t.columns.lists}</th>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-end">{t.columns.result}</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(r => {
                  const list = DNSBLS.find(l => l.id === r.id)
                  if (!list) return null
                  const href = list.url.replace('{ip}', encodeURIComponent(answer.ip ?? ''))
                  return (
                    <tr key={r.id} className="border-t border-line align-top">
                      <td className="px-3 py-2.5">
                        <a href={href} target="_blank" rel="noopener nofollow" className="text-sm font-medium text-ink hover:text-brand-ink hover:underline">{list.name}</a>
                        <p className="text-[11px] font-mono text-ink-4" dir="ltr">{list.zone}</p>
                        {r.spamhaus?.map(s => <p key={s} className="text-xs text-bad mt-1">{t.spamhaus[s]}</p>)}
                        {r.refused && <p className="text-xs text-ink-3 mt-1">{t.spamhausRefused} <a href={href} target="_blank" rel="noopener nofollow" className="text-brand-ink underline">{t.open}</a></p>}
                        {r.reason && <p className="text-xs text-ink-3 mt-1 break-words" dir="ltr">{r.reason}</p>}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-ink-3 hidden sm:table-cell">{t.categories[list.category]}</td>
                      <td className="px-3 py-2.5 text-end">
                        <span className="inline-block text-xs px-2 py-0.5 rounded-full font-mono whitespace-nowrap" style={chipStyle(COLOR[r.status])}>
                          {t.status[r.status]}
                        </span>
                        {r.codes && <p className="text-[11px] font-mono text-ink-4 mt-1" dir="ltr">{r.codes.join(', ')}</p>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={() => check(answer.host ?? answer.ip ?? query)} className="text-xs font-semibold text-brand-ink hover:underline">{t.again}</button>
        </div>
      )}
    </div>
  )
}
