'use client'

import { useState } from 'react'
import { DNS_LOOKUP, fill, type DnsLookupStrings } from '../../i18n/tool-strings'
import { RECORD_TYPES, RESOLVERS, type DnsRecord, type LookupAnswer, type RecordType, type ResolverId } from '../../lib/dns-records'
import { chipStyle } from '../../lib/tint'

type Choice = ResolverId | 'both'
const EXAMPLES = ['google.com', 'cloudflare.com', 'gmail.com', '8.8.8.8']

function ttlText(ttl: number, u: DnsLookupStrings['ttlUnits']): string {
  if (ttl < 120) return fill(u.s, { n: ttl })
  if (ttl < 7200) return fill(u.min, { n: Math.round(ttl / 60) })
  if (ttl < 172800) return fill(u.h, { n: Math.round(ttl / 3600) })
  return fill(u.d, { n: Math.round(ttl / 86400) })
}

const valuesOf = (records: DnsRecord[], type: RecordType) =>
  new Set(records.filter(r => r.type === type).map(r => r.value.toLowerCase()))

export default function DnsLookupTool({ t = DNS_LOOKUP }: { t?: DnsLookupStrings }) {
  const [query, setQuery] = useState('')
  const [choice, setChoice] = useState<Choice>('cloudflare')
  const [loading, setLoading] = useState(false)
  const [answer, setAnswer] = useState<LookupAnswer | null>(null)

  const lookup = async (q: string, c: Choice = choice) => {
    if (!q.trim()) return
    setLoading(true)
    setAnswer(null)
    try {
      const r = await fetch(`/api/dns-lookup?name=${encodeURIComponent(q.trim())}&resolver=${c}`)
      setAnswer((await r.json()) as LookupAnswer)
    } catch {
      setAnswer({ name: '', resolvers: {}, error: 'failed' })
    } finally {
      setLoading(false)
    }
  }

  const present = RESOLVERS.filter(r => answer?.resolvers[r])
  const compare = present.length === 2
  const types: RecordType[] = answer?.ip ? ['PTR'] : [...RECORD_TYPES]
  const differing = compare
    ? types.filter(type => {
        const a = valuesOf(answer!.resolvers.cloudflare!.records, type)
        const b = valuesOf(answer!.resolvers.google!.records, type)
        return a.size !== b.size || [...a].some(v => !b.has(v))
      })
    : []

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form className="flex gap-2 mb-3" onSubmit={e => { e.preventDefault(); lookup(query) }}>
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

      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
        <div role="radiogroup" aria-label={t.resolver} className="flex items-center gap-1 p-1 rounded-lg bg-muted border border-line">
          {(['cloudflare', 'google', 'both'] as Choice[]).map(c => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={choice === c}
              onClick={() => { setChoice(c); if (answer && query.trim()) lookup(query, c) }}
              className={`text-xs px-2.5 py-1 rounded-md transition-colors ${choice === c ? 'bg-surface text-ink font-semibold border border-line' : 'text-ink-3 hover:text-ink border border-transparent'}`}
            >
              {t.resolvers[c]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-ink-3 font-mono">{t.examples}</span>
          {EXAMPLES.map(x => (
            <button key={x} type="button" onClick={() => { setQuery(x); lookup(x) }} className="text-xs font-mono text-brand-ink hover:underline">{x}</button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && answer?.error && (
        <div className="p-4 rounded-xl border border-bad/30 bg-bad/5 text-sm text-bad">{t.errors[answer.error]}</div>
      )}

      {!loading && answer && !answer.error && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-lg font-bold font-mono text-ink me-auto break-all" dir="ltr">{answer.ip ?? answer.name}</p>
            {present.map(r => {
              const a = answer.resolvers[r]!
              if (a.status !== 'ok') return null
              return (
                <span key={r} className="text-xs px-2 py-0.5 rounded-full font-mono" style={chipStyle(a.ad ? 'var(--ok)' : 'var(--ink-3)')}>
                  {a.ad ? t.dnssecOn : t.dnssecOff}{compare ? ` · ${t.resolvers[r]}` : ''}
                </span>
              )
            })}
          </div>

          {compare && answer.resolvers.cloudflare?.status === 'ok' && answer.resolvers.google?.status === 'ok' && (
            <p className="text-sm font-medium" style={{ color: differing.length ? 'var(--warn)' : 'var(--ok)' }}>
              {differing.length ? fill(t.differ, { types: differing.join(', ') }) : t.agree}
            </p>
          )}

          {present.map(r => {
            const a = answer.resolvers[r]!
            if (a.status === 'nxdomain') return <div key={r} className="p-4 rounded-xl border border-bad/30 bg-bad/5 text-sm text-bad">{compare && <strong className="me-1">{t.resolvers[r]}:</strong>}{t.errors.nxdomain}</div>
            if (a.status === 'servfail') return <div key={r} className="p-4 rounded-xl border border-warn/30 bg-warn/5 text-sm text-warn">{compare && <strong className="me-1">{t.resolvers[r]}:</strong>}{t.errors.servfail}</div>
            if (a.status === 'error') return <div key={r} className="p-4 rounded-xl border border-warn/30 bg-warn/5 text-sm text-warn">{compare && <strong className="me-1">{t.resolvers[r]}:</strong>}{t.errors.failed}</div>
            return null
          })}

          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm text-start">
              <thead className="bg-muted">
                <tr>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start w-20">{t.columns.type}</th>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start">{t.columns.value}</th>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-end w-20">{t.columns.ttl}</th>
                </tr>
              </thead>
              <tbody>
                {types.map(type => {
                  const main = present.find(r => answer.resolvers[r]?.status === 'ok')
                  if (!main) return null
                  const rows: { rec: DnsRecord; only?: ResolverId }[] = answer.resolvers[main]!.records.filter(x => x.type === type).map(rec => ({ rec }))
                  if (compare) {
                    const other: ResolverId = main === 'cloudflare' ? 'google' : 'cloudflare'
                    const mine = valuesOf(answer.resolvers[main]!.records, type)
                    const theirs = valuesOf(answer.resolvers[other]?.records ?? [], type)
                    for (const row of rows) if (!theirs.has(row.rec.value.toLowerCase())) row.only = main
                    for (const rec of answer.resolvers[other]?.records ?? []) {
                      if (rec.type === type && !mine.has(rec.value.toLowerCase())) rows.push({ rec, only: other })
                    }
                  }
                  if (!rows.length) {
                    return (
                      <tr key={type} className="border-t border-line">
                        <th scope="row" className="px-3 py-2 text-xs font-mono font-semibold text-ink-3 text-start align-top">{type}</th>
                        <td colSpan={2} className="px-3 py-2 text-xs text-ink-4">{fill(t.noRecords, { type })}</td>
                      </tr>
                    )
                  }
                  return rows.map(({ rec, only }, i) => (
                    <tr key={`${type}-${i}`} className="border-t border-line align-top" style={only ? { background: 'color-mix(in srgb, var(--warn) 7%, transparent)' } : undefined}>
                      <th scope="row" className="px-3 py-2 text-xs font-mono font-semibold text-ink text-start">{i === 0 ? type : ''}</th>
                      <td className="px-3 py-2 text-xs font-mono text-ink-2 break-all" dir="ltr">
                        {rec.name !== answer.name && <span className="text-ink-4">{rec.name} → </span>}
                        {rec.value}
                        {only && <span className="block font-sans text-[11px] text-warn mt-0.5">{fill(t.onlyIn, { resolver: t.resolvers[only] })}</span>}
                      </td>
                      <td className="px-3 py-2 text-xs font-mono text-ink-3 text-end whitespace-nowrap" title={`${rec.ttl} s`}>{ttlText(rec.ttl, t.ttlUnits)}</td>
                    </tr>
                  ))
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
