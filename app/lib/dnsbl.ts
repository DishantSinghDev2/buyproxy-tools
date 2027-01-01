/**
 * The DNS blocklists the blacklist checker asks. Each was tested on 1 Jan 2027: it answers 127.0.0.2, the test address
 * every list must list (RFC 5782), and doesn't list 127.0.0.1. Left out: lists that time out (ix.dnsbl.manitu.net,
 * db.wpbl.info, dnsbl.spfbl.net), dnsbl.sorbs.net (shut down), cbl.abuseat.org (now inside Spamhaus XBL) and
 * bl.nszones.com (lists 127.0.0.1, against RFC 5782).
 */

export type DnsblCategory = 'spam' | 'attacks' | 'infected' | 'ranges' | 'tor'

export interface Dnsbl {
  id: string
  name: string
  zone: string
  category: DnsblCategory
  /** Where to see a listing, or ask for removal. `{ip}` is replaced by the address. */
  url: string
}

export const DNSBLS: Dnsbl[] = [
  { id: 'spamhaus', name: 'Spamhaus ZEN', zone: 'zen.spamhaus.org', category: 'spam', url: 'https://check.spamhaus.org/results/?query={ip}' },
  { id: 'spamcop', name: 'SpamCop', zone: 'bl.spamcop.net', category: 'spam', url: 'https://www.spamcop.net/bl.shtml?{ip}' },
  { id: 'barracuda', name: 'Barracuda (BRBL)', zone: 'b.barracudacentral.org', category: 'spam', url: 'https://www.barracudacentral.org/lookups/lookup-reputation' },
  { id: 'psbl', name: 'PSBL', zone: 'psbl.surriel.com', category: 'spam', url: 'https://psbl.org/listing?ip={ip}' },
  { id: 'mailspike', name: 'Mailspike', zone: 'bl.mailspike.net', category: 'spam', url: 'https://mailspike.io/ip_verify' },
  { id: 'uceprotect1', name: 'UCEPROTECT Level 1', zone: 'dnsbl-1.uceprotect.net', category: 'spam', url: 'https://www.uceprotect.net/en/rblcheck.php' },
  { id: 'uceprotect2', name: 'UCEPROTECT Level 2', zone: 'dnsbl-2.uceprotect.net', category: 'ranges', url: 'https://www.uceprotect.net/en/rblcheck.php' },
  { id: 'uceprotect3', name: 'UCEPROTECT Level 3', zone: 'dnsbl-3.uceprotect.net', category: 'ranges', url: 'https://www.uceprotect.net/en/rblcheck.php' },
  { id: 's5h', name: 's5h.net', zone: 'all.s5h.net', category: 'spam', url: 'https://www.usenix.org.uk/content/rbl.html' },
  { id: 'dronebl', name: 'DroneBL', zone: 'dnsbl.dronebl.org', category: 'infected', url: 'https://dronebl.org/lookup?ip={ip}' },
  { id: '0spam', name: '0spam', zone: 'bl.0spam.org', category: 'spam', url: 'https://0spam.org/' },
  { id: 'gbudb', name: 'GBUdb Truncate', zone: 'truncate.gbudb.net', category: 'spam', url: 'http://www.gbudb.com/truncate/index.jsp' },
  { id: 'blocklistde', name: 'blocklist.de', zone: 'bl.blocklist.de', category: 'attacks', url: 'https://www.blocklist.de/en/search.html?ip={ip}' },
  { id: 'interserver', name: 'InterServer RBL', zone: 'rbl.interserver.net', category: 'attacks', url: 'https://www.interserver.net/' },
  { id: 'justspam', name: 'JustSpam', zone: 'dnsbl.justspam.org', category: 'spam', url: 'http://www.justspam.org/' },
  { id: 'anonmails', name: 'anonmails.de', zone: 'spam.dnsbl.anonmails.de', category: 'spam', url: 'https://anonmails.de/de/blacklist' },
  { id: 'torexit', name: 'Tor exit list (dan.me.uk)', zone: 'torexit.dan.me.uk', category: 'tor', url: 'https://www.dan.me.uk/tornodes' },
]

export type DnsblStatus = 'listed' | 'clean' | 'unknown'

export interface DnsblResult {
  id: string
  status: DnsblStatus
  /** The 127.x answers, when listed. */
  codes?: string[]
  /** Spamhaus's sub-lists, from its answer codes. */
  spamhaus?: SpamhausList[]
  /** The list's own explanation (its TXT record), when it gives one. */
  reason?: string
  /** Spamhaus answered with an error code: it refuses queries from public and cloud resolvers. */
  refused?: boolean
}

export type SpamhausList = 'sbl' | 'css' | 'xbl' | 'pbl' | 'drop'

/** Which Spamhaus list a ZEN return code stands for (127.0.0.2 SBL, .3 CSS, .4–.7 XBL, .9 DROP, .10–.11 PBL). */
export function spamhausLists(codes: string[]): SpamhausList[] {
  const out = new Set<SpamhausList>()
  for (const code of codes) {
    const last = Number(code.split('.')[3])
    if (last === 2) out.add('sbl')
    else if (last === 3) out.add('css')
    else if (last >= 4 && last <= 7) out.add('xbl')
    else if (last === 9) out.add('drop')
    else if (last === 10 || last === 11) out.add('pbl')
  }
  return [...out]
}

/** The DNS name a blocklist is asked about: the address's octets reversed, then the zone. */
export function dnsblQuery(ip: string, zone: string): string {
  return `${ip.split('.').reverse().join('.')}.${zone}`
}

/**
 * What a list's A records mean. A listing is an address in 127.0.0.0/8 (RFC 5782). Spamhaus answers 127.255.255.x
 * when it refuses the query (252: typo in the query, 254: public or cloud resolver, 255: too many queries), and any
 * answer outside 127/8 is a broken or hijacked resolver; neither says anything about the address.
 */
export function readAnswer(codes: string[]): { status: DnsblStatus; refused?: boolean } {
  if (!codes.length) return { status: 'clean' }
  if (codes.some(c => c.startsWith('127.255.255.'))) return { status: 'unknown', refused: true }
  if (codes.every(c => c.startsWith('127.'))) return { status: 'listed' }
  return { status: 'unknown' }
}
