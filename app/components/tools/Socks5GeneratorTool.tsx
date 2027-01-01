'use client'

import { useMemo, useState } from 'react'
import { SOCKS5, fill, type Socks5Strings } from '../../i18n/tool-strings'
import { isHostLike, parseProxyLine } from '../../lib/proxy-line'
import { SNIPPET_KEYS, SOCKS5_EXAMPLE, buildSocks5Snippets, type SnippetKey, type Socks5Settings } from '../../lib/socks5-snippets'
import CopyButton from './CopyButton'

const INPUT = 'w-full min-w-0 bg-background border border-line-strong rounded-lg px-3 py-2 text-sm text-ink font-mono placeholder-ink-4 focus:outline-none focus:border-brand transition-colors'

export default function Socks5GeneratorTool({ t = SOCKS5 }: { t?: Socks5Strings }) {
  const [settings, setSettings] = useState<Socks5Settings>(SOCKS5_EXAMPLE)
  const [line, setLine] = useState('')
  const [lineError, setLineError] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [tab, setTab] = useState<SnippetKey>('url')

  const snippets = useMemo(() => buildSocks5Snippets(settings), [settings])
  const isExample = settings.host === SOCKS5_EXAMPLE.host && settings.username === SOCKS5_EXAMPLE.username
  const set = (patch: Partial<Socks5Settings>) => setSettings(s => ({ ...s, ...patch }))

  const paste = (value: string) => {
    setLine(value)
    const parsed = value.trim() ? parseProxyLine(value.split('\n')[0]) : null
    if (!value.trim()) { setLineError(false); return }
    if (!parsed?.entry) { setLineError(true); return }
    setLineError(false)
    const e = parsed.entry
    set({
      host: e.host,
      port: String(e.port),
      username: e.username ?? '',
      password: e.password ?? '',
      ...(e.scheme === 'socks5' ? { remoteDns: false } : e.scheme === 'socks5h' ? { remoteDns: true } : {}),
    })
  }

  const ipHost = /^[\d.]+$/.test(settings.host) || settings.host.includes(':')
  const notes: string[] = []
  if (tab === 'proxychains') {
    if (!ipHost && isHostLike(settings.host)) notes.push(fill(t.proxychainsHost, { host: settings.host }))
    if (/\s/.test(settings.username + settings.password)) notes.push(t.proxychainsSpace)
  }
  if (tab === 'go' && !settings.remoteDns) notes.push(t.goNote)

  return (
    <div className="w-full max-w-3xl mx-auto">
      <label className="block mb-4">
        <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.paste}</span>
        <input
          value={line}
          onChange={e => paste(e.target.value)}
          placeholder={t.pastePlaceholder}
          spellCheck={false}
          autoComplete="off"
          dir="ltr"
          className={INPUT}
        />
        <span className={`block text-xs mt-1.5 ${lineError ? 'text-bad' : 'text-ink-3'}`}>{lineError ? t.pasteError : t.pasteHint}</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-3 mb-3">
        <label>
          <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.host}</span>
          <input value={settings.host} onChange={e => set({ host: e.target.value.trim() })} spellCheck={false} autoComplete="off" dir="ltr" className={INPUT} />
        </label>
        <label>
          <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.port}</span>
          <input value={settings.port} onChange={e => set({ port: e.target.value.replace(/\D/g, '').slice(0, 5) })} inputMode="numeric" dir="ltr" className={INPUT} />
        </label>
        <label>
          <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.username} <span className="text-ink-4">({t.optional})</span></span>
          <input value={settings.username} onChange={e => set({ username: e.target.value })} spellCheck={false} autoComplete="off" dir="ltr" className={INPUT} />
        </label>
        <label>
          <span className="flex items-center justify-between text-xs text-ink-3 font-mono mb-1.5">
            <span>{t.password} <span className="text-ink-4">({t.optional})</span></span>
            <button type="button" onClick={() => setShowPassword(v => !v)} className="text-brand-ink hover:underline">{showPassword ? t.hide : t.show}</button>
          </span>
          <input
            type={showPassword ? 'text' : 'password'}
            value={settings.password}
            onChange={e => set({ password: e.target.value })}
            spellCheck={false}
            autoComplete="off"
            dir="ltr"
            className={INPUT}
          />
        </label>
      </div>

      <label className="flex items-start gap-2.5 mb-6 cursor-pointer">
        <input type="checkbox" checked={settings.remoteDns} onChange={e => set({ remoteDns: e.target.checked })} className="mt-0.5 accent-[var(--brand)]" />
        <span>
          <span className="block text-sm text-ink">{t.remoteDns}</span>
          <span className="block text-xs text-ink-3">{t.remoteDnsHint}</span>
        </span>
      </label>

      {isExample && <p className="text-xs text-warn mb-3">{t.example}</p>}

      <div className="rounded-xl border border-line overflow-hidden">
        <div role="tablist" className="flex flex-wrap gap-1 p-2 bg-muted border-b border-line">
          {SNIPPET_KEYS.map(key => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`text-xs px-2.5 py-1.5 rounded-md transition-colors ${tab === key ? 'bg-surface text-ink font-semibold border border-line' : 'text-ink-3 hover:text-ink border border-transparent'}`}
            >
              {t.snippets[key]}
            </button>
          ))}
        </div>
        {/* The code is always left-to-right, so its copy button stays on the right, over the padding kept for it. */}
        <div className="relative">
          <pre dir="ltr" className="p-4 pe-20 font-mono text-xs text-ink-2 overflow-x-auto whitespace-pre min-h-[5rem]">{snippets[tab]}</pre>
          <CopyButton text={snippets[tab]} label={t.copy} done={t.copied} className="absolute top-3 right-3 bg-surface" />
        </div>
      </div>
      {notes.map(n => <p key={n} className="text-xs text-warn mt-2">{n}</p>)}

      <p className="text-xs text-ink-3 mt-4">{t.private}</p>
    </div>
  )
}
