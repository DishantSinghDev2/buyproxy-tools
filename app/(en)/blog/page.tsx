import type { Metadata } from 'next'
import Link from 'next/link'
import { POSTS } from './posts'
import { siteUrl } from '../../lib/site'

export const metadata: Metadata = {
  // Same title as before the rename, minus the brand that the layout's title template used to add a second time.
  title: { absolute: 'Proxy & Networking Blog — BuyProxy Tools' },
  description:
    'In-depth guides on proxy testing, anonymity levels, residential vs datacenter proxies, SOCKS5 vs HTTP, DNS leaks, and IP address fundamentals.',
  keywords: ['proxy guide', 'proxy blog', 'how to use proxy', 'proxy tutorials', 'networking guides'],
  openGraph: {
    title: 'Proxy & Networking Blog — BuyProxy Tools',
    description: 'Guides on proxies, anonymity, IP addresses, and network privacy.',
    url: siteUrl('/blog'),
    type: 'website',
  },
  alternates: { canonical: siteUrl('/blog') },
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function BlogPage() {
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
      <div className="mb-10">
        <p className="text-xs font-mono text-brand-ink mb-3 tracking-widest uppercase">Blog</p>
        <h1 className="text-3xl md:text-4xl font-bold text-ink mb-3">Proxy &amp; Network Guides</h1>
        <p className="text-ink-2 text-base max-w-xl">
          In-depth articles on proxy types, anonymity, IP addresses, and network privacy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {POSTS.map(post => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group block p-6 rounded-2xl border border-line bg-surface hover:border-ink-4 transition-all duration-200"
          >
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {post.tags.slice(0, 2).map(tag => (
                <span
                  key={tag}
                  className="tag text-[10px] font-mono px-1.5 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h2 className="text-base font-bold text-ink mb-2 group-hover:text-brand-ink transition-colors leading-snug">
              {post.title}
            </h2>
            <p className="text-xs text-ink-3 leading-relaxed mb-4 line-clamp-3">{post.description}</p>
            <div className="flex items-center gap-3 text-xs text-ink-3 font-mono">
              <span>{formatDate(post.date)}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-16 p-6 rounded-2xl border border-line bg-muted text-center">
        <p className="text-sm font-semibold text-ink mb-1">Ready to test your proxies?</p>
        <p className="text-xs text-ink-2 mb-4">Free tools — no sign-up. Test HTTP, SOCKS4, and SOCKS5 in bulk.</p>
        <Link
          href="/tools/proxy-tester"
          className="btn-primary inline-block px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          Open Proxy Tester →
        </Link>
      </div>
    </main>
  )
}
