import type { Block } from '../i18n/content'
import { chipStyle, tint } from '../lib/tint'

const RISK_COLOR = { critical: 'var(--bad)', high: 'var(--warn)', medium: 'var(--brand-ink)' }

/** How <strong>, <code> and links look inside text from the content files. */
const RICH = '[&_strong]:text-ink [&_strong]:font-semibold [&_code]:text-brand-ink [&_code]:break-words [&_a]:text-brand-ink [&_a]:underline'

/** Text from content/<lang>/ui.json that may hold <strong>, <code> and links. */
export function Html({ html, className }: { html: string; className: string }) {
  return <p className={`${className} [&_strong]:text-ink [&_strong]:font-semibold [&_code]:text-brand-ink [&_a]:text-brand-ink [&_a]:underline`} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Renders a tool page's sections with the same markup the English tool pages use. */
export default function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => <Section key={i} block={block} first={i === 0} />)
}

function Section({ block, first }: { block: Block; first: boolean }) {
  switch (block.type) {
    case 'h2':
      return <h2 className={`text-xl font-bold text-ink mb-4 ${first ? '' : 'mt-8'}`}>{block.text}</h2>
    case 'p':
      return <Html html={block.html} className="text-ink-2 text-sm leading-relaxed mb-6" />
    case 'steps':
      return (
        <div className="space-y-3 mb-6">
          {block.items.map(({ title, desc }, i) => (
            <div key={title} className="flex gap-4">
              <div className="tag w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</div>
              <div>
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="text-xs text-ink-2 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      )
    case 'levels':
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {block.items.map(({ title, desc, color }) => (
            <div key={title} className="p-4 rounded-xl border"
              style={{ borderColor: tint(`var(--${color})`, 19), background: tint(`var(--${color})`, 3) }}>
              <p className="text-sm font-bold mb-1" style={{ color: `var(--${color})` }}>{title}</p>
              <p className="text-xs text-ink-2 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      )
    case 'formats':
      return (
        <div dir="ltr" className="bg-surface border border-line rounded-xl p-4 mb-6 font-mono text-xs space-y-1.5 overflow-x-auto">
          {block.lines.map(line => <div key={line} className="text-brand-ink">{line}</div>)}
        </div>
      )
    case 'cards':
      return (
        <div className={`grid grid-cols-1 ${block.items[0]?.icon ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4 mb-6`}>
          {block.items.map(({ icon, title, desc }) => (
            <div key={title} className="p-4 rounded-xl border border-line bg-muted">
              {icon && <p className="text-lg mb-2">{icon}</p>}
              <p className="text-sm font-bold text-ink mb-1">{title}</p>
              <p className="text-xs text-ink-2 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      )
    case 'tips':
      return (
        <ul className="space-y-2 mb-8 text-sm text-ink-2">
          {block.items.map(tip => (
            <li key={tip} className="flex gap-2">
              <span className="text-brand-ink flex-shrink-0 mt-0.5 rtl:-scale-x-100">›</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      )
    case 'leaks':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {block.items.map(({ title, color, points }) => (
            <div key={title} className="p-4 rounded-xl border bg-muted" style={{ borderColor: tint(`var(--${color})`, 19) }}>
              <p className="text-sm font-bold mb-2" style={{ color: `var(--${color})` }}>{title}</p>
              <ul className="space-y-1">
                {points.map(point => (
                  <li key={point} className="text-xs text-ink-2 flex gap-2">
                    <span className="rtl:-scale-x-100" style={{ color: `var(--${color})` }}>›</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )
    case 'samples':
      return (
        <div className="bg-muted border border-line rounded-xl p-4 mb-6 font-mono text-xs space-y-3">
          {block.items.map(({ label, code }) => (
            <div key={label}>
              <p className="text-ink-3 mb-1">{label}</p>
              <p dir="ltr" className="text-brand-ink break-all leading-relaxed">{code}</p>
            </div>
          ))}
        </div>
      )
    case 'ports':
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {block.items.map(({ port, name, desc }) => (
            <div key={port} className="p-4 rounded-xl border border-line bg-muted">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm font-bold text-ink">{port}</span>
                <span className="text-xs text-brand-ink">{name}</span>
              </div>
              <p className="text-xs text-ink-3">{desc}</p>
            </div>
          ))}
        </div>
      )
    case 'risks':
      return (
        <div className="space-y-3 mb-6">
          {block.items.map(({ header, risk, level, desc }) => (
            <div key={header} className="p-4 rounded-xl border border-line bg-muted">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm text-ink">{header}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono" style={chipStyle(RISK_COLOR[level])}>{risk}</span>
              </div>
              <p className="text-xs text-ink-2">{desc}</p>
            </div>
          ))}
        </div>
      )
    case 'h3':
      return <h3 className="text-base font-semibold text-ink mb-3 mt-6">{block.text}</h3>
    case 'list':
      return (
        <ul className="space-y-2 mb-6 text-sm text-ink-2 leading-relaxed">
          {block.items.map(item => (
            <li key={item} className="flex gap-2">
              <span className="text-brand-ink flex-shrink-0 rtl:-scale-x-100">›</span>
              <span className={RICH} dangerouslySetInnerHTML={{ __html: item }} />
            </li>
          ))}
        </ul>
      )
    case 'table':
      return (
        <div className="mb-6 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm text-start">
            <thead className="bg-muted">
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col" className="px-3 py-2 text-xs font-semibold text-ink text-start align-bottom">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-line align-top">
                  {row.map((cell, c) => c === 0
                    ? <th key={c} scope="row" className={`px-3 py-2 text-xs font-medium text-ink text-start ${RICH}`} dangerouslySetInnerHTML={{ __html: cell }} />
                    : <td key={c} className={`px-3 py-2 text-xs text-ink-2 leading-relaxed ${RICH}`} dangerouslySetInnerHTML={{ __html: cell }} />)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'code':
      return (
        <div className="mb-6">
          {block.label && <p className="text-xs text-ink-3 mb-1.5">{block.label}</p>}
          <pre dir="ltr" className="bg-muted border border-line rounded-xl p-4 font-mono text-xs text-ink-2 overflow-x-auto whitespace-pre">{block.code}</pre>
        </div>
      )
    case 'speeds':
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {block.items.map(({ type, dl, ping, use, color }) => (
            <div key={type} className="p-4 rounded-xl border bg-muted" style={{ borderColor: tint(`var(--${color})`, 19) }}>
              <p className="text-sm font-bold mb-2" style={{ color: `var(--${color})` }}>{type}</p>
              <div className="space-y-1.5 text-xs text-ink-2">
                <p>{block.download} <span className="text-ink">{dl}</span></p>
                <p>{block.ping} <span className="text-ink">{ping}</span></p>
                <p className="mt-2 text-ink-3">{use}</p>
              </div>
            </div>
          ))}
        </div>
      )
  }
}
