import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { POSTS, getPost } from '../posts'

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
      url: `https://tools.vproxies.app/blog/${post.slug}`,
      type: 'article',
      publishedTime: post.date,
    },
    alternates: { canonical: `https://tools.vproxies.app/blog/${post.slug}` },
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
    author: { '@type': 'Organization', name: 'v-proxies' },
    publisher: { '@type': 'Organization', name: 'v-proxies', url: 'https://v-proxies.com' },
  }

  const relatedPosts = POSTS.filter(p => p.slug !== post.slug).slice(0, 3)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-8">
          <Link href="/" className="hover:text-white transition-colors">Tools</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-[#9ca3af] truncate max-w-[200px]">{post.title}</span>
        </div>

        <div className="max-w-3xl">
          {/* Meta */}
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {post.tags.map(tag => (
              <span
                key={tag}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                style={{ background: '#22c55e20', color: '#22c55e', border: '1px solid #22c55e30' }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">{post.title}</h1>

          {/* Date + read time */}
          <div className="flex items-center gap-3 text-xs text-[#6b7280] font-mono mb-8">
            <span>{formatDate(post.date)}</span>
            <span>·</span>
            <span>{post.readTime}</span>
          </div>

          {/* Content */}
          <div
            className="prose prose-invert max-w-none prose-headings:text-white prose-p:text-[#9ca3af] prose-p:leading-relaxed prose-li:text-[#9ca3af] prose-strong:text-white prose-a:text-[#22c55e] prose-a:no-underline hover:prose-a:underline prose-code:text-[#22c55e] prose-code:bg-[#0a0a0a] prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-[#0a0a0a] prose-pre:border prose-pre:border-[#1a1a1a] prose-table:text-sm prose-thead:text-[#6b7280] prose-td:text-[#9ca3af] prose-th:text-[#6b7280]"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* CTA */}
          <div className="mt-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-white mb-0.5">Ready to test your proxies?</p>
              <p className="text-xs text-[#9ca3af]">Free proxy tester · No sign-up · HTTP, SOCKS4, SOCKS5</p>
            </div>
            <Link
              href="/tools/proxy-tester"
              className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
              style={{ background: '#22c55e', color: '#000' }}
            >
              Try Proxy Tester →
            </Link>
          </div>
        </div>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-16 max-w-5xl">
            <h2 className="text-lg font-bold text-white mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedPosts.map(p => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="group block p-4 rounded-xl border border-[#1a1a1a] bg-[#0f0f0f] hover:border-[#22c55e40] transition-all duration-200"
                >
                  <p className="text-xs text-[#6b7280] font-mono mb-2">{p.readTime}</p>
                  <h3 className="text-sm font-semibold text-white group-hover:text-[#22c55e] transition-colors leading-snug">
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
