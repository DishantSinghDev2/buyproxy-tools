import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'dns-leak-test-what-it-is-and-how-to-fix-it',
  title: 'DNS Leak Test: How to Check Your Resolver and Fix a Leak',
  description: 'A DNS leak test shows which resolver handles your lookups. Real curl, Chrome and dig tests show how SOCKS5 leaks, what socks5h fixes and how to check it.',
  date: '2026-12-02',
  readTime: '13 min read',
  tags: ['dns leak', 'socks5', 'proxy privacy'],
  content: `
<p>A DNS leak test tells you which DNS resolver is turning hostnames into IP addresses for you. Run it with your proxy or VPN switched on. If it still lists your ISP's resolver, or the public resolver your router normally uses, the names of the sites you visit are being looked up outside the tunnel, even though the connections themselves leave from the proxy's IP. With proxies the cause is nearly always one client setting: a SOCKS5 client that resolves names itself (<code>socks5://</code>) instead of handing the hostname to the proxy (<code>socks5h://</code>). HTTP proxies don't have this problem for the sites you request.</p>
<p>Everything below was run on a Mac (macOS 27.0.1) on 2 December 2026 with curl 8.7.1, dig 9.10.6 and Google Chrome 158, against a small logging proxy on 127.0.0.1. Outputs are trimmed, and public addresses belonging to this machine and its ISP are replaced with documentation ranges (192.0.2.x, 198.51.100.x, 203.0.113.x, 2001:db8::).</p>
<p>A note on our own tool first: our <a href="/tools/dns-leak">DNS Leak Test</a> page does not identify your resolver. It compares the IP our server sees over HTTP with the addresses your browser exposes through WebRTC. The section on testing your resolver yourself explains what the page does check and how to run the resolver test it doesn't.</p>

<h2>What your resolver learns while the proxy hides your IP</h2>
<p>A lookup is a small packet asking for the address of a name, and it comes from your IP. Whoever runs the resolver can log that name next to your address and a timestamp. On most home connections that's the ISP: the router hands itself out as the DNS server and forwards upstream. On this Mac, <code>scutil --dns</code> shows the usual picture, one resolver on the router plus the multicast DNS entries macOS keeps for .local names:</p>
<pre><code>$ scutil --dns
resolver #1
  nameserver[0] : 192.168.1.1
  if_index : 15 (en0)
  flags    : Request A records
  reach    : 0x00020002 (Reachable,Directly Reachable Address)
resolver #2
  domain   : local
  options  : mdns
...</code></pre>
<p>The proxy changes the address the website sees. It does nothing to the resolver's log if the lookup never went through the proxy.</p>
<p>Public resolvers can pass on more than people expect. EDNS Client Subnet (ECS) lets a resolver forward part of your address to the authoritative nameserver so a CDN can choose a nearby server. <a href="https://www.rfc-editor.org/rfc/rfc7871" target="_blank" rel="noopener noreferrer">RFC 7871</a>, which defines it, recommends truncating IPv4 addresses to 24 bits, which still narrows you down to one block of 256 addresses at your ISP. Google runs a test name whose answer echoes what its nameserver received, so you can watch this happen:</p>
<pre><code>$ dig +short TXT o-o.myaddr.l.google.com @8.8.8.8
"192.0.2.21"
"edns0-client-subnet 203.0.113.0/24"

$ dig +short TXT o-o.myaddr.l.google.com @1.1.1.1
"2001:db8:cf::6"

$ dig +short TXT o-o.myaddr.l.google.com @9.9.9.9
"192.0.2.30"</code></pre>
<p>Through 8.8.8.8, Google's nameserver saw two things: the address of Google's resolver, and the /24 my Mac sits in. Through Cloudflare's 1.1.1.1 and Quad9's 9.9.9.9 it saw only the resolver. Now picture a script that resolves names locally through Google Public DNS and then connects through a proxy in another country. If the target's DNS provider accepts ECS, it learns your home subnet a moment before a connection arrives from the proxy, and the CDN may answer with an edge server near your home instead of near your exit. That gives you a slower path and a location mismatch, the same kind of disagreement explained in <a href="/blog/why-does-my-ip-show-the-wrong-location">why your IP shows the wrong location</a>. When the proxy does the lookup, any subnet sent along is the proxy's.</p>

<h2>One question decides it: who turns the name into an address</h2>
<p>Every proxy protocol has a moment where the client tells the proxy where to connect. Whatever it puts in that message tells you whether a local lookup happened first.</p>
<table>
  <thead>
    <tr><th>Client setting</th><th>What the proxy receives</th><th>Who resolves the target</th></tr>
  </thead>
  <tbody>
    <tr><td>HTTP proxy, https:// URL</td><td><code>CONNECT example.com:443</code></td><td>Proxy</td></tr>
    <tr><td>HTTP proxy, http:// URL</td><td>The full URL in the request line</td><td>Proxy</td></tr>
    <tr><td>SOCKS4</td><td>A 4-byte IPv4 address</td><td>Your machine</td></tr>
    <tr><td>SOCKS4a</td><td>A hostname</td><td>Proxy</td></tr>
    <tr><td>SOCKS5, address type 0x01 or 0x04</td><td>An IPv4 or IPv6 address</td><td>Your machine</td></tr>
    <tr><td>SOCKS5, address type 0x03</td><td>A hostname</td><td>Proxy</td></tr>
  </tbody>
</table>
<p>SOCKS5 allows either. <a href="https://www.rfc-editor.org/rfc/rfc1928" target="_blank" rel="noopener noreferrer">RFC 1928</a> defines an address type byte (ATYP) in the connect request: X'01' for IPv4, X'03' for a domain name, X'04' for IPv6. The protocol doesn't care which; the client picks. curl's convention is that <code>socks5://</code> means "resolve locally and send an address" and <code>socks5h://</code> means "send the hostname", and the <a href="https://everything.curl.dev/usingcurl/proxies/socks.html" target="_blank" rel="noopener noreferrer">SOCKS chapter of Everything curl</a> lists which side resolves for each scheme, SOCKS4 and SOCKS4a included. <a href="https://requests.readthedocs.io/en/latest/user/advanced/#socks" target="_blank" rel="noopener noreferrer">Python requests documents the same rule</a> and says it follows curl on purpose.</p>

<h3>What a SOCKS5 proxy actually receives from curl</h3>
<p>To see the difference on the wire instead of trusting the docs, I wrote a Python proxy of about 100 lines that listens on 127.0.0.1:1080, speaks both SOCKS5 and HTTP CONNECT, logs each request and relays the traffic. Then I sent three curl requests to the same URL:</p>
<pre><code>$ curl -sv -o /dev/null -x socks5://127.0.0.1:1080 https://example.com
* Host example.com:443 was resolved.
* SOCKS5 connect to 104.20.23.154:443 (locally resolved)

$ curl -sv -o /dev/null -x socks5h://127.0.0.1:1080 https://example.com
* SOCKS5 connect to example.com:443 (remotely resolved)

$ curl -sv -o /dev/null -x http://127.0.0.1:1080 https://example.com
&gt; CONNECT example.com:443 HTTP/1.1

# what the proxy logged
SOCKS5 CMD=1 ATYP=0x01 (IPv4) target=104.20.23.154:443
SOCKS5 CMD=1 ATYP=0x03 (DOMAIN) target=example.com:443
HTTP  CONNECT example.com:443 HTTP/1.1</code></pre>
<p>With <code>socks5://</code>, curl asked the system resolver for example.com and then gave the proxy a bare address. A real proxy would connect to the right server, so nothing looks broken. That's what makes this leak easy to miss: everything works. The other two requests handed over the name and never resolved it locally.</p>
<p>In every case curl still resolves the proxy's own hostname locally. That lookup tells your resolver which proxy service you use, not which sites you visit, and the only way around it is to configure the proxy by IP address.</p>

<h3>Browsers: Chrome always sends the name, Firefox does by default since 128</h3>
<p>The <a href="https://chromium.googlesource.com/chromium/src/+/main/net/docs/proxy.md" target="_blank" rel="noopener noreferrer">Chromium proxy documentation</a> says that with a SOCKS5 proxy Chrome always leaves name resolution to the proxy and has no option to change that, that with SOCKS4 it always resolves locally because it won't use SOCKS4a, and that it supports no SOCKS5 authentication method at all. I pointed a fresh headless Chrome 158 profile at the logging proxy and loaded example.com. The proxy saw 12 SOCKS5 connections in about a second, every one with ATYP 0x03:</p>
<pre><code>SOCKS5 CMD=1 ATYP=0x03 (DOMAIN) target=clients2.google.com:80
SOCKS5 CMD=1 ATYP=0x03 (DOMAIN) target=www.gstatic.com:443
SOCKS5 CMD=1 ATYP=0x03 (DOMAIN) target=accounts.google.com:443
SOCKS5 CMD=1 ATYP=0x03 (DOMAIN) target=update.googleapis.com:443
SOCKS5 CMD=1 ATYP=0x03 (DOMAIN) target=example.com:443
...</code></pre>
<p>Ten of the twelve were Chrome's own background requests to Google, a reminder that a browser on a proxy is never fetching only your page.</p>
<p>Firefox used to resolve locally unless you ticked "Proxy DNS when using SOCKS v5". <a href="https://bugzilla.mozilla.org/show_bug.cgi?id=1741375" target="_blank" rel="noopener noreferrer">Mozilla bug 1741375</a> changed that in Firefox 128 by splitting the preference in two: <code>network.proxy.socks5_remote_dns</code> now defaults to true, while <code>network.proxy.socks_remote_dns</code>, which now covers only SOCKS4, stays off. On any Firefox older than 128, tick the box yourself.</p>
<p>Browsers still make a few lookups of their own. Chrome resolves the STUN server that WebRTC uses through your local resolver, even with SOCKS5 configured: when I blocked local DNS with <code>--host-resolver-rules</code>, the STUN step failed. STUN is also how a page finds your real IP behind a proxy, which is a separate leak with its own fixes, covered in <a href="/blog/webrtc-leak-real-ip-behind-proxy">how WebRTC exposes your IP behind a proxy</a>.</p>

<h2>Testing your resolver yourself, because our page doesn't</h2>
<p>Here is exactly what our DNS Leak Test page checks: the IP our server sees on your HTTP request, with its country, ISP and reverse DNS name; the IPv4 addresses your browser reveals through WebRTC; and whether the two differ. The two DNS-over-HTTPS rows are lookups of example.com that our server makes to Cloudflare and Google. They show that those services answer, and nothing about your machine. So a green result there means "no WebRTC mismatch", not "no DNS leak". These three methods test the resolver itself.</p>

<h3>In a browser: make it look up a name nobody has asked for</h3>
<p>Resolver tests make your browser fetch a few random subdomains under a domain the test site controls, something like k3x9q2.test.example. No resolver has those names cached, so each lookup travels all the way to the site's authoritative nameserver, which records the address of the resolver that asked and shows it back to you. dnsleaktest.com (run the extended test), browserleaks.com/dns and ipleak.net all work this way.</p>
<ol>
  <li>Run the test with the proxy off and note the resolvers and their ISPs.</li>
  <li>Turn the proxy on in the same browser, restart the browser so cached lookups and open connections are dropped, and run the test again.</li>
  <li>With an HTTP proxy, or SOCKS5 with remote DNS, the list should change to resolvers in the proxy's network or near its exit. If your ISP or your usual public resolver is still there, the browser is resolving locally.</li>
</ol>
<p>Two things trip people up. A large public resolver shows up as addresses in its own network wherever you are, so judge by country and by whether the list changed, not by the operator's name alone. And a browser test only covers that browser. Your scripts, mail client and OS updater each have their own proxy settings, or none.</p>

<h3>In a terminal: ask the resolver who it is</h3>
<p>Akamai runs a name that answers with the address of whichever resolver asked for it. Query it through the default resolver and then through a couple of public ones:</p>
<pre><code>$ dig +short whoami.akamai.net
198.51.100.53        # the ISP resolver my router forwards to
$ dig +short whoami.akamai.net @1.1.1.1
192.0.2.10           # an address in Cloudflare's network
$ dig +short whoami.akamai.net @8.8.8.8
192.0.2.20           # an address in Google's network</code></pre>
<p>On a Mac, treat the first result with care. dig reads its server from /etc/resolv.conf, and on macOS that file opens with Apple's own notice that it "is not consulted" for name resolution by most processes. The real configuration, including the per-domain resolvers VPN clients add, is what <code>scutil --dns</code> prints. To resolve a name the way Safari or curl would, use <code>dscacheutil -q host -a name example.com</code>. On Windows, <code>Resolve-DnsName</code> goes through the system resolver, and on Linux with systemd-resolved, <code>resolvectl query</code> does.</p>
<p>The <code>o-o.myaddr.l.google.com</code> query from earlier is the second half of this check: run it against whatever resolver you use and see whether your subnet travels with your lookups.</p>

<h3>For a script or app: catch what it sends</h3>
<p>For code, the most reliable check is to point it at a fake SOCKS5 server that logs the connect request and then refuses it. This is the whole thing (Python 3.8 or later, standard library only):</p>
<pre><code># socks5-sniff.py: logs what a SOCKS5 client asks for, then refuses
import socket

srv = socket.create_server(("127.0.0.1", 1081))
print("listening on 127.0.0.1:1081", flush=True)
while True:
    c, _ = srv.accept()
    c.recv(262)                        # greeting: version, auth methods
    c.sendall(bytes([5, 0]))           # pick "no authentication"
    req = c.recv(262)                  # VER CMD RSV ATYP ADDR PORT
    atyp, port = req[3], int.from_bytes(req[-2:], "big")
    if atyp == 1:
        print("IPv4", socket.inet_ntoa(req[4:8]), port, "&lt;- client resolved it", flush=True)
    elif atyp == 3:
        print("NAME", req[5:5 + req[4]].decode(), port, "&lt;- proxy would resolve it", flush=True)
    elif atyp == 4:
        print("IPv6", socket.inet_ntop(socket.AF_INET6, req[4:20]), port, "&lt;- client resolved it", flush=True)
    c.sendall(bytes([5, 2, 0, 1, 0, 0, 0, 0, 0, 0]))  # "not allowed by ruleset"
    c.close()</code></pre>
<p>Run it, then point your client at 127.0.0.1:1081 without a username or password, since the sniffer only offers the no-authentication method. These are four curl invocations, including the ALL_PROXY variable that curl and many other tools read:</p>
<pre><code>$ curl -s -x socks5://127.0.0.1:1081 https://example.org
$ curl -s -x socks5h://127.0.0.1:1081 https://example.org
$ ALL_PROXY=socks5://127.0.0.1:1081 curl -s https://www.wikipedia.org
$ curl -s --socks5-hostname 127.0.0.1:1081 https://www.wikipedia.org

listening on 127.0.0.1:1081
IPv4 104.20.26.136 443 &lt;- client resolved it
NAME example.org 443 &lt;- proxy would resolve it
IPv4 103.102.166.224 443 &lt;- client resolved it
NAME www.wikipedia.org 443 &lt;- proxy would resolve it</code></pre>
<p>A NAME line means the client will hand hostnames to your real proxy as well. An IPv4 or IPv6 line means it looked the name up first. Every curl call exits with an error, which is expected because the sniffer refuses the connection after logging it. If you have root, a packet capture is the other honest check: <code>sudo tcpdump -n -i en0 port 53</code> on a Mac (<code>-i any</code> on Linux) shows plain DNS queries as they leave. It can't see DNS over HTTPS or TLS.</p>

<h2>Fixes, client by client</h2>
<table>
  <thead>
    <tr><th>Client</th><th>Default</th><th>Fix</th></tr>
  </thead>
  <tbody>
    <tr><td>curl with <code>socks5://</code> or <code>ALL_PROXY=socks5://</code></td><td>Resolves locally</td><td>Use <code>socks5h://</code> or <code>--socks5-hostname</code></td></tr>
    <tr><td>curl with an <code>http://</code> proxy</td><td>Proxy resolves</td><td>Nothing to change</td></tr>
    <tr><td>Python requests with <code>socks5://</code></td><td>Resolves locally</td><td>Use <code>socks5h://</code></td></tr>
    <tr><td>Firefox 128 or later, SOCKS v5</td><td>Proxy resolves</td><td>Leave "Proxy DNS when using SOCKS v5" ticked</td></tr>
    <tr><td>Firefox before 128, SOCKS v5</td><td>Resolves locally</td><td>Tick "Proxy DNS when using SOCKS v5"</td></tr>
    <tr><td>Chrome and other Chromium browsers, SOCKS5</td><td>Proxy resolves</td><td>Add <code>--host-resolver-rules</code> for stray lookups; no SOCKS5 auth, so use an HTTP endpoint for a proxy with a login</td></tr>
    <tr><td>Anything on SOCKS4</td><td>Resolves locally, IPv4 only</td><td>Move to SOCKS5 with remote DNS, or an HTTP proxy</td></tr>
  </tbody>
</table>

<h3>curl and Python</h3>
<pre><code># one request
curl -x socks5h://USER:PASS@proxy.example.com:1080 https://example.com

# every curl in this shell
export ALL_PROXY=socks5h://USER:PASS@proxy.example.com:1080</code></pre>
<p>For requests, install SOCKS support with <code>pip install "requests[socks]"</code>, then use the h scheme for both keys:</p>
<pre><code>import requests

proxy = "socks5h://USER:PASS@proxy.example.com:1080"
r = requests.get("https://example.com",
                 proxies={"http": proxy, "https": proxy},
                 timeout=30)
print(r.status_code)</code></pre>
<p>Drop the h and requests resolves on your machine before connecting. For any other library, don't guess from its docs: run the sniffer above and read the log.</p>

<h3>Chrome, Puppeteer and Playwright</h3>
<pre><code>google-chrome --proxy-server="http://proxy.example.com:8080" --host-resolver-rules="MAP * ~NOTFOUND , EXCLUDE proxy.example.com"</code></pre>
<p>The second flag makes every lookup Chrome would do by itself fail, except for the proxy's own hostname. Pages still load because the proxy resolves them: with an HTTP proxy and local DNS blocked this way, Chrome 158 loaded example.com normally in my test, and the proxy received <code>CONNECT example.com:443</code> with the name intact. Anything that needs a local lookup, such as the WebRTC STUN step, stops working, which is the point. On macOS the binary is /Applications/Google Chrome.app/Contents/MacOS/Google Chrome. Puppeteer and Playwright pass the same flags through their launch arguments:</p>
<pre><code>const browser = await chromium.launch({
  proxy: { server: 'http://proxy.example.com:8080', username: 'USER', password: 'PASS' },
  args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE proxy.example.com'],
});</code></pre>

<h2>When a VPN is the thing leaking</h2>
<p>Most people who search for a DNS leak test are on a VPN, and the causes differ, because a VPN changes routes instead of handing names to a proxy.</p>
<ul>
  <li><strong>Windows asks every network.</strong> Microsoft's description of the "Turn off smart multi-homed name resolution" policy (Network, DNS Client) says that even when you enable it, DNS queries are still issued across all networks first; the policy only stops the parallel LLMNR and NetBIOS queries. So flipping that policy, a common tip, doesn't close the hole. The VPN client has to block DNS outside the tunnel, which most label "DNS leak protection".</li>
  <li><strong>IPv6 outside an IPv4-only tunnel.</strong> If your router advertises an IPv6 DNS server and the VPN only carries IPv4, lookups to that server go straight out. Use a VPN that tunnels or blocks IPv6.</li>
  <li><strong>Browser DNS over HTTPS.</strong> Chrome, Edge and Firefox can send lookups directly to a DoH provider. Encryption keeps your ISP from reading them, but it's still a resolver you didn't pick for this session, and if that provider sends ECS, the nameserver still gets your subnet. Point secure DNS at the VPN's resolver or turn it off while connected.</li>
  <li><strong>Split tunneling.</strong> Apps excluded from the tunnel use the normal resolver, by design.</li>
</ul>
<p>Re-run the browser test after reconnects, network changes and OS updates; DNS settings are the kind that quietly revert. Then confirm the exit itself with the checks in <a href="/blog/how-to-test-if-your-proxy-is-working">how to test if your proxy is working</a>.</p>

<h2>Using BuyProxy endpoints without leaking lookups</h2>
<p>A proxy can only resolve a name it receives, so whichever provider you use, the fix lives in your client. <a href="${buyproxyUrl('/residential-proxies', 'blog-dns-leak-test-what-it-is-and-how-to-fix-it')}" target="_blank" rel="noopener">BuyProxy</a> supports HTTP, HTTPS and SOCKS5 with username and password authentication, and doesn't offer SOCKS4, so avoiding the local-lookup trap in the table above comes down to writing <code>socks5h://</code> in scripts and using the HTTP endpoint in browsers, where Chrome can't log in to SOCKS5 at all. Residential Proxies start at $0.99/GB with country targeting in 195+ countries. <a href="${buyproxyUrl('/premium-residential-proxies', 'blog-dns-leak-test-what-it-is-and-how-to-fix-it')}" target="_blank" rel="noopener">Premium Residential</a>, from $2.99/GB, adds state, city and ASN targeting when a country isn't specific enough. The minimum top-up is $5, credits never expire, and you can pay by card or crypto. All rates are on the <a href="${buyproxyUrl('/pricing', 'blog-dns-leak-test-what-it-is-and-how-to-fix-it')}" target="_blank" rel="noopener">pricing page</a>.</p>
`,
}
