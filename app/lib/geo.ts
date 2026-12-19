import { isIP } from 'net'

/**
 * IP geolocation from ip-api.com, remembered for a while. Its free API allows 45 lookups a minute from this server, and
 * an address's location and ISP rarely change, so repeat lookups (a refresh, the same visitor on another tool, a popular
 * example address) are answered from memory instead of costing another round trip and another of the 45.
 */
export interface Geo {
  status: string
  message?: string
  query?: string
  country?: string
  countryCode?: string
  region?: string
  regionName?: string
  city?: string
  zip?: string
  lat?: number
  lon?: number
  timezone?: string
  isp?: string
  org?: string
  as?: string
  asname?: string
  mobile?: boolean
  proxy?: boolean
  hosting?: boolean
}

const FIELDS = 'status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,asname,mobile,proxy,hosting,query'
const IP_TTL_MS = 60 * 60 * 1000
/** A hostname can move to another address at any time, so it is remembered only briefly. */
const HOST_TTL_MS = 5 * 60 * 1000
const MAX_ENTRIES = 5000

const cache = new Map<string, { expires: number; geo: Promise<Geo> }>()

async function ask(query: string, timeoutMs: number): Promise<Geo> {
  const r = await fetch(`http://ip-api.com/json/${isIP(query) ? query : encodeURIComponent(query)}?fields=${FIELDS}`, {
    signal: AbortSignal.timeout(timeoutMs),
  })
  return await r.json() as Geo
}

/** Rejects when ip-api.com can't be reached or refuses (it answers a rate-limited request without JSON). */
export function lookupGeo(query: string, timeoutMs = 5000): Promise<Geo> {
  const key = query.toLowerCase()
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) return hit.geo

  const geo = ask(query, timeoutMs)
  const entry = { expires: Date.now() + (isIP(query) ? IP_TTL_MS : HOST_TTL_MS), geo }
  cache.delete(key)
  cache.set(key, entry)
  if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value!)
  // Only good answers are worth keeping; a failure must be retried next time.
  const forget = () => { if (cache.get(key) === entry) cache.delete(key) }
  geo.then(g => { if (g.status !== 'success') forget() }, forget)
  return geo
}
