import type { Metadata } from 'next'
import Link from 'next/link'
import { arrow } from '../../components/LocalProducts'
import { getDictionary, getLocalPosts } from '../../i18n/content'
import { formatDate, localPath, openGraphBase } from '../../i18n/locales'
import { siteUrl } from '../../lib/site'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  const { blog } = getDictionary(lang)
  const url = siteUrl(localPath(lang, '/blog'))
  return {
    title: blog.title,
    description: blog.description,
    keywords: blog.keywords,
    openGraph: { ...openGraphBase(lang), title: blog.title, description: blog.description, url, type: 'website' },
    alternates: { canonical: url },
  }
}

export default async function LocalizedBlog({ params }: Props) {
  const { lang } = await params
  const { blog } = getDictionary(lang)
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
      <div className="mb-10">
        <p className="text-xs font-mono text-brand-ink mb-3 tracking-widest uppercase">{blog.eyebrow}</p>
        <h1 className="text-3xl md:text-4xl font-bold text-ink mb-3">{blog.h1}</h1>
        <p className="text-ink-2 text-base max-w-xl">{blog.intro}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {getLocalPosts(lang).map(post => (
          <Link
            key={post.slug}
            href={localPath(lang, `/blog/${post.slug}`)}
            className="group block p-6 rounded-2xl border border-line bg-surface hover:border-ink-4 transition-all duration-200"
          >
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {post.tags.slice(0, 2).map(tag => (
                <span key={tag} className="tag text-[10px] font-mono px-1.5 py-0.5 rounded">{tag}</span>
              ))}
            </div>
            <h2 className="text-base font-bold text-ink mb-2 group-hover:text-brand-ink transition-colors leading-snug">{post.title}</h2>
            <p className="text-xs text-ink-3 leading-relaxed mb-4 line-clamp-3">{post.description}</p>
            <div className="flex items-center gap-3 text-xs text-ink-3 font-mono">
              <span>{formatDate(lang, post.date)}</span>
              <span>·</span>
              <span>{blog.readTime.replace('{n}', String(post.minutes))}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-16 p-6 rounded-2xl border border-line bg-muted text-center">
        <p className="text-sm font-semibold text-ink mb-1">{blog.testCta.title}</p>
        <p className="text-xs text-ink-2 mb-4">{blog.testCta.detail}</p>
        <Link href={localPath(lang, '/tools/proxy-tester')} className="btn-primary inline-block px-5 py-2 rounded-lg text-sm font-semibold transition-colors">
          {blog.testCta.button} {arrow(lang)}
        </Link>
      </div>
    </main>
  )
}
