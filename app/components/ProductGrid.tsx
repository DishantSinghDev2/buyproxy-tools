import { DEDICATED_PRODUCTS, PER_GB_PRODUCTS, buyproxyUrl, type BuyProxyProduct } from '../lib/site'

function ProductCard({ p, placement }: { p: BuyProxyProduct; placement: string }) {
  return (
    <a
      href={buyproxyUrl(p.path, placement)}
      target="_blank"
      rel="noopener"
      className="group flex flex-col p-4 rounded-xl border border-line bg-surface hover:border-ink-4 transition-colors"
    >
      <p className="text-sm font-semibold text-ink group-hover:text-brand-ink transition-colors">{p.name}</p>
      <p className="mt-1 mb-3 text-xs text-ink-3 leading-relaxed flex-1">{p.blurb}</p>
      <p className="text-xs text-ink-3">
        from <span className="text-base font-semibold text-ink">{p.price}</span>
        {p.unit}
      </p>
    </a>
  )
}

/** Every BuyProxy product with its starting price, each card linking to its page on buyproxy.org. */
export default function ProductGrid({ placement, showDedicated = true }: { placement: string; showDedicated?: boolean }) {
  return (
    <div>
      <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">Pay per GB · credits never expire</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {PER_GB_PRODUCTS.map(p => (
          <ProductCard key={p.key} p={p} placement={placement} />
        ))}
      </div>
      {showDedicated && (
        <>
          <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mt-8 mb-3">Dedicated IPs, unlimited and API</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {DEDICATED_PRODUCTS.map(p => (
              <ProductCard key={p.key} p={p} placement={placement} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
