import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'why-does-my-ip-show-the-wrong-location',
  title: 'IP Address Showing the Wrong Location? Why and How to Fix It',
  description: 'Why IP geolocation puts you in the wrong city, shown with real lookups where databases disagree by 3,860 km, and where to file a correction that sticks.',
  date: '2026-12-02',
  readTime: '12 min read',
  tags: ['ip geolocation', 'ip address', 'geofeeds'],
  content: `
<p>An IP address has no location built into it. Every site that shows you a city looks your address up in a geolocation database, and that database is an estimate: right about the country more than 99% of the time, often wrong about the city, and on mobile networks typically off by well over 100 km. If one site has you in the wrong place, find out whose database it uses and correct it there. If every site agrees on the same wrong city, the fix sits with your ISP.</p>
<p>You can see what a database says about your connection right now with <a href="/tools/my-ip">What Is My IP</a>, and check any other address or domain with <a href="/tools/ip-lookup">IP Lookup</a>.</p>

<h2>Same address, three sources, answers 3,860 km apart</h2>
<p>The quickest way to see the problem is to look up addresses whose operators are public. On 2 December 2026 I looked up the three best-known public DNS resolvers in two free geolocation services, ip-api.com and ipinfo.io, and in RDAP, the registries' structured replacement for whois. These are the locations each source returned:</p>
<table>
  <thead>
    <tr><th>Address</th><th>ip-api.com</th><th>ipinfo.io</th><th>Registry record (RDAP)</th></tr>
  </thead>
  <tbody>
    <tr><td>1.1.1.1 (Cloudflare)</td><td>South Brisbane, Australia</td><td>Brisbane, Australia</td><td>APNIC Research and Development, South Brisbane, AU</td></tr>
    <tr><td>8.8.8.8 (Google Public DNS)</td><td>Ashburn, Virginia</td><td>Mountain View, California</td><td>Google LLC, Mountain View, CA</td></tr>
    <tr><td>9.9.9.9 (Quad9)</td><td>Berkeley, California</td><td>Ashburn, Virginia</td><td>Quad9, Berkeley, CA</td></tr>
  </tbody>
</table>
<p>The raw answers for 8.8.8.8, run with curl 8.7.1 on macOS (output trimmed):</p>
<pre><code>$ curl -s "http://ip-api.com/json/8.8.8.8?fields=status,country,countryCode,regionName,city,lat,lon,isp,org,as,hosting,proxy,mobile,query"
{"status":"success","country":"United States","countryCode":"US","regionName":"Virginia","city":"Ashburn",
 ...,"as":"AS15169 Google LLC","mobile":false,"proxy":true,"hosting":true,"query":"8.8.8.8"}

$ curl -s https://ipinfo.io/8.8.8.8/json
{ "ip": "8.8.8.8", "hostname": "dns.google", "city": "Mountain View", "region": "California",
  "country": "US", ..., "org": "AS15169 Google LLC", ..., "anycast": true }</code></pre>
<p>For 8.8.8.8 and 9.9.9.9 the two services swap the US coasts, roughly 3,860 km apart. Three more things stand out:</p>
<ul>
  <li><strong>Several answers are simply the registrant's street address.</strong> ip-api's "South Brisbane" for 1.1.1.1 is where APNIC's office is. Its "Berkeley" for 9.9.9.9 is Quad9's registered office, and ipinfo's "Mountain View" for 8.8.8.8 is Google's headquarters. When a database has nothing better, the registration record is what you get.</li>
  <li><strong>All three addresses are anycast.</strong> The same address is announced from many cities at once, and you reach whichever copy is nearest. ipinfo marks each one <code>"anycast": true</code>. ip-api has no anycast field and flags 8.8.8.8 as <code>"proxy": true</code>. Proxy and VPN flags are a vendor's opinion, not a property of the address.</li>
  <li><strong>The answers can't all be right, and probably none are.</strong> Light in fiber covers roughly 100 km of distance for each millisecond of round-trip time, so a fast reply puts a hard limit on how far away the server can be.</li>
</ul>
<p>Here is that check from the Mac this post was written on (macOS, December 2026, output trimmed to the summary line):</p>
<pre><code>$ ping -c 5 8.8.8.8 | tail -1
round-trip min/avg/max/stddev = 4.620/5.831/6.692/0.793 ms
$ ping -c 5 9.9.9.9 | tail -1
round-trip min/avg/max/stddev = 6.560/7.841/11.316/1.751 ms</code></pre>
<p>A best case of 4.6 ms means the server answering 8.8.8.8 is within about 460 km of me. Ashburn and Mountain View can't both be within 460 km of the same place, so at least one database is wrong about where my packets actually go, and quite possibly both are. Public resolvers are an extreme case, but the same mechanics move home connections to the wrong city.</p>

<h2>Where a database gets its guess</h2>
<p>There is no master geolocation database. ARIN, the registry for North America, says so itself and notes that it has no control over how third parties use its records. Each vendor (MaxMind, IPinfo, IP2Location, DB-IP, ip-api.com and many others) builds its own from four kinds of evidence, weighted in its own way and refreshed on its own schedule.</p>

<h3>Registry records</h3>
<p>The five Regional Internet Registries (ARIN, RIPE NCC, APNIC, LACNIC and AFRINIC) publish who holds each address block, with a country and a postal address. That is good evidence for the country and weak evidence for the city, because a national ISP usually registers its blocks at head office while its customers live everywhere. Blocks also move: ISPs shift them between regions, IPv4 blocks are sold between companies and countries, and databases learn late.</p>

<h3>Geofeeds published by the network itself</h3>
<p>A geofeed is a CSV file in which a network states where its own prefixes are used. The format is defined in <a href="https://www.rfc-editor.org/rfc/rfc8805.html" target="_blank" rel="noopener noreferrer">RFC 8805, the self-published geofeed format</a>: prefix, country, ISO 3166-2 region, city, and a postal-code field the RFC deprecates. These are the first lines of Apple's feed for iCloud Private Relay, downloaded on 2 December 2026:</p>
<pre><code>172.224.226.0/27,GB,GB-EN,London,
172.224.226.32/31,GB,GB-SC,Aberdeen,
172.224.226.34/31,GB,GB-EN,Oxford,
172.224.226.36/31,GB,GB-EN,Luton,</code></pre>
<p>That file has 285,204 lines covering 235 country codes, most of them IPv6 prefixes, and it assigns a city to blocks as small as two addresses. Starlink publishes one as well, with about 13,700 prefixes, each pinned to a single city. Because a geofeed comes from the network that actually routes the addresses, it is the strongest city-level evidence a vendor can get.</p>
<p>Vendors find feeds through the registries. <a href="https://www.rfc-editor.org/rfc/rfc9632.html" target="_blank" rel="noopener noreferrer">RFC 9632, Finding and Using Geofeed Data</a> (August 2024, replacing RFC 9092) lets the holder add a <code>geofeed:</code> attribute, or a remarks line starting with "Geofeed", to the block's registry record, and requires the file to be served over HTTPS. ARIN's record for Quad9's block uses the remarks form (RDAP output trimmed and reformatted):</p>
<pre><code>$ curl -sL https://rdap.org/ip/9.9.9.9
{ "handle": "NET-9-9-9-0-1", "startAddress": "9.9.9.0", "endAddress": "9.9.9.255", "name": "CLEAN-97",
  "remarks": [ { "title": "Registration Comments",
                 "description": [ "Geofeed https://www.pch.net/geofeed.csv" ] } ], ... }</code></pre>
<p>Follow that link and you get a 695-line feed with no entry for 9.9.9.0/24. For an anycast block that is the honest answer, since the addresses have no single home. It also leaves every vendor to fall back on its own guess, which is how 9.9.9.9 ends up in Berkeley in one database and Ashburn in another.</p>

<h3>Latency and router names</h3>
<p>Vendors ping and traceroute addresses from probes in known places. Round-trip time can't prove where a host is, but it rules places out: a 2 ms reply to a probe in Frankfurt cannot come from Madrid. Router hostnames add hints, since many contain city or airport codes such as fra, lhr or ord.</p>

<h3>Corrections and device data</h3>
<p>Vendors accept corrections from users and ISPs. Large platforms also have GPS and Wi-Fi positions from devices whose owners allowed it, which is why a search engine can know your town while a small site puts you 200 km away.</p>

<h2>How far off the city usually is</h2>
<p>MaxMind estimates its country-level accuracy at 99.8%, its US state-level accuracy at around 80%, and its US city accuracy at 66%, where a city counts as correct if it is within 50 km. Its city-level products return an accuracy radius with each answer and leave the city field empty when the evidence won't support one.</p>
<p>An independent study published in August 2026 through the <a href="https://pulse.internetsociety.org/en/blog/why-ip-geolocation-cant-be-trusted-for-mobile-networks-and-the-global-south/" target="_blank" rel="noopener noreferrer">Internet Society's Pulse research on mobile geolocation error</a> tested four providers (MaxMind GeoLite2, IPinfo, IP2Location and DB-IP) against more than 37,000 measurements with known locations in 175 countries. Median error was 3 to 16 km on fixed broadband and 179 to 207 km on mobile networks, and about 70% of the prefixes serving mobile users spanned more than 100 km. All four providers failed at similar rates, so switching databases doesn't fix what is a structural problem.</p>
<p>Keep that in mind when a tool shows coordinates to four decimal places, as ours do: roughly 11 m of precision on a point that is only the center of whatever area the database picked. For years MaxMind's fallback point for US addresses it couldn't place was 38, -97, which sat on a farm near Potwin, Kansas. The farm's owners sued, and the default moved to the middle of a lake.</p>

<h2>Connections that are placed in the wrong city by design</h2>
<h3>Mobile data and carrier-grade NAT</h3>
<p>Carriers route data from large regions through a few gateways and share each public IPv4 address among many subscribers using carrier-grade NAT (CGNAT). A database can only ever see the gateway. On a home connection you can spot CGNAT yourself: if your router's WAN address falls between 100.64.0.0 and 100.127.255.255, the 100.64.0.0/10 range that RFC 6598 sets aside for it, your public IP is shared and its location reflects where your ISP put the NAT. The study above names CGNAT as a likely cause of its mobile numbers.</p>
<h3>Work networks</h3>
<p>Office traffic and managed laptops often exit through headquarters or a cloud security gateway, so you appear in that city, sometimes in another country.</p>
<h3>VPNs, proxies and iCloud Private Relay</h3>
<p>Here you see the server's location by design. Apple says Private Relay preserves your region and by default associates you with a nearby city, and publishes the feed shown above so databases can keep up. Some VPNs sell "virtual locations" whose IPs are geofed to one country while the server sits in another, so databases split on them. If a site still sees your home region while you're connected, it may be reading your real address through WebRTC. Our <a href="/tools/dns-leak">DNS Leak Test</a> page compares the IP your browser sends over HTTP with the addresses WebRTC exposes, and the <a href="/blog/webrtc-leak-real-ip-behind-proxy">guide to WebRTC leaks behind a proxy</a> covers the fixes.</p>
<h3>Satellite</h3>
<p>Satellite traffic reaches the internet at a ground station or point of presence that can be far from the dish, and the operator's feed gives a whole block one city. In Starlink's feed, for example, a /24 is labelled Hope Bay, Nunavut.</p>

<h2>Where our What Is My IP and IP Lookup data comes from</h2>
<p>Both tools use a single source: the free JSON API at ip-api.com. Our server makes the lookup when you load What Is My IP or click Lookup. We don't cache the answer, blend in a second database or edit the results.</p>
<ul>
  <li><strong>What Is My IP</strong> reads your address from the X-Forwarded-For header that our hosting load balancer adds (the first address in it) and asks ip-api.com about that address.</li>
  <li><strong>IP Lookup</strong> passes on whatever you type. ip-api.com accepts an IPv4 address, an IPv6 address or a domain name. For a domain it resolves the name itself and shows the IP it used, which can differ from the one your own resolver returns for a site on a CDN.</li>
  <li>Both show country, region, city, postal code, coordinates, timezone, ISP, organization, AS number and AS name, plus three flags: <strong>Proxy/VPN</strong>, <strong>Hosting</strong> and <strong>Mobile</strong>. The flags are ip-api's classifications, the same ones that labelled Google's resolver a proxy.</li>
  <li>ip-api's free endpoint doesn't offer HTTPS, so the lookup between our server and ip-api travels over plain HTTP. It carries only the address or name being looked up, nothing else from your browser.</li>
</ul>
<p>Our <a href="/tools/proxy-tester">Proxy Tester</a> asks the same source: it fetches http://ip-api.com/json through the proxy you test and reports the exit's country, city and ISP. Our three tools therefore agree with one another, and none of them will necessarily agree with your bank, a streaming service or Google, which use other vendors or their own data. If our tools show the wrong city for your connection, that is ip-api's answer and we can't change it. File it with <a href="https://ip-api.com/docs/correction" target="_blank" rel="noopener noreferrer">ip-api's data correction form</a>; ip-api says it checks every request by hand and that this can take up to 7 days.</p>

<h2>Fixing a wrong location: find whose database is wrong first</h2>
<ol>
  <li><strong>Confirm the address the site sees.</strong> Turn off any VPN, proxy or Private Relay, then note the IP, AS number and city that What Is My IP reports. If you have IPv6, a site you reach over IPv6 sees a different address from one you reach over IPv4, and the two can be placed in different cities.</li>
  <li><strong>Compare two or three databases.</strong> If they all show the same wrong city, the error probably starts with your ISP's registration or geofeed. If only one is off, that vendor is the one to contact.</li>
  <li><strong>File with the vendor behind the site that's wrong.</strong> Many sites name their provider in a help or privacy page. If yours doesn't, MaxMind is widely used and a sensible first try.</li>
  <li><strong>Give the site time to refresh.</strong> Sites that license a database update their copy on their own schedule, so a fixed record can take weeks to reach them. Meanwhile, allowing browser location access or setting your location in the site's account settings often solves it sooner.</li>
</ol>
<table>
  <thead>
    <tr><th>Whose data</th><th>Where to file</th><th>What the vendor says about timing</th></tr>
  </thead>
  <tbody>
    <tr><td>MaxMind (GeoIP and GeoLite)</td><td><a href="https://www.maxmind.com/en/correction" target="_blank" rel="noopener noreferrer">MaxMind's correction page</a>, one-time location form</td><td>Usually reviewed within 1 to 2 business days; accepted fixes ship in the next database release. Without an account you must verify your email within 24 hours.</td></tr>
    <tr><td>ip-api.com (used by our tools)</td><td>The correction form linked above</td><td>Checked by hand; can take up to 7 days</td></tr>
    <tr><td>Google (Search and other products)</td><td><a href="https://support.google.com/websearch/contact/ip" target="_blank" rel="noopener noreferrer">Google's Report IP problems form</a></td><td>Meant for wrong-country problems. Updates can take more than a month, and Google doesn't reply individually.</td></tr>
    <tr><td>Other vendors</td><td>Most have a correction or "report inaccurate data" page</td><td>Varies</td></tr>
  </tbody>
</table>
<p>Some things no correction will change. A VPN exit, a carrier gateway or an anycast address is used from many places at once, and MaxMind says corrections for widely shared addresses may not be accepted.</p>

<h2>If you run the network, publish a geofeed</h2>
<p>When customers keep reporting the wrong city, the lasting fix is a geofeed. Write one line per prefix with country, ISO 3166-2 region and city. Leave the postal field empty, since RFC 8805 says new feeds shouldn't use it. Serve the file over HTTPS and link it from each block's registry record, as RFC 9632 describes:</p>
<pre><code>inetnum:  192.0.2.0/24
geofeed:  https://example.net/geofeed.csv

# geofeed.csv
192.0.2.0/25,US,US-OH,Columbus,
192.0.2.128/25,US,US-KY,Louisville,
2001:db8:100::/48,US,US-OH,Cincinnati,</code></pre>
<p>MaxMind accepts RFC 8805 and RFC 9632 feeds through its GeoIP Exchange program and imports them once per business day. Update the feed in the same change as any renumbering, and check that every prefix in it is one you actually announce; a feed that goes stale is how the wrong city comes back.</p>

<h2>Buying proxies by location: what each targeting level gets you</h2>
<p>All of this applies to proxy exits too: the provider places an IP with its own data, and the site you visit places it with someone else's. Country targeting is dependable, because databases almost always agree on the country. State targeting usually holds, with disagreements near borders and on mobile IPs. City targeting gets you IPs the provider's data puts in that city, which the target site may place in a suburb, the next city or only the state. ASN targeting is precise in a different way, since the AS number comes from routing data rather than inference (our tools show it as, for example, AS15169 Google LLC). Anti-bot systems often weigh the network more than the city, which is the core of the <a href="/blog/residential-vs-datacenter-proxies">difference between residential and datacenter proxies</a>.</p>
<p>For local work, such as checking your own pages in local search, regional pricing or ad placement in one metro, target the city or state, check the exit with the Proxy Tester, and treat the target site's own localized results as the final word. Once an IP checks out, hold it with a sticky session rather than rotating into one you haven't checked; the <a href="/blog/rotating-vs-sticky-proxy-sessions">guide to rotating and sticky sessions</a> covers how long to hold it.</p>

<h2>BuyProxy plans with country, city and ASN targeting</h2>
<p>If country is enough, <a href="${buyproxyUrl('/residential-proxies', 'blog-why-does-my-ip-show-the-wrong-location')}" target="_blank" rel="noopener">BuyProxy Residential</a> starts at $0.99/GB, with rotating or sticky home IPs and country targeting in 195+ countries. For city-level work, <a href="${buyproxyUrl('/premium-residential-proxies', 'blog-why-does-my-ip-show-the-wrong-location')}" target="_blank" rel="noopener">Premium Residential</a> starts at $2.99/GB and adds state, city and ASN targeting, with a sticky session length you set from 3 minutes to 24 hours, long enough to verify an IP's location before you rely on it. These are real home connections, so an IP can change early if the device behind it goes offline. Both support HTTP, HTTPS and SOCKS5 with username and password authentication, top-ups start at $5, and credits never expire. The <a href="${buyproxyUrl('/pricing', 'blog-why-does-my-ip-show-the-wrong-location')}" target="_blank" rel="noopener">pricing page</a> lists every plan.</p>
`,
}
