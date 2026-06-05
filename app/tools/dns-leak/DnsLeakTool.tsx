'use client'

import { useEffect, useState } from 'react'

interface DohTest {
  label: string
  resolved: string | null
  latency: number
}

interface CheckData {
  clientIp: string
  reverseDns: string | null
  geo: {
    country?: string
    countryCode?: string
    isp?: string
    org?: string
    as?: string
    proxy?: boolean
    hosting?: boolean
  }
  dohTests: DohTest[]
}

interface WebRTCIP {
  ip: string
  type: 'local' | 'public'
}

async function getWebRTCIPs(): Promise<WebRTCIP[]> {
  return new Promise(resolve => {
    if (typeof RTCPeerConnection === 'undefined') { resolve([]); return }
    const ips: WebRTCIP[] = []
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
    pc.createDataChannel('')
    pc.createOffer().then(o => pc.setLocalDescription(o)).catch(() => resolve([]))
    pc.onicecandidate = (e) => {
      if (!e.candidate) { pc.close(); resolve(ips); return }
      const m = e.candidate.candidate.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/)
      if (!m) return
      const ip = m[1]
      const isPrivate = /^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|127\.|169\.254\.)/.test(ip)
      if (!ips.find(x => x.ip === ip)) {
        ips.push({ ip, type: isPrivate ? 'local' : 'public' })
      }
    }
    setTimeout(() => { pc.close(); resolve(ips) }, 4000)
  })
}

function FlagEmoji({ code }: { code?: string }) {
  if (!code || code.length !== 2) return null
  const flag = [...code.toUpperCase()].map(c => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65)).join('')
  return <span className="mr-1">{flag}</span>
}

