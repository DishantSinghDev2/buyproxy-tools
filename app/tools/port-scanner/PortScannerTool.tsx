'use client'

import { useState, useRef } from 'react'

interface ScanResult {
  port: number
  open: boolean
  ms: number
}

interface ScanResponse {
  host: string
  results: ScanResult[]
}

const COMMON_PRESETS: Record<string, number[]> = {
  'HTTP/S': [80, 443, 8080, 8443],
  'Proxy': [3128, 8080, 8888, 1080, 3129, 9090],
  'Database': [3306, 5432, 27017, 6379, 1433],
  'Remote': [22, 23, 3389, 5900],
  'Mail': [25, 465, 587, 993, 995, 110, 143],
  'DNS': [53],
}

function parsePorts(input: string): number[] {
  const ports = new Set<number>()
  for (const part of input.split(/[,\s]+/)) {
    const range = part.match(/^(\d+)-(\d+)$/)
    if (range) {
      const start = parseInt(range[1])
      const end = parseInt(range[2])
      for (let p = start; p <= end && ports.size < 50; p++) ports.add(p)
    } else {
      const p = parseInt(part)
      if (!isNaN(p) && p >= 1 && p <= 65535) ports.add(p)
    }
  }
  return [...ports].slice(0, 50)
}

export default function PortScannerTool() {
  const [host, setHost] = useState('')
  const [portInput, setPortInput] = useState('80,443,8080,3128')
  const [timeout, setTimeout_] = useState(3)
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<ScanResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef(false)

  const scan = async () => {
    const ports = parsePorts(portInput)
    if (!host.trim() || ports.length === 0) return

    setScanning(true)
    setResult(null)
    setError(null)
    abortRef.current = false

    try {
      const r = await fetch('/api/port-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: host.trim(), ports, timeout: timeout * 1000 }),
      })
      if (!r.ok) {
        const d = await r.json()
        setError(d.error ?? 'Scan failed')
        return
      }
      const d: ScanResponse = await r.json()
      setResult(d)
    } catch {
      setError('Request failed')
    } finally {
      setScanning(false)
    }
  }

  const applyPreset = (ports: number[]) => {
    setPortInput(ports.join(', '))
  }

  const open = result?.results.filter(r => r.open).length ?? 0
  const closed = result?.results.filter(r => !r.open).length ?? 0

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#6b7280] mb-1 font-mono">HOST / IP</label>
          <input
            value={host}
            onChange={e => setHost(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') scan() }}
            placeholder="example.com or 1.2.3.4"
            className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#3a3a3a] focus:outline-none focus:border-[#22c55e] transition-colors font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6b7280] mb-1 font-mono">TIMEOUT (s)</label>
          <input
            value={timeout}
            onChange={e => setTimeout_(Math.min(10, Math.max(1, parseInt(e.target.value) || 3)))}
            type="number" min={1} max={10}
            className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#22c55e] transition-colors"
          />
        </div>
      </div>

      <div className="mb-3">
        <label className="block text-xs text-[#6b7280] mb-1 font-mono">
          PORTS — comma-separated or ranges (max 50) &nbsp;
          <span className="text-[#3a3a3a]">{parsePorts(portInput).length}/50 ports</span>
        </label>
        <input
          value={portInput}
          onChange={e => setPortInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') scan() }}
          placeholder="80,443,8080-8090"
          className="w-full bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white font-mono placeholder-[#3a3a3a] focus:outline-none focus:border-[#22c55e] transition-colors"
        />
      </div>

      {/* Presets */}
      <div className="flex items-center gap-2 flex-wrap mb-4">
        <span className="text-xs text-[#6b7280] font-mono">Presets:</span>
        {Object.entries(COMMON_PRESETS).map(([name, ports]) => (
          <button
            key={name}
            onClick={() => applyPreset(ports)}
            className="text-xs px-2 py-0.5 rounded border border-[#2a2a2a] text-[#9ca3af] hover:text-white hover:border-[#444] transition-colors font-mono"
          >
            {name}
          </button>
        ))}
      </div>

      <button
        onClick={scan}
        disabled={scanning || !host.trim()}
        className="w-full py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40 mb-6"
        style={{ background: '#22c55e', color: '#000' }}
      >
        {scanning ? 'Scanning…' : 'Scan Ports'}
      </button>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl border border-[#ef444430] bg-[#ef444408] mb-4">
          <p className="text-sm text-[#ef4444]">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-[#6b7280]">
            <span>
              Scanned <span className="text-white">{result.host}</span> · {result.results.length} ports
            </span>
            <span>
              <span className="text-[#22c55e]">{open} open</span>
              <span className="mx-2">·</span>
              <span className="text-[#ef4444]">{closed} closed</span>
            </span>
          </div>

          <div className="rounded-xl border border-[#1a1a1a] overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1a1a1a] bg-[#0a0a0a]">
                  <th className="text-left px-4 py-2.5 text-xs font-mono text-[#6b7280]">Port</th>
                  <th className="text-left px-4 py-2.5 text-xs font-mono text-[#6b7280]">Status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-mono text-[#6b7280]">Latency</th>
                  <th className="text-left px-4 py-2.5 text-xs font-mono text-[#6b7280]">Service</th>
                </tr>
              </thead>
              <tbody>
                {result.results.map(r => (
                  <tr key={r.port} className="border-b border-[#0f0f0f] hover:bg-[#0f0f0f] transition-colors">
                    <td className="px-4 py-2.5 font-mono text-white font-bold">{r.port}</td>
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-1.5 text-xs font-mono"
                        style={{ color: r.open ? '#22c55e' : '#ef4444' }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: r.open ? '#22c55e' : '#ef4444' }} />
                        {r.open ? 'Open' : 'Closed'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#9ca3af]">{r.open ? `${r.ms} ms` : '—'}</td>
                    <td className="px-4 py-2.5 text-xs text-[#6b7280]">
                      {WELL_KNOWN[r.port] ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

const WELL_KNOWN: Record<number, string> = {
  21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS',
  80: 'HTTP', 110: 'POP3', 143: 'IMAP', 443: 'HTTPS', 465: 'SMTPS',
  587: 'SMTP (TLS)', 993: 'IMAPS', 995: 'POP3S', 1080: 'SOCKS',
  1433: 'MSSQL', 3128: 'Squid/HTTP Proxy', 3129: 'Squid (SSL)',
  3306: 'MySQL', 3389: 'RDP', 5432: 'PostgreSQL', 5900: 'VNC',
  6379: 'Redis', 8080: 'HTTP Alt', 8443: 'HTTPS Alt', 8888: 'HTTP Proxy',
  9090: 'HTTP Proxy', 27017: 'MongoDB',
}
