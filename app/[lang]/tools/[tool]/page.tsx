import type { Metadata } from 'next'
import { TOOL_SLUGS, type ToolSlug } from '../../../i18n/chrome-strings'
import { LIVE_TOOLS, LocalizedToolPage, toolMetadata } from './tool-page'

type Props = { params: Promise<{ lang: string; tool: ToolSlug }> }

export const dynamicParams = false

/** Every tool but the live ones, which have their own routes (../my-ip, ../user-agent). */
export function generateStaticParams() {
  return TOOL_SLUGS.filter(tool => !LIVE_TOOLS.includes(tool)).map(tool => ({ tool }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, tool } = await params
  return toolMetadata(lang, tool)
}

export default async function Page({ params }: Props) {
  const { lang, tool } = await params
  return <LocalizedToolPage lang={lang} tool={tool} />
}
