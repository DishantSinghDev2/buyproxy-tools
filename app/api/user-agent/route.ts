import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

function parseUA(ua: string) {
  let browser = 'Unknown'
  let engine = 'Unknown'
  let version: string | undefined
  let os = 'Unknown'
  let device = 'Desktop'
  let isBot = false

  if (/bot|crawl|spider|slurp|wget|curl|python-requests|libwww|httrack|scrapy|Googlebot|bingbot/i.test(ua)) {
    isBot = true
    browser = 'Bot / Crawler'
    engine = 'n/a'
  } else if (/Edg\//.test(ua)) {
    browser = 'Microsoft Edge'
    engine = 'Blink'
    version = ua.match(/Edg\/([\d.]+)/)?.[1]
  } else if (/OPR\//.test(ua)) {
    browser = 'Opera'
    engine = 'Blink'
    version = ua.match(/OPR\/([\d.]+)/)?.[1]
  } else if (/Chrome\/([\d.]+)/.test(ua) && !/Chromium/.test(ua)) {
    browser = 'Google Chrome'
    engine = 'Blink'
    version = ua.match(/Chrome\/([\d.]+)/)?.[1]
  } else if (/Chromium\/([\d.]+)/.test(ua)) {
    browser = 'Chromium'
    engine = 'Blink'
    version = ua.match(/Chromium\/([\d.]+)/)?.[1]
  } else if (/Firefox\/([\d.]+)/.test(ua)) {
    browser = 'Mozilla Firefox'
    engine = 'Gecko'
    version = ua.match(/Firefox\/([\d.]+)/)?.[1]
  } else if (/Safari\//.test(ua) && /Version\/([\d.]+)/.test(ua)) {
    browser = 'Apple Safari'
    engine = 'WebKit'
    version = ua.match(/Version\/([\d.]+)/)?.[1]
  } else if (/curl\//.test(ua)) {
    browser = 'cURL'
    engine = 'n/a'
    isBot = true
  } else if (/python-requests/.test(ua)) {
    browser = 'Python Requests'
    engine = 'n/a'
    isBot = true
  }

  if (/Windows NT 10\.0/.test(ua)) os = 'Windows 10 / 11'
  else if (/Windows NT 6\.3/.test(ua)) os = 'Windows 8.1'
  else if (/Windows NT 6\.1/.test(ua)) os = 'Windows 7'
  else if (/Windows/.test(ua)) os = 'Windows'
  else if (/Mac OS X ([\d_]+)/.test(ua)) {
    const m = ua.match(/Mac OS X ([\d_]+)/)
    os = m ? `macOS ${m[1].replace(/_/g, '.')}` : 'macOS'
  }
  else if (/Android ([\d.]+)/.test(ua)) {
    const m = ua.match(/Android ([\d.]+)/)
    os = m ? `Android ${m[1]}` : 'Android'
  }
  else if (/iPhone|iPad/.test(ua)) {
    const m = ua.match(/OS ([\d_]+) like Mac/)
    os = m ? `iOS ${m[1].replace(/_/g, '.')}` : 'iOS'
  }
  else if (/Linux/.test(ua)) os = 'Linux'
  else if (/CrOS/.test(ua)) os = 'ChromeOS'

  if (/Mobi|Android|iPhone/.test(ua)) device = 'Mobile'
  else if (/Tablet|iPad/.test(ua)) device = 'Tablet'
  else device = 'Desktop'

  return { browser, engine, version, os, device, isBot }
}

export async function GET(req: NextRequest) {
  // The "Parse a Custom User Agent" box sends the string to parse in X-Custom-UA; otherwise parse the caller's own.
  const custom = req.headers.get('x-custom-ua')?.trim().slice(0, 1000)
  const ua = custom || (req.headers.get('user-agent') ?? '')
  const parsed = parseUA(ua)

  const headers: Record<string, string> = {}
  const keys = ['user-agent', 'accept', 'accept-language', 'accept-encoding', 'sec-ch-ua', 'sec-ch-ua-platform', 'sec-ch-ua-mobile', 'dnt', 'upgrade-insecure-requests', 'sec-fetch-site', 'sec-fetch-mode']
  for (const k of keys) {
    const v = req.headers.get(k)
    if (v) headers[k] = v
  }

  return NextResponse.json({ ua, parsed, headers })
}
