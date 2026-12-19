import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { POSTS } from '../../../(en)/blog/posts'
import { LocalProductCta, arrow } from '../../../components/LocalProducts'
import { getDictionary, getLocalPosts, relatedLocalPosts } from '../../../i18n/content'
import { formatDate, getLocale, localPath, openGraphBase } from '../../../i18n/locales'
import { BUYPROXY_URL, siteUrl } from '../../../lib/site'

type Props = { params: Promise<{ lang: string; slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return POSTS.map(p => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  const post = getLocalPosts(lang).find(p => p.slug === slug)
  if (!post) return {}
  const url = siteUrl(localPath(lang, `/blog/${slug}`))
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    openGraph: { ...openGraphBase(lang), title: post.title, description: post.description, url, type: 'article', publishedTime: post.date },
    alternates: { canonical: url },
  }
}

export default async function LocalizedPost({ params }: Props) {
  const { lang, slug } = await params
  const post = getLocalPosts(lang).find(p => p.slug === slug)
  if (!post) notFound()
  const { blog, products, toolsCrumb } = getDictionary(lang)
  const url = siteUrl(localPath(lang, `/blog/${slug}`))

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    inLanguage: getLocale(lang)?.htmlLang ?? lang,
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: url,
    translationOfWork: { '@type': 'Article', '@id': siteUrl(`/blog/${slug}`) },
    author: { '@type': 'Organization', name: 'BuyProxy', url: BUYPROXY_URL },
    publisher: {
      '@type': 'Organization',
      name: 'BuyProxy',
      url: BUYPROXY_URL,
      logo: { '@type': 'ImageObject', url: siteUrl('/logo.png') },
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="flex items-center gap-2 text-xs text-ink-3 font-mono mb-8">
          <Link href={localPath(lang, '/')} className="hover:text-ink transition-colors">{toolsCrumb}</Link>
          <span>/</span>
          <Link href={localPath(lang, '/blog')} className="hover:text-ink transition-colors">{blog.crumb}</Link>
          <span>/</span>
          <span className="text-ink-2 truncate max-w-[200px]">{post.title}</span>
        </div>

        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {post.tags.map(tag => (
              <span key={tag} className="tag text-[10px] font-mono px-1.5 py-0.5 rounded">{tag}</span>
            ))}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-ink mb-4 leading-tight">{post.title}</h1>

          <div className="flex items-center gap-3 text-xs text-ink-3 font-mono mb-8">
            <span>{formatDate(lang, post.date)}</span>
            <span>·</span>
            <span>{blog.readTime.replace('{n}', String(post.minutes))}</span>
          </div>

          <div className="article" dangerouslySetInnerHTML={{ __html: post.content }} />

          <div className="mt-12 p-5 rounded-2xl border border-line bg-surface flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink mb-0.5">{blog.postCta.title}</p>
              <p className="text-xs text-ink-2">{blog.postCta.detail}</p>
            </div>
            <Link href={localPath(lang, '/tools/proxy-tester')} className="btn-primary flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold">
              {blog.postCta.button} {arrow(lang)}
            </Link>
          </div>

          <LocalProductCta
            lang={lang}
            t={products}
            className="mt-4"
            title={blog.productCta.title}
            detail={blog.productCta.detail}
            label={blog.productCta.label}
            productKey="residential"
            placement={`blog-${slug}`}
          />
        </div>

        <div className="mt-16 max-w-5xl">
          <h2 className="text-lg font-bold text-ink mb-6">{blog.related}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedLocalPosts(lang, slug).map(p => (
              <Link
                key={p.slug}
                href={localPath(lang, `/blog/${p.slug}`)}
                className="group block p-4 rounded-xl border border-line bg-surface hover:border-ink-4 transition-all duration-200"
              >
                <p className="text-xs text-ink-3 font-mono mb-2">{blog.readTime.replace('{n}', String(p.minutes))}</p>
                <h3 className="text-sm font-semibold text-ink group-hover:text-brand-ink transition-colors leading-snug">{p.title}</h3>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
