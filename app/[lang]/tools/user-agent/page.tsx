import type { Metadata } from 'next'
import { LocalizedToolPage, toolMetadata } from '../[tool]/tool-page'

/** Rendered for each visitor: the page shows their own result in its HTML (components/tools/LiveTools.tsx). */
type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  return toolMetadata(lang, 'user-agent')
}

export default async function Page({ params }: Props) {
  const { lang } = await params
  return <LocalizedToolPage lang={lang} tool="user-agent" />
}
