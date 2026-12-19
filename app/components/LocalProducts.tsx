import { localBuyproxyUrl, localProduct, type ProductStrings } from '../i18n/products'
import { DEDICATED_PRODUCTS, PER_GB_PRODUCTS } from '../lib/site'

/** ProductCta and ProductGrid for the localized pages: same layout, text in the page's language. */

export function arrow(lang: string): string {
  return lang === 'ar' ? '←' : '→'
}

export function LocalProductCta({ lang, t, title, detail, productKey, placement, label, path, className = 'mb-12' }: {
  lang: string
  t: ProductStrings
  title: string
  detail: string
  productKey: string
  placement: string
  label: string
  path?: string
  className?: string
}) {
  const p = localProduct(productKey, t)
  return (
    <div className={`${className} p-5 rounded-2xl border border-line bg-muted flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink mb-0.5">{title}</p>
        <p className="text-xs text-ink-2">{detail}</p>
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 w-full sm:w-auto">
        <p className="text-start sm:text-end leading-tight">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-ink-3">{t.ctaFrom.replace('{name}', p.name)}</span>
          <span dir="ltr">
            <span className="text-lg font-semibold text-ink">{p.price}</span>
            <span className="text-xs text-ink-3">{p.unit}</span>
          </span>
        </p>
        <a
          href={localBuyproxyUrl(lang, path ?? p.path, placement)}
          target="_blank"
          rel="noopener"
          className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap"
        >
          {label} {arrow(lang)}
        </a>
      </div>
    </div>
  )
}

function Card({ lang, t, productKey, placement }: { lang: string; t: ProductStrings; productKey: string; placement: string }) {
  const p = localProduct(productKey, t)
  const [before, after] = t.cardFrom.split('{price}')
  return (
    <a
      href={localBuyproxyUrl(lang, p.path, placement)}
      target="_blank"
      rel="noopener"
      className="group flex flex-col p-4 rounded-xl border border-line bg-surface hover:border-ink-4 transition-colors"
    >
      <p className="text-sm font-semibold text-ink group-hover:text-brand-ink transition-colors">{p.name}</p>
      <p className="mt-1 mb-3 text-xs text-ink-3 leading-relaxed flex-1">{p.blurb}</p>
      <p className="text-xs text-ink-3">
        {before}
        <span dir="ltr"><span className="text-base font-semibold text-ink">{p.price}</span>{p.unit}</span>
        {after}
      </p>
    </a>
  )
}

export function LocalProductGrid({ lang, t, placement }: { lang: string; t: ProductStrings; placement: string }) {
  return (
    <div>
      <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">{t.perGb}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {PER_GB_PRODUCTS.map(p => <Card key={p.key} lang={lang} t={t} productKey={p.key} placement={placement} />)}
      </div>
      <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mt-8 mb-3">{t.dedicated}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DEDICATED_PRODUCTS.map(p => <Card key={p.key} lang={lang} t={t} productKey={p.key} placement={placement} />)}
      </div>
    </div>
  )
}
