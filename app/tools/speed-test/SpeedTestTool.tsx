'use client'

import { useState, useRef } from 'react'

type Phase = 'idle' | 'ping' | 'download' | 'upload' | 'done'

interface Results {
  ping: number | null
  download: number | null
  upload: number | null
}

function Gauge({ label, value, unit, color }: { label: string; value: number | null; unit: string; color: string }) {
  return (
    <div className="flex flex-col items-center p-6 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
      <p className="text-xs font-mono text-[#6b7280] mb-2 uppercase tracking-wider">{label}</p>
      <p className="text-4xl font-bold font-mono" style={{ color: value !== null ? color : '#3a3a3a' }}>
        {value !== null ? (value >= 100 ? value.toFixed(0) : value.toFixed(1)) : '—'}
      </p>
      <p className="text-xs text-[#6b7280] mt-1 font-mono">{unit}</p>
    </div>
  )
}

async function measurePing(): Promise<number> {
  const times: number[] = []
  for (let i = 0; i < 4; i++) {
    const start = performance.now()
    await fetch('/api/speed-test?size=1', { cache: 'no-store' })
    times.push(performance.now() - start)
  }
  times.sort((a, b) => a - b)
  const trimmed = times.slice(1, -1)
  return Math.round(trimmed.reduce((a, b) => a + b, 0) / trimmed.length)
}

async function measureDownload(onProgress: (mbps: number) => void): Promise<number> {
  const size = 5 * 1024 * 1024 // 5 MB
  const start = performance.now()
  const res = await fetch(`/api/speed-test?size=${size}`, { cache: 'no-store' })
  const reader = res.body?.getReader()
  if (!reader) throw new Error('No reader')
  let received = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    received += value?.length ?? 0
    const elapsed = (performance.now() - start) / 1000
    if (elapsed > 0.1) {
      onProgress(Math.round((received * 8) / elapsed / 1e6 * 10) / 10)
    }
  }
  const elapsed = (performance.now() - start) / 1000
  return Math.round((received * 8) / elapsed / 1e6 * 10) / 10
}

async function measureUpload(onProgress: (mbps: number) => void): Promise<number> {
  const size = 2 * 1024 * 1024 // 2 MB
  const data = new Uint8Array(size)
  const start = performance.now()

  await fetch('/api/speed-test', {
    method: 'POST',
    body: data,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/octet-stream' },
  })

  const elapsed = (performance.now() - start) / 1000
  const mbps = Math.round((size * 8) / elapsed / 1e6 * 10) / 10
  onProgress(mbps)
  return mbps
}

export default function SpeedTestTool() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [results, setResults] = useState<Results>({ ping: null, download: null, upload: null })
  const [liveDownload, setLiveDownload] = useState<number | null>(null)
  const [liveUpload, setLiveUpload] = useState<number | null>(null)
  const abortRef = useRef(false)

  const run = async () => {
    abortRef.current = false
    setResults({ ping: null, download: null, upload: null })
    setLiveDownload(null)
    setLiveUpload(null)

    try {
      setPhase('ping')
      const ping = await measurePing()
      setResults(r => ({ ...r, ping }))

      if (abortRef.current) return
      setPhase('download')
      const download = await measureDownload(mbps => setLiveDownload(mbps))
      setLiveDownload(null)
      setResults(r => ({ ...r, download }))

      if (abortRef.current) return
      setPhase('upload')
      const upload = await measureUpload(mbps => setLiveUpload(mbps))
      setLiveUpload(null)
      setResults(r => ({ ...r, upload }))

      setPhase('done')
    } catch {
      setPhase('idle')
    }
  }

  const stop = () => { abortRef.current = true; setPhase('idle') }

  const phaseLabels: Record<Phase, string> = {
    idle: 'Start Test',
    ping: 'Testing ping…',
    download: 'Testing download…',
    upload: 'Testing upload…',
    done: 'Test Again',
  }

  const running = phase !== 'idle' && phase !== 'done'

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Gauges */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Gauge label="Ping" value={results.ping} unit="ms" color="#22c55e" />
        <Gauge
          label="Download"
          value={running && phase === 'download' ? liveDownload : results.download}
          unit="Mbps"
          color="#3b82f6"
        />
        <Gauge
          label="Upload"
          value={running && phase === 'upload' ? liveUpload : results.upload}
          unit="Mbps"
          color="#a855f7"
        />
      </div>

      {/* Phase indicator */}
      {running && (
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-4 h-4 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[#9ca3af] font-mono">{phaseLabels[phase]}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex justify-center gap-3">
        {!running ? (
          <button
            onClick={run}
            className="px-8 py-3 rounded-xl text-sm font-bold transition-colors"
            style={{ background: '#22c55e', color: '#000' }}
          >
            {phaseLabels[phase]}
          </button>
        ) : (
          <button
            onClick={stop}
            className="px-8 py-3 rounded-xl text-sm font-bold bg-[#1a1a1a] text-white border border-[#2a2a2a] hover:bg-[#222] transition-colors"
          >
            Stop
          </button>
        )}
      </div>

      {/* Note */}
      <p className="text-xs text-[#3a3a3a] font-mono text-center mt-6">
        Tests run against our server · 5 MB download · 2 MB upload · Results reflect your connection to this server
      </p>

      {/* Rating */}
      {phase === 'done' && results.download !== null && (
        <div className="mt-6 p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
          <p className="text-xs font-mono text-[#6b7280] mb-2 uppercase tracking-wider">Speed Rating</p>
          <div className="flex items-center gap-3">
            <div
              className="flex-1 h-2 rounded-full bg-[#1a1a1a] overflow-hidden"
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (results.download / 100) * 100)}%`,
                  background: results.download > 50 ? '#22c55e' : results.download > 10 ? '#f59e0b' : '#ef4444',
                }}
              />
            </div>
            <span className="text-xs font-mono text-white">
              {results.download > 100 ? 'Excellent' : results.download > 50 ? 'Good' : results.download > 10 ? 'Average' : 'Slow'}
            </span>
          </div>
          <p className="text-xs text-[#6b7280] mt-2">
            {results.download > 50
              ? 'Fast enough for most proxy use cases including streaming and large data transfers.'
              : results.download > 10
              ? 'Suitable for standard proxy use. May struggle with parallel connections or large uploads.'
              : 'Low throughput — consider upgrading your proxy or checking network congestion.'}
          </p>
        </div>
      )}
    </div>
  )
}
