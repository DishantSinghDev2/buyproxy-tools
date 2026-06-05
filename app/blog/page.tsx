import type { Metadata } from 'next'
import Link from 'next/link'
import { POSTS } from './posts'

export const metadata: Metadata = {
  title: 'Proxy & Networking Blog — v-proxies Tools',
  description:
    'In-depth guides on proxy testing, anonymity levels, residential vs datacenter proxies, SOCKS5 vs HTTP, DNS leaks, and IP address fundamentals.',
  keywords: ['proxy guide', 'proxy blog', 'how to use proxy', 'proxy tutorials', 'networking guides'],
  openGraph: {
    title: 'Proxy & Networking Blog — v-proxies Tools',
    description: 'Guides on proxies, anonymity, IP addresses, and network privacy.',
    url: 'https://tools.vproxies.app/blog',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/blog' },
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function BlogPage() {
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
      <div className="mb-10">
        <p className="text-xs font-mono text-[#22c55e] mb-3 tracking-widest uppercase">Blog</p>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">Proxy &amp; Network Guides</h1>
        <p className="text-[#9ca3af] text-base max-w-xl">
          In-depth articles on proxy types, anonymity, IP addresses, and network privacy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {POSTS.map(post => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group block p-6 rounded-2xl border border-[#1a1a1a] bg-[#0f0f0f] hover:border-[#22c55e40] transition-all duration-200"
          >
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {post.tags.slice(0, 2).map(tag => (
                <span
                  key={tag}
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                  style={{ background: '#22c55e20', color: '#22c55e', border: '1px solid #22c55e30' }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <h2 className="text-base font-bold text-white mb-2 group-hover:text-[#22c55e] transition-colors leading-snug">
              {post.title}
            </h2>
            <p className="text-xs text-[#6b7280] leading-relaxed mb-4 line-clamp-3">{post.description}</p>
            <div className="flex items-center gap-3 text-xs text-[#4b5563] font-mono">
              <span>{formatDate(post.date)}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-16 p-6 rounded-2xl border border-[#22c55e20] bg-[#22c55e08] text-center">
        <p className="text-sm font-semibold text-white mb-1">Ready to test your proxies?</p>
        <p className="text-xs text-[#9ca3af] mb-4">Free tools — no sign-up. Test HTTP, SOCKS4, and SOCKS5 in bulk.</p>
        <Link
          href="/tools/proxy-tester"
          className="inline-block px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
          style={{ background: '#22c55e', color: '#000' }}
        >
          Open Proxy Tester →
        </Link>
      </div>
    </main>
  )
}
