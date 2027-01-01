'use client'

import { useState } from 'react'
import { BANDWIDTH, type BandwidthStrings } from '../../i18n/tool-strings'
import type { BuyProxyProduct } from '../../lib/site'

type Unit = 'KB' | 'MB'
type Period = 'day' | 'month'

/** Typical transfer per request, in KB, matching the table on the page. */
const PRESETS: { key: keyof BandwidthStrings['presets']; kb: number }[] = [
  { key: 'api', kb: 20 },
  { key: 'html', kb: 120 },
  { key: 'blocked', kb: 800 },
  { key: 'full', kb: 2300 },
]

const INPUT = 'w-full min-w-0 bg-background border border-line-strong rounded-lg px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-brand transition-colors'

function num(value: string): number {
  const n = Number(value.replace(/[\s,_]/g, ''))
  return Number.isFinite(n) && n >= 0 ? n : 0
}

/**
 * Per-GB plans with their product links. Prices are passed in from the page, so English and translated pages each show
 * the prices they already use elsewhere.
 */
export interface BandwidthPlan extends Pick<BuyProxyProduct, 'key' | 'name' | 'price'> {
  href: string
}

export default function BandwidthCalculatorTool({ t = BANDWIDTH, lang, plans }: { t?: BandwidthStrings; lang?: string; plans: BandwidthPlan[] }) {
  const [requests, setRequests] = useState('100000')
  const [period, setPeriod] = useState<Period>('day')
  const [size, setSize] = useState('120')
  const [unit, setUnit] = useState<Unit>('KB')
  const [retries, setRetries] = useState('10')

  // An explicit locale, so the server's and the browser's numbers match when the page hydrates.
  const locale = lang ?? 'en-US'
  const fmt = (n: number, digits = 2) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: n >= 100 ? 0 : n >= 10 ? 1 : digits }).format(n)
  const money = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n)

  // Decimal units throughout, as proxy providers bill: 1 GB = 1,000 MB = 1,000,000 KB.
  const kbPerRequest = num(size) * (unit === 'MB' ? 1000 : 1) * (1 + Math.min(num(retries), 500) / 100)
  const perDay = period === 'day' ? num(requests) : num(requests) / 30
  const gbDay = (perDay * kbPerRequest) / 1e6
  const gbMonth = gbDay * 30
  const requestsPerGb = kbPerRequest > 0 ? 1e6 / kbPerRequest : 0

  const results = [
    { label: t.results.perRequest, value: kbPerRequest >= 1000 ? `${fmt(kbPerRequest / 1000)} MB` : `${fmt(kbPerRequest)} KB` },
    { label: t.results.day, value: `${fmt(gbDay)} GB` },
    { label: t.results.month, value: `${fmt(gbMonth)} GB`, strong: true },
    { label: t.results.requestsPerGb, value: fmt(Math.floor(requestsPerGb), 0) },
  ]

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-3">
        <label className="min-w-0">
          <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.requests}</span>
          <div className="flex gap-1.5">
            <input value={requests} onChange={e => setRequests(e.target.value)} inputMode="numeric" dir="ltr" className={INPUT} />
            <select value={period} onChange={e => setPeriod(e.target.value as Period)} className="bg-background border border-line-strong rounded-lg px-2 text-xs text-ink focus:outline-none focus:border-brand">
              <option value="day">{t.perDay}</option>
              <option value="month">{t.perMonth}</option>
            </select>
          </div>
        </label>
        <label className="min-w-0">
          <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.size}</span>
          <div className="flex gap-1.5">
            <input value={size} onChange={e => setSize(e.target.value)} inputMode="decimal" dir="ltr" className={INPUT} />
            <select value={unit} onChange={e => setUnit(e.target.value as Unit)} className="bg-background border border-line-strong rounded-lg px-2 text-xs text-ink font-mono focus:outline-none focus:border-brand">
              <option value="KB">KB</option>
              <option value="MB">MB</option>
            </select>
          </div>
        </label>
        <label className="min-w-0">
          <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.retries}</span>
          <div className="relative">
            <input value={retries} onChange={e => setRetries(e.target.value)} inputMode="decimal" dir="ltr" className={`${INPUT} pe-8`} />
            <span className="absolute end-3 top-1/2 -translate-y-1/2 text-sm text-ink-3">%</span>
          </div>
        </label>
      </div>
      <div className="flex items-center gap-2 flex-wrap mb-6">
        <span className="text-xs text-ink-3">{t.presetsLabel}</span>
        {PRESETS.map(p => (
          <button
            key={p.key}
            type="button"
            onClick={() => { if (p.kb >= 1000) { setSize(String(p.kb / 1000)); setUnit('MB') } else { setSize(String(p.kb)); setUnit('KB') } }}
            className="text-xs px-2 py-1 rounded-md border border-line text-ink-2 hover:text-ink hover:border-ink-4 transition-colors"
          >
            {t.presets[p.key]} <span className="font-mono text-ink-4">{p.kb >= 1000 ? `${p.kb / 1000} MB` : `${p.kb} KB`}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {results.map(r => (
          <div key={r.label} className={`p-4 rounded-xl border ${r.strong ? 'border-brand/40 bg-brand/5' : 'border-line bg-muted'}`}>
            <p className="text-xs text-ink-3 mb-1">{r.label}</p>
            <p className={`font-mono font-semibold text-ink ${r.strong ? 'text-xl' : 'text-lg'}`} dir="ltr">{r.value}</p>
          </div>
        ))}
      </div>

      <p className="text-sm font-semibold text-ink mb-3">{t.costTitle}</p>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-sm text-start">
          <thead className="bg-muted">
            <tr>
              <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start">{t.columns.plan}</th>
              <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-end">{t.columns.price}</th>
              <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-end">{t.columns.cost}</th>
              <th scope="col" className="px-3 py-2"><span className="sr-only">{t.buy}</span></th>
            </tr>
          </thead>
          <tbody>
            {plans.map(p => {
              const perGb = Number(p.price.replace(/[^0-9.]/g, ''))
              return (
                <tr key={p.key} className="border-t border-line">
                  <th scope="row" className="px-3 py-2.5 text-sm font-medium text-ink text-start">{p.name}</th>
                  <td className="px-3 py-2.5 text-xs font-mono text-ink-2 text-end" dir="ltr">{p.price}</td>
                  <td className="px-3 py-2.5 text-sm font-mono font-semibold text-ink text-end" dir="ltr">{money(gbMonth * perGb)}</td>
                  <td className="px-3 py-2.5 text-end">
                    <a href={p.href} target="_blank" rel="noopener" className="text-xs text-brand-ink hover:underline whitespace-nowrap">{t.buy}</a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-3 mt-3">{t.units}</p>
    </div>
  )
}
