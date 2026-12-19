'use client'

import { useEffect, useState } from 'react'
import { HEADERS, fill, type HeadersStrings } from '../../i18n/tool-strings'
import { getJson } from '../../lib/early'
import { chipStyle } from '../../lib/tint'

interface JudgeData {
  ip: string
  headers: Record<string, string>
}

const PROXY_HEADERS = new Set([
  'x-forwarded-for', 'x-real-ip', 'via', 'forwarded', 'proxy-connection',
  'x-proxy-id', 'x-proxy-connection', 'x-bluecoat-via', 'cf-connecting-ip',
  'x-originating-ip', 'x-remote-addr', 'true-client-ip',
])

function headerRisk(key: string, label: string): { label: string; color: string } | null {
  if (PROXY_HEADERS.has(key.toLowerCase())) {
    return { label, color: 'var(--warn)' }
  }
  return null
}

export default function HeadersTool({ t = HEADERS }: { t?: HeadersStrings }) {
  const [data, setData] = useState<JudgeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    getJson<JudgeData>('/api/proxy-judge')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  const entries = data
    ? Object.entries(data.headers).filter(([k]) =>
        !search || k.toLowerCase().includes(search.toLowerCase()) || data.headers[k].toLowerCase().includes(search.toLowerCase())
      )
    : []

  const proxyHeaderCount = data
    ? Object.keys(data.headers).filter(k => PROXY_HEADERS.has(k.toLowerCase())).length
    : 0

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Empty boxes the size of the result, so the page doesn't move when it arrives */}
      {loading && (
        <div>
          <div className="grid grid-cols-3 gap-3 mb-6" aria-hidden="true">
            {[0, 1, 2].map(i => <div key={i} className="h-[86px] rounded-xl border border-line bg-muted" />)}
          </div>
          <div className="h-[42px] mb-4 rounded-lg border border-line bg-muted" aria-hidden="true" />
          <div className="h-[38px] mb-4 rounded-lg border border-line" aria-hidden="true" />
          <div className="min-h-[1060px] rounded-xl border border-line flex justify-center items-start py-10">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      )}

      {!loading && data && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-4 rounded-xl border border-line bg-muted text-center">
              <p className="text-2xl font-bold text-ink">{Object.keys(data.headers).length}</p>
              <p className="text-xs text-ink-3 mt-1 font-mono">{t.total}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-muted text-center">
              <p className="text-2xl font-bold font-mono" style={{ color: proxyHeaderCount > 0 ? 'var(--warn)' : 'var(--ok)' }}>
                {proxyHeaderCount}
              </p>
              <p className="text-xs text-ink-3 mt-1 font-mono">{t.proxyHeaders}</p>
            </div>
            <div className="p-4 rounded-xl border border-line bg-muted text-center">
              <p className="text-sm font-bold font-mono text-ink truncate" title={data.ip}>{data.ip}</p>
              <p className="text-xs text-ink-3 mt-1 font-mono">{t.visibleIp}</p>
            </div>
          </div>

          {proxyHeaderCount > 0 && (
            <div className="mb-4 p-3 rounded-lg border border-warn/30 bg-warn/5">
              <p className="text-xs text-warn">
                ⚠ {fill(proxyHeaderCount > 1 ? t.foundMany : t.foundOne, { n: proxyHeaderCount })}
              </p>
            </div>
          )}

          {proxyHeaderCount === 0 && (
            <div className="mb-4 p-3 rounded-lg border border-ok/30 bg-ok/5">
              <p className="text-xs text-ok">
                ✓ {t.clean}
              </p>
            </div>
          )}

          {/* Search */}
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t.filter}
            className="w-full mb-4 bg-background border border-line-strong rounded-lg px-3 py-2 text-sm text-ink placeholder-ink-4 focus:outline-none focus:border-brand transition-colors font-mono"
          />

          {/* Headers table */}
          <div className="rounded-xl border border-line overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-line bg-muted">
                  <th className="text-start px-4 py-2.5 font-mono text-ink-3">{t.header}</th>
                  <th className="text-start px-4 py-2.5 font-mono text-ink-3">{t.value}</th>
                  <th className="w-6" />
                </tr>
              </thead>
              <tbody>
                {entries.map(([k, v]) => {
                  const risk = headerRisk(k, t.proxyHeader)
                  return (
                    <tr key={k} className="border-b border-line hover:bg-muted transition-colors">
                      <td className="px-4 py-2.5 align-top">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-ink-2" style={risk ? { color: risk.color } : {}}>{k}</span>
                          {risk && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                              style={chipStyle(risk.color)}>
                              {risk.label}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-ink break-all max-w-[300px]">{v}</td>
                      <td className="pe-3 py-2.5 align-top">
                        <button
                          onClick={() => copy(v, k)}
                          className="text-ink-3 hover:text-ink transition-colors"
                          title={t.copy}
                        >
                          {copied === k ? '✓' : '⧉'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {entries.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-ink-3 font-mono">{t.noMatch}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
