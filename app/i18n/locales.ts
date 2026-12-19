import { SITE_NAME } from '../lib/site'

/**
 * The languages this site is published in besides English. English keeps its original URLs with no prefix; each
 * language here lives under /<code>/ with the same paths (/es/tools/my-ip is the Spanish /tools/my-ip).
 * The text is in content/<code>/. Adding a language = adding its folder there and a line here.
 */
export interface Locale {
  /** URL prefix and hreflang value. */
  code: string
  /** The language's own name, as shown in the language menu. */
  name: string
  /** <html lang> when it should say more than the code. */
  htmlLang?: string
  dir?: 'rtl'
  /** Open Graph locale, language_TERRITORY. */
  ogLocale: string
  /** For dates. */
  dateLocale: string
  /** Instrument Sans has no glyphs for this script, so the page uses the visitor's system font. */
  systemFont?: boolean
}

export const LOCALES: Locale[] = [
  { code: 'es', name: 'Español', ogLocale: 'es_ES', dateLocale: 'es' },
  { code: 'pt', name: 'Português', htmlLang: 'pt-BR', ogLocale: 'pt_BR', dateLocale: 'pt-BR' },
  { code: 'fr', name: 'Français', ogLocale: 'fr_FR', dateLocale: 'fr' },
  { code: 'de', name: 'Deutsch', ogLocale: 'de_DE', dateLocale: 'de' },
  { code: 'it', name: 'Italiano', ogLocale: 'it_IT', dateLocale: 'it' },
  { code: 'pl', name: 'Polski', ogLocale: 'pl_PL', dateLocale: 'pl' },
  { code: 'ru', name: 'Русский', ogLocale: 'ru_RU', dateLocale: 'ru', systemFont: true },
  { code: 'tr', name: 'Türkçe', ogLocale: 'tr_TR', dateLocale: 'tr' },
  { code: 'ar', name: 'العربية', dir: 'rtl', ogLocale: 'ar_AR', dateLocale: 'ar-u-ca-gregory-nu-latn', systemFont: true },
  { code: 'hi', name: 'हिन्दी', ogLocale: 'hi_IN', dateLocale: 'hi-u-nu-latn', systemFont: true },
  { code: 'id', name: 'Bahasa Indonesia', ogLocale: 'id_ID', dateLocale: 'id' },
  { code: 'vi', name: 'Tiếng Việt', ogLocale: 'vi_VN', dateLocale: 'vi', systemFont: true },
  { code: 'ja', name: '日本語', ogLocale: 'ja_JP', dateLocale: 'ja', systemFont: true },
  { code: 'ko', name: '한국어', ogLocale: 'ko_KR', dateLocale: 'ko', systemFont: true },
  { code: 'zh', name: '简体中文', htmlLang: 'zh-Hans', ogLocale: 'zh_CN', dateLocale: 'zh-Hans', systemFont: true },
]

export function getLocale(code: string): Locale | undefined {
  return LOCALES.find(l => l.code === code)
}

/** Open Graph fields every localized page needs. Next replaces a layout's openGraph as a whole, so each page spreads this in. */
export function openGraphBase(lang: string) {
  return { siteName: SITE_NAME, locale: getLocale(lang)?.ogLocale }
}

/** A path on this site in a language; with no language, the English path. */
export function localPath(lang: string | undefined, path: string): string {
  if (!lang) return path
  return path === '/' ? `/${lang}` : `/${lang}${path}`
}

export function formatDate(lang: string, date: string): string {
  return new Date(date).toLocaleDateString(getLocale(lang)?.dateLocale ?? lang, {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  })
}