export default function DnsLeakTool() {
  const [data, setData] = useState<CheckData | null>(null)
  const [webrtcIPs, setWebrtcIPs] = useState<WebRTCIP[]>([])
  const [loading, setLoading] = useState(true)
  const [webrtcLoading, setWebrtcLoading] = useState(true)

  const run = async () => {
    setLoading(true)
    setWebrtcLoading(true)
    setData(null)
    setWebrtcIPs([])

    const [apiData, rtcIPs] = await Promise.all([
      fetch('/api/dns-check').then(r => r.json()).catch(() => null),
      getWebRTCIPs().catch(() => [] as WebRTCIP[]),
    ])

    setData(apiData)
    setLoading(false)
    setWebrtcIPs(rtcIPs)
    setWebrtcLoading(false)
  }

  useEffect(() => { run() }, [])

  const publicWebRTCIPs = webrtcIPs.filter(x => x.type === 'public')
  const localWebRTCIPs = webrtcIPs.filter(x => x.type === 'local')

  const hasLeak = data && publicWebRTCIPs.some(w => w.ip !== data.clientIp)
  const isProxy = data?.geo?.proxy || data?.geo?.hosting

  let overallStatus: 'secure' | 'warning' | 'leak' | 'loading' = 'loading'
  if (!loading && !webrtcLoading) {
    if (hasLeak) overallStatus = 'leak'
    else if (isProxy) overallStatus = 'warning'
    else overallStatus = 'secure'
  }

  const statusConfig = {
    secure: { label: 'No Leaks Detected', color: '#22c55e', desc: 'Your DNS and WebRTC appear consistent. No IP leak detected.' },
    warning: { label: 'VPN/Proxy Detected', color: '#f59e0b', desc: 'Your IP is flagged as a proxy or hosting provider. DNS consistency looks OK.' },
    leak: { label: 'Potential Leak', color: '#ef4444', desc: 'Your WebRTC public IP differs from your HTTP IP. This may expose your real IP.' },
    loading: { label: 'Checking…', color: '#6b7280', desc: 'Running DNS and WebRTC checks…' },
  }[overallStatus]

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Status banner */}
      <div className="flex items-center gap-4 p-5 rounded-xl border mb-6"
        style={{ borderColor: `${statusConfig.color}30`, background: `${statusConfig.color}08` }}>
        {loading || webrtcLoading ? (
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" style={{ color: statusConfig.color }} />
        ) : (
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
            style={{ background: `${statusConfig.color}20`, border: `2px solid ${statusConfig.color}40` }}>
            {overallStatus === 'secure' ? '✓' : overallStatus === 'leak' ? '!' : '⚠'}
          </div>
        )}
        <div>
          <p className="font-bold text-white">{statusConfig.label}</p>
          <p className="text-xs text-[#9ca3af] mt-0.5">{statusConfig.desc}</p>
        </div>
        <button
          onClick={run}
          disabled={loading || webrtcLoading}
          className="ml-auto text-xs px-3 py-1.5 rounded-lg border border-[#2a2a2a] text-[#9ca3af] hover:text-white hover:border-[#444] transition-colors disabled:opacity-40"
        >
          Re-run
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* HTTP IP */}
        <div className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
          <p className="text-xs font-mono text-[#6b7280] mb-2 uppercase tracking-wider">HTTP Visible IP</p>
          {loading ? (
            <div className="h-8 bg-[#1a1a1a] rounded animate-pulse" />
          ) : (
            <>
              <p className="text-xl font-bold font-mono text-white">{data?.clientIp ?? '—'}</p>
              {data?.geo?.country && (
                <p className="text-xs text-[#9ca3af] mt-1">
                  <FlagEmoji code={data.geo.countryCode} />
                  {data.geo.country}
                </p>
              )}
              {data?.geo?.isp && <p className="text-xs text-[#6b7280] mt-0.5">{data.geo.isp}</p>}
              {data?.reverseDns && <p className="text-xs text-[#6b7280] mt-0.5 font-mono truncate">{data.reverseDns}</p>}
            </>
          )}
        </div>

        {/* WebRTC IPs */}
        <div className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
          <p className="text-xs font-mono text-[#6b7280] mb-2 uppercase tracking-wider">WebRTC IPs</p>
          {webrtcLoading ? (
            <div className="h-8 bg-[#1a1a1a] rounded animate-pulse" />
          ) : webrtcIPs.length === 0 ? (
            <p className="text-sm text-[#6b7280]">None detected (WebRTC may be disabled)</p>
          ) : (
            <div className="space-y-1.5">
              {publicWebRTCIPs.map(({ ip }) => (
                <div key={ip} className="flex items-center gap-2">
                  <span className="text-sm font-mono text-white">{ip}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                    style={{ color: ip !== data?.clientIp ? '#ef4444' : '#22c55e', background: ip !== data?.clientIp ? '#ef444418' : '#22c55e18', border: ip !== data?.clientIp ? '1px solid #ef444430' : '1px solid #22c55e30' }}>
                    {ip !== data?.clientIp ? 'Different IP!' : 'Matches'}
                  </span>
                </div>
              ))}
              {localWebRTCIPs.map(({ ip }) => (
                <div key={ip} className="flex items-center gap-2">
                  <span className="text-sm font-mono text-[#6b7280]">{ip}</span>
                  <span className="text-[10px] text-[#6b7280] font-mono">local</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* DoH Tests */}
      {data?.dohTests && (
        <div className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a] mb-6">
          <p className="text-xs font-mono text-[#6b7280] mb-3 uppercase tracking-wider">DNS-over-HTTPS Resolution (example.com)</p>
          <div className="space-y-2">
            {data.dohTests.map(t => (
              <div key={t.label} className="flex items-center justify-between text-sm">
                <span className="text-[#9ca3af] font-mono text-xs">{t.label}</span>
                <span className="font-mono text-xs text-white">{t.resolved ?? 'Failed'}</span>
                <span className="font-mono text-xs text-[#6b7280]">{t.latency} ms</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#4b5563] mt-3">These are server-side DNS lookups, not your browser&apos;s DNS resolver.</p>
        </div>
      )}
    </div>
  )
}
