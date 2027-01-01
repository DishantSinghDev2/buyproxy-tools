/** Shared by MyIpTool and the inline script in MyIpEarly, so the address looks the same whichever of them draws it. */
export const EARLY_IP_ID = 'my-ip-early'
export const IP_HEADING = 'text-xs font-mono text-ink-3 mb-2 tracking-widest uppercase'
export const IP_ROW = 'flex items-center gap-3'
export const IP_TEXT = 'text-3xl md:text-5xl font-bold font-mono text-ink tracking-tight'
export const COPY_BUTTON = 'p-2 rounded-lg border border-line-strong text-ink-3 hover:text-ink hover:border-ink-4 transition-colors text-sm'
/** The IPv4 / IPv6 tag at the end of the heading. */
export const IP_VERSION = 'inline-block align-middle ms-1 px-1.5 rounded border border-line text-ink-2 normal-case tracking-normal'

export function ipVersion(ip: string): 'IPv4' | 'IPv6' {
  return ip.includes(':') ? 'IPv6' : 'IPv4'
}
