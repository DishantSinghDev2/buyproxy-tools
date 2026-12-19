import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { POSTS, getPost } from '../posts'
import ProductCta from '../../../components/ProductCta'
import { BUYPROXY_URL, siteUrl } from '../../../lib/site'

// The original posts, in their original order; their "Related Articles" lists are built from this.
const LEGACY_ORDER = [
  'how-to-test-if-your-proxy-is-working',
  'residential-vs-datacenter-proxies',
  'proxy-anonymity-levels-explained',
  'socks5-vs-http-proxy',
  'what-is-my-ip-address',
]

export function generateStaticParams() {
  return POSTS.map(p => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    openGraph: {
      title: post.title,
      description: post.description,
      url: siteUrl(`/blog/${post.slug}`),
      type: 'article',
      publishedTime: post.date,
    },
    alternates: { canonical: siteUrl(`/blog/${post.slug}`) },
  }
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    mainEntityOfPage: siteUrl(`/blog/${post.slug}`),
    author: { '@type': 'Organization', name: 'BuyProxy', url: BUYPROXY_URL },
    publisher: {
      '@type': 'Organization',
      name: 'BuyProxy',
      url: BUYPROXY_URL,
      logo: { '@type': 'ImageObject', url: siteUrl('/logo.png') },
    },
  }

  // The five original posts keep the three related links they always had (unchanged internal links for SEO).
  // Every post then gets more, picked by shared tags, newest first, up to six.
  const legacy = LEGACY_ORDER.includes(post.slug)
    ? LEGACY_ORDER.filter(s => s !== post.slug).slice(0, 3).map(s => getPost(s)).filter(p => p !== undefined)
    : []
  const byTags = POSTS.filter(p => p.slug !== post.slug && !legacy.includes(p))
    .map(p => ({ p, shared: p.tags.filter(t => post.tags.includes(t)).length }))
    .sort((a, b) => b.shared - a.shared || b.p.date.localeCompare(a.p.date))
    .map(x => x.p)
  const relatedPosts = [...legacy, ...byTags].slice(0, 6)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-ink-3 font-mono mb-8">
          <Link href="/" className="hover:text-ink transition-colors">Tools</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-ink transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-ink-2 truncate max-w-[200px]">{post.title}</span>
        </div>

        <div className="max-w-3xl">
          {/* Meta */}
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {post.tags.map(tag => (
              <span
                key={tag}
                className="tag text-[10px] font-mono px-1.5 py-0.5 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="text-2xl md:text-3xl font-bold text-ink mb-4 leading-tight">{post.title}</h1>

          {/* Date + read time */}
          <div className="flex items-center gap-3 text-xs text-ink-3 font-mono mb-8">
            <span>{formatDate(post.date)}</span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>

          {/* Content */}
          <div
            className="article"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* CTA */}
          <div className="mt-12 p-5 rounded-2xl border border-line bg-surface flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink mb-0.5">Ready to test your proxies?</p>
              <p className="text-xs text-ink-2">Free proxy tester · No sign-up · HTTP, SOCKS4, SOCKS5</p>
            </div>
            <Link
              href="/tools/proxy-tester"
              className="btn-primary flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
            >
              Try Proxy Tester →
            </Link>
          </div>

          <ProductCta
            className="mt-4"
            title="Need proxies for this?"
            detail="BuyProxy · 195+ countries · HTTP, HTTPS & SOCKS5 · $5 minimum top-up · credits never expire"
            productKey="residential"
            placement={`blog-${post.slug}`}
            label="Get Residential"
          />
        </div>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-16 max-w-5xl">
            <h2 className="text-lg font-bold text-ink mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedPosts.map(p => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="group block p-4 rounded-xl border border-line bg-surface hover:border-ink-4 transition-all duration-200"
                >
                  <p className="text-xs text-ink-3 font-mono mb-2">{p.readTime}</p>
                  <h3 className="text-sm font-semibold text-ink group-hover:text-brand-ink transition-colors leading-snug">
                    {p.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  )
}
