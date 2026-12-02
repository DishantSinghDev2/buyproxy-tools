import { buyproxyUrl, product } from '../lib/site'

/**
 * The BuyProxy call-to-action under each tool: the page's own headline, one line of facts,
 * the product's starting price and a button to its page on buyproxy.org.
 */
export default function ProductCta({
  title,
  detail,
  productKey,
  placement,
  label,
  path,
  className = 'mb-12',
}: {
  title: string
  detail: string
  productKey: string
  placement: string
  label?: string
  /** Link somewhere other than the product page, e.g. '/pricing'. */
  path?: string
  className?: string
}) {
  const p = product(productKey)
  return (
    <div
      className={`${className} p-5 rounded-2xl border border-line bg-muted flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink mb-0.5">{title}</p>
        <p className="text-xs text-ink-2">{detail}</p>
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 w-full sm:w-auto">
        <p className="text-left sm:text-right leading-tight">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-ink-3">{p.name} from</span>
          <span className="text-lg font-semibold text-ink">{p.price}</span>
          <span className="text-xs text-ink-3">{p.unit}</span>
        </p>
        <a
          href={buyproxyUrl(path ?? p.path, placement)}
          target="_blank"
          rel="noopener"
          className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap"
        >
          {label ?? `Get ${p.name}`} →
        </a>
      </div>
    </div>
  )
}
