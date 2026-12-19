'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { LOCALES, localPath } from '../i18n/locales'

/**
 * Header menu linking to this same page in every other language. It is a <details> with ordinary links, so it works
 * without JavaScript and search engines can follow it; the script only closes it on an outside click or Escape.
 * `home` makes every link point at the language's home page (for the 404 page, which has no translations).
 * `inFooter` is the copy for phones, where the header has no room: it shows the language name and opens upwards.
 */
export default function LanguageMenu({ lang = 'en', label, home = false, inFooter = false }: { lang?: string; label: string; home?: boolean; inFooter?: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()
  const path = home ? '/' : (lang === 'en' ? pathname : pathname.slice(lang.length + 1)) || '/'

  useEffect(() => {
    const close = () => { if (ref.current) ref.current.open = false }
    const onPointer = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) close() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const languages = [{ code: 'en', name: 'English', htmlLang: undefined }, ...LOCALES]

  return (
    <details ref={ref} className={`relative ${inFooter ? 'w-fit mx-2.5 pb-4 sm:hidden' : 'hidden sm:block'}`}>
      <summary
        aria-label={label}
        title={label}
        className="inline-flex items-center justify-center gap-1 h-8 min-w-8 px-1.5 rounded-lg text-ink-2 hover:text-ink hover:bg-subtle transition-colors cursor-pointer list-none [&::-webkit-details-marker]:hidden"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20" />
        </svg>
        <span className={inFooter ? 'text-xs' : 'text-xs font-mono uppercase'}>{inFooter ? languages.find(l => l.code === lang)?.name : lang}</span>
      </summary>
      <ul className={`absolute ${inFooter ? 'start-0 bottom-full mb-1' : 'end-0 top-full mt-2'} w-48 max-h-[70vh] overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-lg`}>
        {languages.map(l => (
          <li key={l.code}>
            <a
              href={l.code === 'en' ? path : localPath(l.code, path)}
              hrefLang={l.code}
              lang={l.htmlLang ?? l.code}
              aria-current={l.code === lang ? 'true' : undefined}
              className={`block px-3 py-1.5 rounded-lg text-sm hover:bg-subtle hover:text-ink transition-colors ${l.code === lang ? 'text-ink font-semibold' : 'text-ink-2'}`}
            >
              {l.name}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
