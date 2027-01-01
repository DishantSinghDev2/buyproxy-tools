'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { FORMAT_CONVERTER, fill, type FormatConverterStrings } from '../../i18n/tool-strings'
import { OUTPUT_FORMATS, formatProxies, parseProxyLine, proxyKey, type OutputFormat, type ProxyEntry, type LineProblem } from '../../lib/proxy-line'
import CopyButton from './CopyButton'

const EXAMPLE = [
  '203.0.113.7:8080:alice:s3cret',
  'bob:p@ss:word@198.51.100.20:3128',
  'socks5://carol:hunter2@gw.example.com:1080',
  'http://dave:pa%2Fss@[2001:db8::10]:8000',
  '203.0.113.7:8080:alice:s3cret',
  '192.0.2.44 9000 erin pw-44',
].join('\n')

const SCHEMES = ['keep', 'http', 'https', 'socks5', 'socks5h', 'socks4']
const SHOWN_PROBLEMS = 20

export default function ProxyFormatConverterTool({ t = FORMAT_CONVERTER }: { t?: FormatConverterStrings }) {
  const [input, setInput] = useState('')
  const [format, setFormat] = useState<OutputFormat>('user:pass@host:port')
  const [scheme, setScheme] = useState('keep')
  const [dedupe, setDedupe] = useState(true)
  const deferred = useDeferredValue(input)

  const parsed = useMemo(() => {
    const entries: ProxyEntry[] = []
    const problems: { line: number; problem: LineProblem }[] = []
    const seen = new Set<string>()
    let ambiguous = 0
    let duplicates = 0
    deferred.split(/\r?\n/).forEach((raw, i) => {
      const r = parseProxyLine(raw)
      if (!r) return
      if (!r.entry) { problems.push({ line: i + 1, problem: r.problem ?? 'bad' }); return }
      if (dedupe) {
        const key = proxyKey(r.entry)
        if (seen.has(key)) { duplicates++; return }
        seen.add(key)
      }
      if (r.ambiguous) ambiguous++
      entries.push(r.entry)
    })
    return { entries, problems, ambiguous, duplicates }
  }, [deferred, dedupe])

  const output = useMemo(() => formatProxies(parsed.entries, format, scheme), [parsed.entries, format, scheme])
  const usesScheme = format === 'url' || format === 'csv' || format === 'json'
  const ext = format === 'csv' ? 'csv' : format === 'json' ? 'json' : 'txt'

  const download = () => {
    const blob = new Blob([output.text + '\n'], { type: ext === 'json' ? 'application/json' : ext === 'csv' ? 'text/csv' : 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `proxies.${ext}`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-1.5">
        <label htmlFor="proxy-input" className="text-xs text-ink-3 font-mono">{t.input}</label>
        <div className="flex gap-3">
          <button type="button" onClick={() => setInput(EXAMPLE)} className="text-xs text-brand-ink hover:underline">{t.loadExample}</button>
          {input && <button type="button" onClick={() => setInput('')} className="text-xs text-ink-3 hover:text-ink">{t.clear}</button>}
        </div>
      </div>
      <textarea
        id="proxy-input"
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder={t.inputPlaceholder}
        rows={7}
        spellCheck={false}
        autoComplete="off"
        dir="ltr"
        className="w-full bg-background border border-line-strong rounded-lg px-4 py-3 text-sm text-ink font-mono placeholder-ink-4 focus:outline-none focus:border-brand transition-colors resize-y"
      />

      <div className="flex items-end gap-3 flex-wrap mt-4 mb-4">
        <label className="min-w-0">
          <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.output}</span>
          <select
            value={format}
            onChange={e => setFormat(e.target.value as OutputFormat)}
            className="bg-background border border-line-strong rounded-lg px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-brand max-w-full"
          >
            {OUTPUT_FORMATS.map(f => <option key={f} value={f}>{t.formats[f]}</option>)}
          </select>
        </label>
        {usesScheme && (
          <label>
            <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.scheme}</span>
            <select
              value={scheme}
              onChange={e => setScheme(e.target.value)}
              className="bg-background border border-line-strong rounded-lg px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-brand"
            >
              {SCHEMES.map(s => <option key={s} value={s}>{s === 'keep' ? t.keepScheme : s}</option>)}
            </select>
          </label>
        )}
        <label className="flex items-center gap-2 text-sm text-ink py-2 cursor-pointer">
          <input type="checkbox" checked={dedupe} onChange={e => setDedupe(e.target.checked)} className="accent-[var(--brand)]" />
          {t.dedupe}
        </label>
      </div>

      <div className="rounded-xl border border-line overflow-hidden">
        <div className="flex items-center gap-2 flex-wrap px-3 py-2 bg-muted border-b border-line">
          <span className="text-xs font-semibold text-ink">{t.result}</span>
          <span className="text-xs text-ink-3">{fill(t.stats.proxies, { n: parsed.entries.length.toLocaleString() })}</span>
          {parsed.duplicates > 0 && <span className="text-xs text-ink-3">· {fill(t.stats.duplicates, { n: parsed.duplicates.toLocaleString() })}</span>}
          <span className="ms-auto flex gap-2">
            <CopyButton text={output.text} label={t.copy} done={t.copied} className="bg-surface" />
            <button
              type="button"
              onClick={download}
              disabled={!parsed.entries.length}
              className="text-xs font-mono px-2.5 py-1 rounded-md border border-line-strong text-ink-2 hover:text-ink hover:border-ink-4 transition-colors bg-surface disabled:opacity-40"
            >
              {t.download} .{ext}
            </button>
          </span>
        </div>
        <pre dir="ltr" className="p-4 font-mono text-xs text-ink-2 overflow-auto whitespace-pre max-h-96 min-h-[6rem]">
          {parsed.entries.length ? output.text : <span className="text-ink-4">{t.empty}</span>}
        </pre>
      </div>

      <div className="mt-3 space-y-1">
        {output.colonLines.length > 0 && <p className="text-xs text-warn">{fill(t.colonWarning, { n: output.colonLines.length })}</p>}
        {parsed.ambiguous > 0 && <p className="text-xs text-warn">{fill(t.stats.ambiguous, { n: parsed.ambiguous })}</p>}
        {parsed.problems.length > 0 && (
          <details className="text-xs text-ink-3">
            <summary className="cursor-pointer text-bad">{fill(t.stats.skipped, { n: parsed.problems.length })}</summary>
            <ul className="mt-1 space-y-0.5 font-mono">
              {parsed.problems.slice(0, SHOWN_PROBLEMS).map(p => (
                <li key={p.line}>{fill(t.lineProblem, { line: p.line, problem: t.problems[p.problem] })}</li>
              ))}
              {parsed.problems.length > SHOWN_PROBLEMS && <li>…</li>}
            </ul>
          </details>
        )}
        <p className="text-xs text-ink-3 pt-2">{t.private}</p>
      </div>
    </div>
  )
}
