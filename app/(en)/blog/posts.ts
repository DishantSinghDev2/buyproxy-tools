import { buyproxyUrl } from '../../lib/site'
import { post as p_dns_leak_test } from './articles/dns-leak-test'
import { post as p_webrtc_leak } from './articles/webrtc-leak'
import { post as p_user_agent } from './articles/user-agent'
import { post as p_proxy_headers } from './articles/proxy-headers'
import { post as p_proxy_ports } from './articles/proxy-ports'
import { post as p_ip_geolocation } from './articles/ip-geolocation'
import { post as p_slow_proxy } from './articles/slow-proxy'
import { post as p_rotating_vs_sticky } from './articles/rotating-vs-sticky'

export interface BlogPost {
  slug: string
  title: string
  description: string
  date: string
  /** Last substantive edit, for dateModified in the Article schema. */
  updated?: string
  readTime: string
  tags: string[]
  content: string
}

/** Newest first: the blog index, sitemap and related-post lists read this order. */
export const POSTS: BlogPost[] = [
  p_dns_leak_test,
  p_webrtc_leak,
  p_user_agent,
  p_proxy_headers,
  p_proxy_ports,
  p_ip_geolocation,
  p_slow_proxy,
  p_rotating_vs_sticky,
  {
    slug: 'how-to-test-if-your-proxy-is-working',
    title: 'How to Test If Your Proxy Is Working (2024 Guide)',
    description: 'Step-by-step guide to verifying your HTTP, SOCKS4, or SOCKS5 proxy is live, checking exit IP, anonymity level, and troubleshooting common proxy failures.',
    date: '2024-11-15',
    readTime: '6 min read',
    tags: ['proxy testing', 'how-to', 'proxy checker'],
    content: `
<h2>Why You Should Test Your Proxy Before Using It</h2>
<p>Whether you bought residential proxies, free datacenter proxies, or set up your own proxy server, you need to verify three things before trusting it with real traffic:</p>
<ul>
  <li><strong>Is it alive?</strong> — Does the proxy respond to connections?</li>
  <li><strong>Is it working?</strong> — Does traffic actually route through it?</li>
  <li><strong>Is it anonymous?</strong> — Does it leak your real IP?</li>
</ul>
<p>Skipping this step is how people get banned, leak real IPs, or waste bandwidth on dead proxies.</p>

<h2>Method 1: Use an Online Proxy Checker (Recommended)</h2>
<p>The fastest way is to use a server-side proxy tester like <a href="/tools/proxy-tester">BuyProxy Proxy Tester</a>. Unlike browser-based tools, server-side testers actually route a request through your proxy — which is the only real way to verify it works.</p>
<p>Steps:</p>
<ol>
  <li>Open the free <a href="/tools/proxy-tester">BuyProxy Proxy Tester</a></li>
  <li>Enter your proxy host, port, username, and password</li>
  <li>Click <strong>Test Proxy</strong></li>
  <li>Check the exit IP, latency, and anonymity level</li>
</ol>
<p>If the exit IP matches your proxy provider's expected range (not your real IP), the proxy is working correctly.</p>

<h2>Method 2: Use curl from the Command Line</h2>
<p>For HTTP proxies:</p>
<pre><code>curl -x http://username:password@proxy-host:port https://api.ipify.org</code></pre>
<p>For SOCKS5:</p>
<pre><code>curl --proxy socks5h://username:password@proxy-host:1080 https://api.ipify.org</code></pre>
<p>The response should show the proxy's IP address, not your real one. The <code>socks5h</code> scheme (with h) tells curl to resolve DNS through the proxy — important for preventing DNS leaks.</p>

<h2>Method 3: Check Anonymity Level</h2>
<p>A working proxy isn't enough — you need to know if it's leaking your identity. Proxies fall into three categories:</p>
<ul>
  <li><strong>Elite (High Anonymity)</strong> — No proxy headers sent. The server can't detect a proxy is in use.</li>
  <li><strong>Anonymous</strong> — The server knows a proxy is in use (via Via or Proxy-Connection header) but your real IP is hidden.</li>
  <li><strong>Transparent</strong> — Your real IP is forwarded via X-Forwarded-For. Provides zero privacy.</li>
</ul>
<p>For most use cases (scraping, privacy, automation), you want <strong>Elite</strong> proxies. Our <a href="/tools/headers">HTTP Headers Inspector</a> shows exactly which headers your proxy is sending.</p>

<h2>Common Proxy Failures and Fixes</h2>
<h3>Connection Refused</h3>
<p>The port is closed or the proxy service is offline. Check: is the host reachable? Use our <a href="/tools/port-scanner">Port Scanner</a> to verify the proxy port is open.</p>
<h3>Connection Timed Out</h3>
<p>The host is reachable but not responding within the timeout. Increase the timeout to 30 seconds for residential proxies — they're slower due to routing through real devices.</p>
<h3>Authentication Failed</h3>
<p>Double-check username and password. Some providers use IP whitelisting instead of credentials — make sure your source IP is whitelisted in your dashboard.</p>
<h3>Exit IP Is My Real IP</h3>
<p>The proxy is transparent — it's forwarding your real IP via X-Forwarded-For. Switch to a residential or elite datacenter proxy.</p>
<h3>Exit IP Keeps Changing</h3>
<p>You're using a rotating proxy pool. This is normal for residential proxies. Test individual sessions by adding a session ID to the proxy username (e.g., <code>user-session-12345:pass</code>).</p>

<h2>Bulk Testing: Testing Hundreds of Proxies at Once</h2>
<p>If you have a large proxy list, manual testing isn't practical. Use the <a href="/tools/proxy-tester">bulk proxy tester</a>:</p>
<ol>
  <li>Switch to <strong>Bulk mode</strong></li>
  <li>Paste your proxy list (one per line)</li>
  <li>Set threads to 10–20 for fast testing</li>
  <li>Set timeout to 15–30 seconds for residential proxies</li>
  <li>Click <strong>Test All</strong></li>
  <li>Filter by "Alive" and export as TXT or CSV</li>
</ol>
<p>For rotating proxy pools, add a 1–2 second delay between tests to ensure different IPs are assigned.</p>

<h2>What to Look For in Test Results</h2>
<ul>
  <li><strong>Exit IP</strong> — Should be different from your real IP and match the expected country/ISP</li>
  <li><strong>Latency</strong> — Under 200ms for datacenter proxies; 500ms–2000ms is normal for residential/mobile</li>
  <li><strong>Anonymity</strong> — Elite for most use cases</li>
  <li><strong>ISP</strong> — For residential proxies, should be a consumer ISP (Comcast, BT, etc.), not a datacenter</li>
</ul>

<h2>Need Proxies That Actually Pass?</h2>
<p>If your proxy list has a high failure rate, it might be time to switch providers. <a href="${buyproxyUrl('/residential-proxies', 'blog-how-to-test')}" target="_blank" rel="noopener">BuyProxy</a> offers residential, mobile, ISP, and datacenter proxies over HTTP, HTTPS, and SOCKS5, with residential from $0.99/GB and credits that never expire. Start testing immediately — no contract required.</p>
`,
  },
  {
    slug: 'residential-vs-datacenter-proxies',
    title: 'Residential vs Datacenter Proxies: Which One Do You Need?',
    description: 'A complete comparison of residential and datacenter proxies — cost, speed, detection rates, anonymity, and the right use case for each type.',
    date: '2024-11-10',
    readTime: '7 min read',
    tags: ['residential proxy', 'datacenter proxy', 'proxy types'],
    content: `
<h2>The Core Difference</h2>
<p>The fundamental distinction between residential and datacenter proxies comes down to where the IP address is registered:</p>
<ul>
  <li><strong>Residential proxies</strong> use IP addresses assigned by ISPs to real homes and mobile devices. When you use one, websites see what looks like a normal consumer connection.</li>
  <li><strong>Datacenter proxies</strong> use IP addresses registered to cloud providers and data centers (AWS, Hetzner, OVH). They're fast and cheap, but websites know they're not coming from real users.</li>
</ul>

<h2>Detection: The Key Factor</h2>
<p>Modern anti-bot systems (Cloudflare, Akamai, DataDome, PerimeterX) maintain databases of known datacenter IP ranges. When a request comes from AWS, Digital Ocean, or any major cloud provider, these systems immediately flag it as potentially automated.</p>
<p>Residential IPs are much harder to detect. They appear in the same WHOIS databases as normal users. The only reliable detection methods are behavioral analysis (mouse movement, typing patterns, JS execution order) rather than IP-based blocking.</p>

<h2>Speed Comparison</h2>
<table>
  <thead>
    <tr><th>Type</th><th>Typical Download</th><th>Ping</th><th>Consistency</th></tr>
  </thead>
  <tbody>
    <tr><td>Datacenter</td><td>100–1000 Mbps</td><td>1–20ms</td><td>Very consistent</td></tr>
    <tr><td>Residential</td><td>5–50 Mbps</td><td>50–300ms</td><td>Variable</td></tr>
    <tr><td>Mobile (4G/5G)</td><td>10–100 Mbps</td><td>30–200ms</td><td>Variable</td></tr>
  </tbody>
</table>
<p>Datacenter proxies win on raw speed. Residential proxies vary because they're routing through real devices with home internet connections — the speed depends on whatever connection that household has.</p>

<h2>Cost Comparison</h2>
<p>Pricing models differ significantly:</p>
<ul>
  <li><strong>Datacenter proxies</strong> — typically $0.20–$2/GB or $1–$5 per IP/month</li>
  <li><strong>Residential proxies</strong> — typically $1–$15/GB, billed by data used</li>
  <li><strong>Mobile proxies</strong> — typically $10–$30/GB, most expensive due to scarcity</li>
</ul>
<p>For high-volume, non-detection-sensitive tasks, datacenter proxies are significantly more cost-effective. For tasks requiring residential IPs (social media, e-commerce, ad verification), the higher cost is unavoidable.</p>

<h2>Use Case Guide</h2>
<h3>Use Datacenter Proxies For:</h3>
<ul>
  <li>Price monitoring on sites without aggressive bot detection</li>
  <li>SEO rank tracking (search engines are more tolerant)</li>
  <li>Accessing geo-restricted content on streaming platforms (varies by service)</li>
  <li>High-volume data collection from tolerant targets</li>
  <li>Internal testing and development</li>
  <li>Sneaker bots (with rotation) — though success rates are lower</li>
</ul>
<h3>Use Residential Proxies For:</h3>
<ul>
  <li>Social media account management (Instagram, Twitter, LinkedIn, TikTok)</li>
  <li>E-commerce price monitoring (Amazon, Shopify stores)</li>
  <li>Ad verification and brand protection</li>
  <li>Sneaker and limited release copping</li>
  <li>Sites with Cloudflare, Akamai, or Imperva protection</li>
  <li>Creating and managing multiple accounts</li>
</ul>
<h3>Use Mobile Proxies For:</h3>
<ul>
  <li>Testing mobile app behavior</li>
  <li>Platforms that specifically check for mobile traffic</li>
  <li>Maximum anonymity — mobile IPs are the hardest to block because blocking them affects real users</li>
</ul>

<h2>Anonymity Comparison</h2>
<p>Both types can offer elite (high-anonymity) proxies that send no proxy-revealing headers. The difference is at the IP level:</p>
<ul>
  <li>Datacenter IPs will be flagged as "hosting" or "proxy" in ip-api, ipinfo, and similar databases</li>
  <li>Residential IPs appear as genuine consumer connections with no special flags</li>
</ul>
<p>You can verify this with our <a href="/tools/my-ip">What Is My IP</a> tool — look at the "Proxy" and "Hosting" flags. Residential IPs from quality providers should show both as false.</p>

<h2>Which Should You Choose?</h2>
<p>If your target site uses basic bot detection or none at all — use datacenter proxies for the speed and cost savings.</p>
<p>If your target uses advanced fingerprinting (Cloudflare Bot Management, Akamai Bot Manager) — you need residential proxies. Datacenter IPs will get blocked regardless of headers or rotation strategy.</p>
<p>If you're doing mobile app testing or need maximum trustworthiness — mobile proxies are worth the premium cost.</p>
<p><a href="${buyproxyUrl('/pricing', 'blog-residential-vs-datacenter')}" target="_blank" rel="noopener">BuyProxy</a> offers all three types: <a href="${buyproxyUrl('/datacenter-proxies', 'blog-residential-vs-datacenter')}" target="_blank" rel="noopener">datacenter from $0.99/GB</a>, <a href="${buyproxyUrl('/residential-proxies', 'blog-residential-vs-datacenter')}" target="_blank" rel="noopener">residential from $0.99/GB</a> in 195+ countries, and <a href="${buyproxyUrl('/mobile-proxies', 'blog-residential-vs-datacenter')}" target="_blank" rel="noopener">mobile from $3.99/GB</a>.</p>
`,
  },
  {
    slug: 'proxy-anonymity-levels-explained',
    title: 'Elite vs Anonymous vs Transparent Proxies: Anonymity Levels Explained',
    description: 'Understand the three proxy anonymity levels — elite, anonymous, and transparent — and why it matters which type of proxy you use.',
    date: '2024-11-05',
    readTime: '5 min read',
    tags: ['proxy anonymity', 'elite proxy', 'proxy types'],
    content: `
<h2>What Is Proxy Anonymity?</h2>
<p>Proxy anonymity refers to how much information about your real connection a proxy reveals to the destination server. Not all proxies hide your identity equally — and in some cases, a "proxy" can actually make your connection <em>less</em> private by adding headers that expose your real IP.</p>
<p>There are three standardized anonymity levels, determined by which HTTP headers the proxy adds or strips before forwarding your request.</p>

<h2>Level 1: Elite Proxies (High Anonymity)</h2>
<p>Also called "high-anonymity" proxies, elite proxies:</p>
<ul>
  <li>Do <strong>not</strong> add the <code>Via</code> header</li>
  <li>Do <strong>not</strong> add <code>X-Forwarded-For</code></li>
  <li>Do <strong>not</strong> add <code>Proxy-Connection</code> or other proxy-identifying headers</li>
  <li>Strip any such headers from your original request before forwarding</li>
</ul>
<p>The destination server cannot tell a proxy is in use — it receives a request that looks identical to a direct browser connection. Your real IP is completely hidden.</p>
<p><strong>When to use:</strong> Any situation requiring genuine anonymity — account management, scraping sites with bot detection, ad fraud verification, competitive intelligence.</p>

<h2>Level 2: Anonymous Proxies</h2>
<p>Anonymous proxies hide your real IP but reveal that a proxy is being used:</p>
<ul>
  <li>The <code>Via</code> header is set (e.g., <code>Via: 1.1 proxy.example.com</code>)</li>
  <li>The <code>Proxy-Connection</code> header may be present</li>
  <li>Your real IP is <strong>not</strong> included in <code>X-Forwarded-For</code></li>
</ul>
<p>The server knows you're using a proxy but can't determine your real IP address. This is still better than a transparent proxy but less private than elite.</p>
<p><strong>When to use:</strong> When IP masking is needed but proxy detection isn't a concern — bypassing geo-restrictions, basic privacy browsing.</p>

<h2>Level 3: Transparent Proxies</h2>
<p>Transparent proxies provide no real privacy:</p>
<ul>
  <li>Your real IP is forwarded via <code>X-Forwarded-For: your.real.ip.address</code></li>
  <li>The <code>Via</code> header is present</li>
  <li>The server sees both your real IP and the proxy's IP</li>
</ul>
<p>These are typically used by ISPs and corporate networks for content filtering and caching — not for user anonymity. If you're buying a "proxy" that turns out to be transparent, you're getting zero anonymity protection.</p>
<p><strong>When to use:</strong> Never for privacy. They're useful in corporate settings for content filtering, but not for anonymous browsing.</p>

<h2>How to Check Your Proxy's Anonymity Level</h2>
<p>Use our <a href="/tools/proxy-tester">Proxy Tester</a> — it shows the anonymity level for any proxy. Alternatively, use the <a href="/tools/headers">HTTP Headers Inspector</a> to see exactly which headers your proxy is sending. Look for:</p>
<ul>
  <li><code>X-Forwarded-For</code> containing your real IP → Transparent</li>
  <li><code>Via</code> or <code>Proxy-Connection</code> headers present → Anonymous</li>
  <li>Neither present → Elite</li>
</ul>

<h2>Why Residential Proxies Are Typically Elite</h2>
<p>Quality residential proxy providers configure their exit nodes to be elite by default — they strip proxy-identifying headers before forwarding requests. Combined with using real ISP IP addresses, this makes residential proxies the most anonymous option available.</p>
<p>Datacenter proxies can also be elite at the header level, but the IP itself will be flagged as a hosting/datacenter IP in geolocation databases — defeating the purpose for many use cases.</p>

<h2>The Bottom Line</h2>
<p>For real anonymity, you need proxies that are both:</p>
<ol>
  <li><strong>Elite at the header level</strong> — no proxy-revealing headers</li>
  <li><strong>Residential at the IP level</strong> — not flagged as datacenter or proxy in IP databases</li>
</ol>
<p>Both conditions must be true. A residential IP that adds <code>X-Forwarded-For</code> headers is still anonymous-level. A datacenter IP with no proxy headers is still flagged by IP databases.</p>
<p>Test your proxies with our <a href="/tools/proxy-tester">free proxy checker</a> to verify both conditions.</p>
`,
  },
  {
    slug: 'socks5-vs-http-proxy',
    title: 'SOCKS5 vs HTTP Proxy: Key Differences and When to Use Each',
    description: 'Compare SOCKS5 and HTTP proxies — protocol support, DNS handling, authentication, anonymity, speed, and which to choose for your use case.',
    date: '2024-10-28',
    readTime: '6 min read',
    tags: ['socks5', 'http proxy', 'proxy protocols'],
    content: `
<h2>The Fundamental Difference</h2>
<p>HTTP proxies operate at the application layer — they understand HTTP and HTTPS traffic, can modify headers, cache content, and inspect requests. SOCKS5 (and SOCKS4) proxies operate at the transport layer — they blindly forward TCP (and optionally UDP) packets without understanding the protocol above them.</p>
<p>This difference has significant practical implications.</p>

<h2>Protocol Support</h2>
<h3>HTTP Proxy</h3>
<ul>
  <li>HTTP and HTTPS traffic (via CONNECT tunneling)</li>
  <li>Limited to web traffic</li>
  <li>Cannot proxy: FTP, SSH, raw TCP, UDP</li>
</ul>
<h3>SOCKS5 Proxy</h3>
<ul>
  <li>Any TCP protocol: HTTP, HTTPS, FTP, SSH, SMTP, custom protocols</li>
  <li>UDP support (optional, for DNS and other UDP-based protocols)</li>
  <li>Works with virtually any application that supports proxying</li>
</ul>
<p><strong>Winner: SOCKS5</strong> — it's protocol-agnostic and works with any application.</p>

<h2>DNS Handling</h2>
<p>This is one of the most important differences for privacy:</p>
<h3>HTTP Proxy DNS</h3>
<p>Your browser resolves DNS locally (using your system's DNS resolver) and then connects to the resolved IP through the proxy. Your DNS queries are visible to your ISP and DNS provider — even when using an HTTP proxy.</p>
<h3>SOCKS5 DNS Options</h3>
<p>SOCKS5 supports remote DNS resolution. When configured correctly (<code>socks5h://</code> in curl, or "Remote DNS" in Firefox), DNS queries are sent through the proxy tunnel and resolved by the proxy server's DNS. This prevents DNS leaks entirely.</p>
<p><strong>Winner: SOCKS5 with remote DNS</strong> — eliminates DNS leaks that HTTP proxies cannot prevent.</p>

<h2>Authentication</h2>
<p>Both protocols support username/password authentication. SOCKS5 also supports GSS-API authentication (Kerberos-based) for enterprise environments. For typical proxy use, both are equivalent.</p>

<h2>Speed and Overhead</h2>
<p>HTTP proxies add overhead — the proxy must parse HTTP headers, handle CONNECT handshakes for HTTPS, and potentially buffer requests. SOCKS5 adds minimal overhead — it just establishes a tunnel and gets out of the way.</p>
<p>In practice, for standard web traffic, the difference is negligible (a few milliseconds). For high-throughput scenarios (large file transfers, streaming), SOCKS5 can be slightly faster.</p>

<h2>Anonymity</h2>
<p>HTTP proxies can modify, add, or strip HTTP headers — which is how they reveal proxy usage (or hide it). Elite HTTP proxies strip proxy-revealing headers, achieving high anonymity at the header level.</p>
<p>SOCKS5 proxies don't touch application-layer headers at all — they're transparent at the transport layer. The receiving server only sees a connection from the proxy's IP, with no proxy-specific headers added. This makes SOCKS5 inherently elite at the header level.</p>
<p>However, both types are equal in terms of IP anonymity — what matters is whether the proxy's IP is flagged as a datacenter or residential.</p>

<h2>Application Compatibility</h2>
<h3>HTTP Proxy Compatibility</h3>
<ul>
  <li>Supported natively by browsers without extra configuration</li>
  <li>Works with most programming languages via HTTP client configuration</li>
  <li>Doesn't require app-level SOCKS support</li>
</ul>
<h3>SOCKS5 Compatibility</h3>
<ul>
  <li>Supported by most browsers, command-line tools, and modern apps</li>
  <li>Requires either native SOCKS5 support or a wrapper like Proxifier/ProxyCap</li>
  <li>Some older applications may not support SOCKS5</li>
</ul>

<h2>Quick Reference: When to Use Each</h2>
<table>
  <thead>
    <tr><th>Use Case</th><th>Recommendation</th></tr>
  </thead>
  <tbody>
    <tr><td>Web scraping (Python requests)</td><td>Either (HTTP simpler to configure)</td></tr>
    <tr><td>Web scraping (Playwright/Puppeteer)</td><td>HTTP (better browser support)</td></tr>
    <tr><td>Full privacy with DNS leak prevention</td><td>SOCKS5 with remote DNS</td></tr>
    <tr><td>Non-HTTP protocols (FTP, SSH, games)</td><td>SOCKS5 only</td></tr>
    <tr><td>Browser automation</td><td>HTTP (simpler setup)</td></tr>
    <tr><td>P2P / BitTorrent</td><td>SOCKS5 (UDP support)</td></tr>
  </tbody>
</table>

<h2>How to Test Both</h2>
<p>Use our <a href="/tools/proxy-tester">Proxy Tester</a> to test both HTTP and SOCKS5 proxies. It supports all four protocols: HTTP, HTTPS, SOCKS4, and SOCKS5 — and shows you the exit IP, anonymity level, and latency for each.</p>
<p>After testing, check our <a href="/tools/dns-leak">DNS Leak Test</a> to verify your SOCKS5 proxy is properly handling DNS resolution.</p>
`,
  },
  {
    slug: 'what-is-my-ip-address',
    title: 'What Is My IP Address? IPv4, IPv6, Public vs Private Explained',
    description: 'Everything about IP addresses — what they are, the difference between IPv4 and IPv6, public vs private IPs, dynamic vs static, and how proxies change your visible IP.',
    date: '2024-10-20',
    readTime: '8 min read',
    tags: ['ip address', 'ipv4', 'ipv6', 'networking basics'],
    content: `
<h2>What Is an IP Address?</h2>
<p>An IP address (Internet Protocol address) is a numerical label assigned to every device connected to a network. It serves two functions: identifying the host (or network interface) and providing the location for routing traffic to and from that device.</p>
<p>When you visit a website, your IP address is included in every request your browser sends. The server uses it to know where to send the response — but also to identify, track, and potentially block you.</p>

<h2>IPv4: The Standard Format</h2>
<p>IPv4 addresses are 32-bit numbers written as four decimal numbers separated by dots:</p>
<pre><code>192.168.1.100
8.8.8.8
104.21.234.12</code></pre>
<p>Each number ranges from 0 to 255. This gives a theoretical maximum of about 4.3 billion unique addresses — which ran out in 2011. IPv4 scarcity is why NAT (Network Address Translation) exists, and why ISPs share single public IPs across many customers.</p>

<h2>IPv6: The Modern Format</h2>
<p>IPv6 addresses are 128-bit numbers written as eight groups of four hexadecimal digits:</p>
<pre><code>2001:0db8:85a3:0000:0000:8a2e:0370:7334</code></pre>
<p>IPv6 provides 340 undecillion (3.4 × 10³⁸) unique addresses — enough for every grain of sand on Earth to have trillions of IP addresses. Adoption is growing but most consumer internet still uses IPv4 for public-facing services.</p>
<p>Check if you have an IPv6 address with our <a href="/tools/my-ip">What Is My IP</a> tool.</p>

<h2>Public vs Private IP Addresses</h2>
<h3>Public IP Address</h3>
<p>Your public IP is what's visible to the internet. When you visit a website, they see your public IP. It's assigned by your ISP and can change (dynamic IP) or remain the same (static IP). Your public IP reveals:</p>
<ul>
  <li>Your approximate location (country, region, often city)</li>
  <li>Your ISP</li>
  <li>Whether you appear to be using a proxy or VPN</li>
</ul>

<h3>Private IP Address</h3>
<p>Private IPs are used within your local network (home, office, etc.). They're in reserved ranges:</p>
<ul>
  <li><code>10.0.0.0 – 10.255.255.255</code></li>
  <li><code>172.16.0.0 – 172.31.255.255</code></li>
  <li><code>192.168.0.0 – 192.168.255.255</code></li>
</ul>
<p>Your router has a public IP from your ISP and translates all your devices' private IPs to that single public IP (this is NAT). Websites never see your private IP — only your router's public IP.</p>
<p><em>Exception: WebRTC can leak local IPs. Check with our <a href="/tools/dns-leak">DNS Leak Test</a>.</em></p>

<h2>Dynamic vs Static IP Addresses</h2>
<h3>Dynamic IP</h3>
<p>Most home internet connections have a dynamic IP that changes periodically (sometimes daily, sometimes every few months when the router reconnects). This is assigned by your ISP via DHCP. Pros: slightly harder to track long-term. Cons: changes unexpectedly.</p>
<h3>Static IP</h3>
<p>Static IPs never change. They're typically used by businesses, servers, and VPNs. Some ISPs offer static IPs for a monthly fee. For running a server or setting up a stable proxy, a static IP is preferred.</p>

<h2>How Proxies Change Your Visible IP</h2>
<p>When you route traffic through a proxy, the destination server sees the proxy server's IP address instead of yours. Your real IP is hidden at the server level — though it may still leak via:</p>
<ul>
  <li><strong>HTTP headers</strong> — Transparent and anonymous proxies add X-Forwarded-For headers revealing your real IP</li>
  <li><strong>WebRTC</strong> — Browser WebRTC can expose your real IP even through a proxy (HTTP proxies don't tunnel WebRTC)</li>
  <li><strong>DNS</strong> — Your DNS queries may bypass the proxy, revealing which domains you're visiting to your ISP</li>
</ul>

<h2>What Your IP Reveals About You</h2>
<p>Your public IP can expose:</p>
<ul>
  <li><strong>Country and region</strong> — with 99%+ accuracy</li>
  <li><strong>City</strong> — approximate, often accurate to the metro area</li>
  <li><strong>ISP</strong> — always accurate (determined from IP registration data)</li>
  <li><strong>Organization</strong> — the registered owner of the IP block</li>
  <li><strong>Proxy/VPN status</strong> — ip-api and similar services flag known proxy and hosting IPs</li>
</ul>
<p>What it can NOT reveal (without additional data): your exact home address, your name, your device, or your browsing history beyond a shared connection.</p>

<h2>How to Find Your IP Address</h2>
<p>The easiest method: use our <a href="/tools/my-ip">What Is My IP</a> tool — it shows your public IP plus full geolocation, ISP, ASN, and proxy/VPN detection results.</p>
<p>Alternatively, on macOS/Linux: <code>curl ifconfig.me</code></p>
<p>On Windows: <code>curl api.ipify.org</code></p>
<p>Note: these command-line methods bypass your browser proxy settings — they show your real IP from the OS level.</p>
`,
  },
]

export function getPost(slug: string): BlogPost | undefined {
  return POSTS.find(p => p.slug === slug)
}
