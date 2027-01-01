import { headers } from 'next/headers'
import { Suspense } from 'react'
import { MY_IP, USER_AGENT, type MyIpStrings, type UserAgentStrings } from '../../i18n/tool-strings'
import { lookupGeo } from '../../lib/geo'
import { pickUaHeaders, parseUA } from '../../lib/user-agent'
import { visitorIp } from '../../lib/visitor'
import MyIpEarly from './MyIpEarly'
import MyIpTool from './MyIpTool'
import UserAgentTool from './UserAgentTool'

/**
 * The My IP and user agent tools with the visitor's own result rendered on the server, so it is in the page's HTML:
 * no second request before it shows, and search engines see a working tool instead of a spinner. These make their
 * pages dynamic; Next sends them with Cache-Control: private, no-store, so no cache between us and a visitor keeps one.
 */

async function MyIpWithLocation({ ip, t, lang }: { ip: string; t: MyIpStrings; lang?: string }) {
  const geo = await lookupGeo(ip, 2500).catch(() => ({ status: 'fail', message: 'Geo lookup failed' }))
  return <MyIpTool t={t} lang={lang} initial={{ ...geo, clientIp: ip }} />
}

export async function MyIpLive({ t = MY_IP, lang }: { t?: MyIpStrings; lang?: string }) {
  const ip = visitorIp(await headers())
  // Without a forwarded address (local development) the browser asks /api/my-ip, as before.
  if (!ip) return <><MyIpTool t={t} lang={lang} /><MyIpEarly t={t} /></>
  // The address goes out at once; its location follows in the same response when ip-api.com answers.
  return (
    <Suspense fallback={<MyIpTool t={t} lang={lang} initial={{ clientIp: ip, status: 'pending' }} />}>
      <MyIpWithLocation ip={ip} t={t} lang={lang} />
    </Suspense>
  )
}

export async function UserAgentLive({ t = USER_AGENT }: { t?: UserAgentStrings }) {
  const h = await headers()
  const ua = h.get('user-agent') ?? ''
  return <UserAgentTool t={t} initial={{ ua, parsed: parseUA(ua), headers: pickUaHeaders(k => h.get(k)) }} />
}
