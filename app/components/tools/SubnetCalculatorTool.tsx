'use client'

import { useMemo, useState } from 'react'
import { SOCKS5, SUBNET, fill, type SubnetStrings } from '../../i18n/tool-strings'
import {
  addressType, binaryMask, bits, blockInfo, formatCount, formatIp, parseBlock, parseIp, rangeToCidrs,
  reverseZone, split, toIp,
} from '../../lib/subnet'
import CopyButton from './CopyButton'

const INPUT = 'w-full min-w-0 bg-background border border-line-strong rounded-lg px-4 py-2.5 text-sm text-ink font-mono placeholder-ink-4 focus:outline-none focus:border-brand transition-colors'
const EXAMPLES = ['192.168.1.0/24', '10.0.0.0/8', '172.16.5.4 255.255.240.0', '2001:db8::/48']
const SPLIT_LIMIT = 256

function Field({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="p-3 rounded-xl border border-line bg-muted min-w-0">
      <p className="text-xs text-ink-3 font-mono mb-1">{label}</p>
      <p className={`text-sm text-ink font-medium break-all ${mono ? 'font-mono' : ''}`} dir={mono ? 'ltr' : undefined}>{value}</p>
    </div>
  )
}

/** `copy` is the Copy button's text and its "Copied" state, shared with the other tools' strings. */
export default function SubnetCalculatorTool({ t = SUBNET, lang, copy = [SOCKS5.copy, SOCKS5.copied] }: { t?: SubnetStrings; lang?: string; copy?: [string, string] }) {
  const [input, setInput] = useState('192.168.1.0/24')
  const [splitPrefix, setSplitPrefix] = useState<number | null>(null)
  const [rangeStart, setRangeStart] = useState('')
  const [rangeEnd, setRangeEnd] = useState('')

  const parsed = useMemo(() => (input.trim() ? parseBlock(input) : null), [input])
  const block = parsed && typeof parsed === 'object' ? parsed : null
  const info = useMemo(() => (block ? blockInfo(block) : null), [block])
  const error = typeof parsed === 'string' ? parsed : null

  const maxBits = info ? bits(info.family) : 32
  const defaultSplit = info ? Math.min(info.prefix + (info.family === 4 ? 2 : 16), maxBits) : 0
  const chosenSplit = info && splitPrefix !== null && splitPrefix > info.prefix && splitPrefix <= maxBits ? splitPrefix : defaultSplit
  const splitResult = useMemo(
    () => (info && chosenSplit > info.prefix ? split(info, chosenSplit, SPLIT_LIMIT) : null),
    [info, chosenSplit],
  )

  const range = useMemo(() => {
    if (!rangeStart.trim() || !rangeEnd.trim()) return null
    const a = parseIp(rangeStart)
    const b = parseIp(rangeEnd)
    if (!a || !b || a.family !== b.family || a.value > b.value) return 'error' as const
    return { family: a.family, blocks: rangeToCidrs(a.family, a.value, b.value) }
  }, [rangeStart, rangeEnd])

  const ip = (v: bigint) => (info ? formatIp(toIp(info.family, v)) : '')
  const n = (v: bigint) => formatCount(v, lang)

  const fields = info
    ? [
        { label: t.fields.network, value: `${ip(info.network)}/${info.prefix}` },
        { label: info.family === 4 ? t.fields.broadcast : t.fields.last, value: ip(info.last) },
        { label: t.fields.firstUsable, value: ip(info.firstUsable) },
        { label: t.fields.lastUsable, value: ip(info.lastUsable) },
        { label: t.fields.total, value: n(info.total) },
        { label: t.fields.usable, value: n(info.usable) },
        ...(info.family === 4
          ? [
              { label: t.fields.mask, value: ip(info.mask) },
              { label: t.fields.wildcard, value: ip(~info.mask & 0xffffffffn) },
              { label: t.fields.binary, value: binaryMask(info.mask) },
            ]
          : [{ label: t.fields.expanded, value: formatIp(toIp(6, info.network), true) }]),
        { label: t.fields.prefix, value: `/${info.prefix}` },
        { label: t.fields.type, value: t.types[addressType(info)], mono: false },
        { label: t.fields.reverse, value: reverseZone(info) },
      ]
    : []

  const notes: string[] = []
  if (block && info) {
    if (block.defaulted) notes.push(fill(t.notes.defaulted, { prefix: info.prefix }))
    else if (info.hostBits) notes.push(fill(t.notes.hostBits, { address: formatIp(toIp(info.family, block.address)), network: `${ip(info.network)}/${info.prefix}` }))
    if (info.family === 4 && info.prefix === 31) notes.push(t.notes.p31)
    if (info.prefix === maxBits) notes.push(t.notes.p32)
  }

  const splitOptions = info ? Array.from({ length: Math.min(maxBits - info.prefix, info.family === 4 ? 32 : 64) }, (_, i) => info.prefix + i + 1) : []
  const splitText = splitResult && info
    ? splitResult.subnets.map(s => `${formatIp(toIp(info.family, s))}/${chosenSplit}`).join('\n')
    : ''

  return (
    <div className="w-full max-w-3xl mx-auto">
      <input value={input} onChange={e => setInput(e.target.value)} placeholder={t.placeholder} spellCheck={false} autoComplete="off" dir="ltr" className={INPUT} />
      <div className="flex items-center gap-2 flex-wrap mt-3 mb-6">
        <span className="text-xs text-ink-3 font-mono">{t.examples}</span>
        {EXAMPLES.map(x => (
          <button key={x} type="button" onClick={() => { setInput(x); setSplitPrefix(null) }} className="text-xs font-mono text-brand-ink hover:underline" dir="ltr">{x}</button>
        ))}
      </div>

      {error && <div className="p-4 rounded-xl border border-bad/30 bg-bad/5 text-sm text-bad mb-6">{t.errors[error]}</div>}

      {info && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            {fields.map(f => <Field key={f.label} {...f} />)}
          </div>
          {notes.map(x => <p key={x} className="text-xs text-ink-3 mb-1">{x}</p>)}

          {splitOptions.length > 0 && splitResult && (
            <div className="mt-8">
              <div className="flex items-center gap-3 flex-wrap mb-3">
                <label className="flex items-center gap-2 text-sm text-ink">
                  {t.split}
                  <select
                    value={chosenSplit}
                    onChange={e => setSplitPrefix(Number(e.target.value))}
                    className="bg-background border border-line-strong rounded-lg px-2 py-1.5 text-sm text-ink font-mono focus:outline-none focus:border-brand"
                    dir="ltr"
                  >
                    {splitOptions.map(p => <option key={p} value={p}>/{p}</option>)}
                  </select>
                </label>
                <span className="text-xs text-ink-3">
                  {fill(t.splitCount, { count: n(splitResult.count), size: n(1n << BigInt(maxBits - chosenSplit)) })}
                </span>
                <CopyButton text={splitText} label={copy[0]} done={copy[1]} className="ms-auto" />
              </div>
              <div className="overflow-x-auto rounded-xl border border-line max-h-96 overflow-y-auto">
                <table className="w-full text-sm text-start">
                  <thead className="bg-muted sticky top-0">
                    <tr>
                      <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start">{t.columns.subnet}</th>
                      <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start">{t.columns.range}</th>
                      <th scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-end">{t.columns.hosts}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {splitResult.subnets.map(s => {
                      const sub = blockInfo({ family: info.family, address: s, prefix: chosenSplit })
                      return (
                        <tr key={s.toString()} className="border-t border-line">
                          <td className="px-3 py-1.5 text-xs font-mono text-ink" dir="ltr">{ip(s)}/{chosenSplit}</td>
                          <td className="px-3 py-1.5 text-xs font-mono text-ink-2" dir="ltr">{ip(sub.firstUsable)} – {ip(sub.lastUsable)}</td>
                          <td className="px-3 py-1.5 text-xs font-mono text-ink-3 text-end">{n(sub.usable)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              {splitResult.count > BigInt(SPLIT_LIMIT) && (
                <p className="text-xs text-ink-3 mt-2">{fill(t.splitShowing, { shown: n(BigInt(SPLIT_LIMIT)), count: n(splitResult.count) })}</p>
              )}
            </div>
          )}
        </>
      )}

      <div className="mt-10 pt-6 border-t border-line">
        <p className="text-sm font-semibold text-ink mb-3">{t.rangeTitle}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label>
            <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.rangeStart}</span>
            <input value={rangeStart} onChange={e => setRangeStart(e.target.value)} placeholder="10.0.0.5" spellCheck={false} dir="ltr" className={INPUT} />
          </label>
          <label>
            <span className="block text-xs text-ink-3 font-mono mb-1.5">{t.rangeEnd}</span>
            <input value={rangeEnd} onChange={e => setRangeEnd(e.target.value)} placeholder="10.0.0.200" spellCheck={false} dir="ltr" className={INPUT} />
          </label>
        </div>
        {range === 'error' && <p className="text-xs text-bad mt-3">{t.rangeError}</p>}
        {range && range !== 'error' && (
          <div className="mt-3">
            <p className="text-xs text-ink-3 mb-2">{fill(t.rangeResult, { count: range.blocks.length })}</p>
            <pre dir="ltr" className="bg-muted border border-line rounded-xl p-3 font-mono text-xs text-ink-2 max-h-64 overflow-auto">
              {range.blocks.map(b => `${formatIp(toIp(range.family, b.network))}/${b.prefix}`).join('\n')}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
