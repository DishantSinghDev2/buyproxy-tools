'use client'

import { useEffect, useState } from 'react'
import { MY_IP, countryName, type MyIpStrings } from '../../i18n/tool-strings'
import { getJson } from '../../lib/early'
import { COPY_BUTTON, EARLY_IP_ID, IP_HEADING, IP_ROW, IP_TEXT, IP_VERSION, ipVersion } from '../../lib/my-ip-view'
import { chipStyle } from '../../lib/tint'

export interface GeoData {
  clientIp: string
  /** 'pending' while the server is still looking up the location of an address it already shows. */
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
  return <span className="me-1.5">{flag}</span>
}

function Badge({ label, notLabel, value, color }: { label: string; notLabel: string; value: boolean | undefined; color: string }) {
  if (value === undefined) return null
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-mono"
      style={value
        ? chipStyle(color)
        : { color: 'var(--ink-3)', background: 'var(--subtle)', border: '1px solid var(--line)' }
      }
    >
      {value ? label : notLabel}
    </span>
  )
}

/** `initial` is the visitor's address (and its location, once known) from the server, so it is in the HTML. */
export default function MyIpTool({ t = MY_IP, lang, initial }: { t?: MyIpStrings; lang?: string; initial?: GeoData }) {
  const [data, setData] = useState<GeoData | null>(initial ?? null)
  const [loading, setLoading] = useState(!initial)
  const [copied, setCopied] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setData(await getJson<GeoData>('/api/my-ip'))
    } catch {
      // No address to show: the box below says so and the Refresh button tries again.
      setData({ clientIp: '', status: 'fail' })
    } finally {
      setLoading(false)
    }
  }

  // Look the address up here only when the server didn't send it.
  useEffect(() => { if (!initial) load() }, [initial])
  const pending = data?.status === 'pending'

  const copyIp = () => {
    if (!data?.clientIp) return
    navigator.clipboard.writeText(data.clientIp)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const country = countryName(lang, data?.countryCode, data?.country)

  const fields = data && data.status === 'success' ? [
    { label: t.fields.country, value: country || undefined, prefix: <FlagEmoji code={data.countryCode} /> },
    { label: t.fields.region, value: data.regionName },
    { label: t.fields.city, value: data.city },
    { label: t.fields.postalCode, value: data.zip },
    { label: t.fields.coordinates, value: data.lat && data.lon ? `${data.lat.toFixed(4)}, ${data.lon.toFixed(4)}` : undefined },
    { label: t.fields.timezone, value: data.timezone },
    { label: t.fields.isp, value: data.isp },
    { label: t.fields.organization, value: data.org },
    { label: t.fields.asNumber, value: data.as },
    { label: t.fields.asName, value: data.asname },
  ] : []

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* IP Display */}
      <div className={`flex flex-col items-center py-10 mb-6${loading ? ' min-h-[210px] md:min-h-[220px]' : ''}`}>
        {loading ? (
          <>
            {/* MyIpEarly's inline script writes the address in here before React starts; React leaves it alone. */}
            <div id={EARLY_IP_ID} className="peer flex flex-col items-center" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
            <div className="flex flex-col items-center gap-4 peer-[:not(:empty)]:hidden">
              <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-ink-3 font-mono">{t.detecting}</p>
            </div>
          </>
        ) : (
          <>
            <p className={IP_HEADING}>
              {t.heading}
              {data?.clientIp && <>{' '}<span className={IP_VERSION}>{ipVersion(data.clientIp)}</span></>}
            </p>
            <div className={IP_ROW}>
              <span className={IP_TEXT}>
                {data?.clientIp || '—'}
              </span>
              <button
                onClick={copyIp}
                className={COPY_BUTTON}
                title={t.copy}
              >
                {copied ? '✓' : '⧉'}
              </button>
            </div>
            {data?.status === 'success' && (
              <div className="flex items-center gap-2 mt-3">
                <FlagEmoji code={data.countryCode} />
                <span className="text-sm text-ink-2">
                  {[data.city, data.regionName, country].filter(Boolean).join(', ')}
                </span>
              </div>
            )}
            {data?.status === 'success' && (
              <div className="flex items-center gap-2 mt-3 flex-wrap justify-center">
                <Badge label={t.badges.proxy} notLabel={t.badges.notProxy} value={data.proxy} color="var(--warn)" />
                <Badge label={t.badges.hosting} notLabel={t.badges.notHosting} value={data.hosting} color="var(--brand-ink)" />
                <Badge label={t.badges.mobile} notLabel={t.badges.notMobile} value={data.mobile} color="var(--ok)" />
              </div>
            )}
          </>
        )}
      </div>

      {/* Empty cards the size of the details, so the page doesn't move when those arrive */}
      {(loading || pending) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <div key={i} className="h-[74px] rounded-xl border border-line bg-muted" />)}
        </div>
      )}

      {/* Details grid */}
      {!loading && data?.status === 'success' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {fields.filter(f => f.value).map(({ label, value, prefix }) => (
            <div key={label} className="p-4 rounded-xl border border-line bg-muted">
              <p className="text-xs text-ink-3 font-mono mb-1">{label}</p>
              <p className="text-sm text-ink font-medium flex items-center">
                {prefix}{value}
              </p>
            </div>
          ))}
        </div>
      )}

      {!loading && data?.status === 'fail' && (
        <div className="p-4 rounded-xl border border-line bg-muted text-center mb-6">
          <p className="text-sm text-ink-2">{(lang ? undefined : data.message) ?? t.failed}</p>
        </div>
      )}

      {/* Refresh */}
      <div className="flex justify-center">
        <button
          onClick={load}
          disabled={loading || pending}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-line-strong text-ink-2 hover:text-ink hover:border-ink-4 transition-colors disabled:opacity-40"
        >
          {loading || pending ? t.checking : `↺ ${t.refresh}`}
        </button>
      </div>
    </div>
  )
}
