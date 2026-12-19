import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'proxy-headers-x-forwarded-for-via-forwarded',
  title: 'X-Forwarded-For, Via and Forwarded: Proxy Headers Tested',
  description: 'What X-Forwarded-For, Via, Forwarded and other proxy headers reveal, tested with a local proxy: what leaks over HTTP, why HTTPS hides it, and how to check.',
  date: '2026-12-02',
  readTime: '11 min read',
  tags: ['proxy headers', 'x-forwarded-for', 'proxy anonymity'],
  content: `
<p>Proxy headers are request headers that a proxy adds when it forwards your request. <code>X-Forwarded-For</code> carries the IP address the proxy received the request from, which for a forward proxy means you. <code>Via</code> announces that a proxy handled the request, and <code>Forwarded</code> is the standardized header that can carry both. A proxy can only add them to plain <code>http://</code> requests it forwards; inside an HTTPS tunnel it never touches the headers.</p>
<p>To see what that looks like on the wire, I wrote a 45-line forward proxy, sent requests through it and logged exactly what arrived at the other end. Everything was run on macOS with curl 8.7.1 and Python 3.9 in December 2026. Outputs are trimmed, timestamps are removed, and wherever this Mac's public IP appeared it is replaced with the documentation address 203.0.113.7.</p>

<h2>A 45-line proxy that leaks on purpose</h2>
<p>The proxy below handles plain HTTP by rebuilding each request and handles HTTPS by opening a <code>CONNECT</code> tunnel. Its only setting is how much it reveals: <code>transparent</code> adds <code>Via</code> and <code>X-Forwarded-For</code>, <code>anonymous</code> adds only <code>Via</code>, and <code>elite</code> adds nothing.</p>
<pre><code># mini_proxy.py: a toy forward proxy that shows what a proxy can add
import http.client, select, socket, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

MODE = sys.argv[1]  # transparent | anonymous | elite
HOP_BY_HOP = {"proxy-connection", "proxy-authorization", "connection", "keep-alive"}

class Proxy(BaseHTTPRequestHandler):
    def do_GET(self):  # plain http:// URLs arrive in absolute form
        url = urlsplit(self.path)
        headers = {k: v for k, v in self.headers.items() if k.lower() not in HOP_BY_HOP}
        if MODE in ("transparent", "anonymous"):
            headers["Via"] = "1.1 mini-proxy"
        if MODE == "transparent":
            headers["X-Forwarded-For"] = self.client_address[0]
        up = http.client.HTTPConnection(url.hostname, url.port or 80, timeout=10)
        up.request("GET", url.path + ("?" + url.query if url.query else ""), headers=headers)
        resp = up.getresponse()
        body = resp.read()
        self.send_response(resp.status)
        for k, v in resp.getheaders():
            if k.lower() not in HOP_BY_HOP | {"transfer-encoding", "content-length"}:
                self.send_header(k, v)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_CONNECT(self):  # https:// URLs: open a tunnel and relay bytes blindly
        host, port = self.path.rsplit(":", 1)
        remote = socket.create_connection((host, int(port)), timeout=10)
        self.send_response(200, "Connection established")
        self.end_headers()
        pair = {self.connection: remote, remote: self.connection}
        while True:
            ready, _, _ = select.select(list(pair), [], [], 10)
            if not ready:
                return
            for s in ready:
                data = s.recv(65536)
                if not data:
                    return
                pair[s].sendall(data)

ThreadingHTTPServer(("127.0.0.1", 18888), Proxy).serve_forever()</code></pre>
<p>It binds to 127.0.0.1 on purpose. Never run a toy like this on a public interface: open proxies are scanned for constantly and abused once found.</p>
<p>With <code>python3 mini_proxy.py transparent</code> running, I started <code>nc -l 127.0.0.1 18080</code> as a dumb server that prints whatever it receives, and sent a request through the proxy:</p>
<pre><code>$ curl -x http://127.0.0.1:18888 http://127.0.0.1:18080/

GET / HTTP/1.1
Accept-Encoding: identity
Host: 127.0.0.1:18080
User-Agent: curl/8.7.1
Accept: */*
Via: 1.1 mini-proxy
X-Forwarded-For: 127.0.0.1</code></pre>
<p>The last two lines are the leak. <code>127.0.0.1</code> is simply where curl ran; with the proxy on a remote server, that field would hold your home IP. In <code>elite</code> mode the same request arrives without those two lines. Also look at the first header: curl never sent <code>Accept-Encoding: identity</code>. Python's http.client added it while forwarding. Real proxy software changes requests in small ways like this too (a default header here, a different header order there), and those differences are one more thing a server can compare.</p>

<h2>What each header says and who adds it</h2>
<table>
  <thead>
    <tr><th>Header</th><th>Usually added by</th><th>What it reveals</th><th>Standard</th></tr>
  </thead>
  <tbody>
    <tr><td><code>X-Forwarded-For</code></td><td>Forward proxies, load balancers, CDNs</td><td>The client IP, then each proxy in order</td><td>None; de facto</td></tr>
    <tr><td><code>X-Real-IP</code></td><td>Mostly nginx reverse proxies</td><td>One client IP</td><td>None</td></tr>
    <tr><td><code>Forwarded</code></td><td>Some proxies and gateways</td><td>Client (<code>for</code>), proxy (<code>by</code>), host and protocol</td><td>RFC 7239</td></tr>
    <tr><td><code>Via</code></td><td>Any HTTP proxy, by the spec</td><td>That a proxy handled the request, often its name and software</td><td>RFC 9110</td></tr>
    <tr><td><code>Proxy-Connection</code></td><td>The client, addressed to its proxy</td><td>Proxy use, if the proxy forwards it</td><td>None; RFC 9110 says remove it</td></tr>
    <tr><td><code>CF-Connecting-IP</code>, <code>True-Client-IP</code></td><td>CDNs in front of the destination site</td><td>The visitor IP the CDN saw</td><td>Vendor-specific</td></tr>
  </tbody>
</table>

<h3>X-Forwarded-For</h3>
<p>Each proxy appends the address it received the request from, so the list reads left to right from the claimed client to the most recent proxy. The address of the final hop, the one actually connected to the server, is not in the list; the server sees it as the TCP peer. If a request carries several <code>X-Forwarded-For</code> lines, they count as one list in order, and <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For" target="_blank" rel="noopener noreferrer">MDN's X-Forwarded-For reference</a> is blunt that reading only one of them is not enough. No RFC defines this header, which is why implementations differ on spaces after commas, ports and IPv6 formatting.</p>

<h3>Forwarded</h3>
<p><a href="https://www.rfc-editor.org/rfc/rfc7239.html" target="_blank" rel="noopener noreferrer">RFC 7239</a> (2014) replaced the X- headers with one structured field:</p>
<pre><code>Forwarded: for=192.0.2.43, for=198.51.100.17;by=203.0.113.60;proto=http;host=example.com
Forwarded: for="[2001:db8:cafe::17]:4711"
Forwarded: for=_hidden, for=unknown</code></pre>
<p>IPv6 addresses must be quoted and bracketed. The interesting part is what the RFC says about privacy: the header "should be turned off by default", and when a proxy does use <code>for</code> or <code>by</code>, the default value SHOULD be an obfuscated identifier (a token starting with an underscore, generated fresh per request) rather than a real address. A proxy that followed those defaults would leak far less than one copying X-Forwarded-For habits. In practice few do, and servers that care check both headers.</p>

<h3>Via</h3>
<p>Via is the only header in this list that the core HTTP spec requires. <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-7.6.3" target="_blank" rel="noopener noreferrer">RFC 9110, section 7.6.3</a> says a proxy MUST send an appropriate Via in each message it forwards, for example <code>Via: 1.0 fred, 1.1 p.example.net</code>. It allows a pseudonym instead of the real host name, and it makes the software comment optional. So Via usually reveals no IP, but it always reveals that a proxy is there. Proxies sold as "elite" break this rule deliberately.</p>

<h3>Proxy-Connection</h3>
<p>This one comes from your own client. curl sends <code>Proxy-Connection: Keep-Alive</code> to the proxy with every request, plain or <code>CONNECT</code> (see the captures below). It was never meant to leave the proxy, and RFC 9110 lists it among the fields an intermediary SHOULD remove before forwarding. A proxy that passes it through tells the site a proxy was involved. Our toy proxy strips it, along with <code>Proxy-Authorization</code>.</p>

<p>Different combinations of these headers are what the transparent, anonymous and elite labels describe; <a href="/blog/proxy-anonymity-levels-explained">proxy anonymity levels explained</a> covers those labels. The rest of this post is about seeing the headers for yourself.</p>

<h2>What your proxy sees for http:// and https:// URLs</h2>
<p>To see the proxy's side, I pointed curl at <code>nc</code> posing as a proxy, with dummy credentials. For an <code>http://</code> URL, the proxy receives the complete request:</p>
<pre><code>$ curl -x http://user:pass@127.0.0.1:18081 http://example.com/

GET http://example.com/ HTTP/1.1
Host: example.com
Proxy-Authorization: Basic dXNlcjpwYXNz
User-Agent: curl/8.7.1
Accept: */*
Proxy-Connection: Keep-Alive</code></pre>
<p>For an <code>https://</code> URL, it receives only a request to open a tunnel:</p>
<pre><code>$ curl -x http://user:pass@127.0.0.1:18082 https://example.com/

CONNECT example.com:443 HTTP/1.1
Host: example.com:443
Proxy-Authorization: Basic dXNlcjpwYXNz
User-Agent: curl/8.7.1
Proxy-Connection: Keep-Alive</code></pre>
<p>After a <code>CONNECT</code>, the proxy answers 200 and, in RFC 9110's words, restricts itself to "blind forwarding" of data in both directions. When I fetched <code>https://httpbin.org/headers</code> through the transparent proxy, its log showed one line, <code>"CONNECT httpbin.org:443 HTTP/1.1" 200 -</code>, and httpbin received just <code>Host</code>, <code>User-Agent</code> and <code>Accept</code>. Same proxy, same mode, no leak, because the headers were inside TLS.</p>
<p>Four consequences follow:</p>
<ul>
  <li><strong>Test header behaviour over plain HTTP.</strong> A clean result over HTTPS proves nothing about what the proxy does to HTTP traffic.</li>
  <li><strong>TLS-intercepting proxies are the exception.</strong> A corporate gateway whose root certificate is installed on your machine decrypts the tunnel and can add any header it likes.</li>
  <li><strong>SOCKS5 relays TCP without parsing HTTP</strong>, so standard SOCKS5 servers add none of these headers on either protocol. <a href="/blog/socks5-vs-http-proxy">SOCKS5 vs HTTP proxy</a> covers the trade-offs.</li>
  <li><strong>Basic auth is encoding, not encryption.</strong> <code>dXNlcjpwYXNz</code> is base64 for <code>user:pass</code>. On a plain-HTTP connection to the proxy, anyone on the path between you and the proxy can read it.</li>
</ul>

<h2>Why an online checker can call a leaking proxy elite</h2>
<p>Any header check depends on the echo server that reports what arrived, and public echo services do not show everything. Here is the same transparent proxy against three plain-HTTP echo URLs:</p>
<pre><code>$ curl -x http://127.0.0.1:18888 http://httpbin.org/headers
{
  "headers": {
    "Accept": "*/*",
    "Accept-Encoding": "identity",
    "Host": "httpbin.org",
    "User-Agent": "curl/8.7.1"
  }
}

$ curl -x http://127.0.0.1:18888 "http://httpbin.org/headers?show_env=1"
{
  "headers": {
    "Accept": "*/*",
    "Accept-Encoding": "identity",
    "Host": "httpbin.org",
    "User-Agent": "curl/8.7.1",
    "Via": "1.1 mini-proxy",
    "X-Forwarded-For": "127.0.0.1,203.0.113.7",
    "X-Forwarded-Proto": "http"
  }
}

$ curl -x http://127.0.0.1:18888 http://postman-echo.com/headers
{"headers":{"host":"postman-echo.com","x-forwarded-proto":"https","via":"1.1 mini-proxy","accept":"*/*","user-agent":"curl/8.7.1","accept-encoding":"gzip"}}</code></pre>
<p>httpbin.org filtered both <code>Via</code> and <code>X-Forwarded-For</code> out of <code>/headers</code> and showed them only with <code>?show_env=1</code>. postman-echo.com showed <code>Via</code> but dropped <code>X-Forwarded-For</code>. And the <code>show_env</code> output shows the opposite problem: httpbin's own load balancer appended the address it saw (203.0.113.7), so <code>X-Forwarded-For</code> would be there even with a perfectly clean proxy. Checking only whether a header name is present on a CDN-fronted echo is unreliable in both directions.</p>
<p>That matters for how you read our own tools:</p>
<ul>
  <li><strong><a href="/tools/proxy-tester">Proxy Tester</a>:</strong> it tests HTTP, SOCKS4 and SOCKS5 proxies by requesting <code>http://ip-api.com/json</code> through them and reports the exit IP, country, city, ISP and response time. That part tells you whether the proxy works and which IP it exits from. HTTP proxies get ordinary forward-proxy requests (<code>GET http://...</code>, the way a browser sends them), so the proxy has every chance to add headers. The anonymity label comes from two more requests through the proxy, to <code>http://httpbin.org/headers</code> and <code>http://postman-echo.com/headers</code>; the tester combines the header names both echo back, waiting up to 1.5 seconds for the second after the first answers. <code>X-Forwarded-For</code>, <code>X-Real-IP</code> or <code>Forwarded</code> means Transparent; <code>Via</code>, <code>X-Proxy-ID</code> or any <code>Proxy-*</code> header means Anonymous; none of them means Elite; no answer from either means Unknown. It grades header names, not values. Read the label with the echo results above in mind: both services strip <code>X-Forwarded-For</code> and <code>X-Real-IP</code> before echoing, so a proxy that adds only <code>X-Forwarded-For</code> comes back Elite. When I ran the tester's code against the toy proxy in transparent mode, it graded it Anonymous, from the <code>Via</code> that postman-echo let through. Elite means nothing showed up at those two echoes, not that the proxy is proven clean; the test in the next section is the proof.</li>
  <li><strong><a href="/tools/headers">HTTP Headers Inspector</a>:</strong> it lists every request header that reached our server from your browser and highlights twelve proxy-related names, including <code>X-Forwarded-For</code>, <code>X-Real-IP</code>, <code>Forwarded</code>, <code>Via</code>, <code>Proxy-Connection</code>, <code>X-Proxy-ID</code>, <code>CF-Connecting-IP</code> and <code>True-Client-IP</code>. This site runs behind a CDN and a load balancer that add <code>X-Forwarded-For</code>, <code>CF-Connecting-IP</code> and <code>True-Client-IP</code> to every request, so the inspector counts those three even when you use no proxy. What matters is their values: with a proxy on, they should hold the proxy's exit IP and our edge addresses, never your home IP. Your browser also reaches the inspector over HTTPS, so it checks what your browser and extensions send and which IP arrived, not what an HTTP proxy would inject into plain-HTTP traffic.</li>
</ul>

<h2>The definitive test: an echo server you control</h2>
<p>For a real answer about a specific proxy, look at the raw request on a machine you own. Any small VPS works:</p>
<ol>
  <li>With the proxy off, note your real IP in <a href="/tools/my-ip">What Is My IP</a> so you can recognize it.</li>
  <li>On the server, open a port in its firewall and run <code>nc -l 8080</code>. BSD netcat, as on macOS, takes that form; traditional netcat on some Linux distributions needs <code>nc -l -p 8080</code>.</li>
  <li>From your machine, send a plain-HTTP request through the proxy: <code>curl -x http://user:pass@proxy-host:port http://your-server-ip:8080/</code></li>
  <li>Read what netcat printed, then press Ctrl+C on both ends (netcat never replies, so curl waits).</li>
</ol>
<p>Look for your real IP anywhere in the output, in any header. Then look for <code>Via</code>, <code>Forwarded</code>, <code>X-Forwarded-For</code>, <code>X-Real-IP</code>, <code>Proxy-Connection</code>, <code>X-Proxy-ID</code> and the rarer client-address names such as <code>Client-IP</code> or <code>X-Originating-IP</code>. A placeholder value still counts: <code>X-Forwarded-For: unknown</code> hides your address but tells the site a proxy was there. If the provider rotates exit IPs, repeat the test a few times, because each request may take a different path. For liveness, authentication and timeout problems, see <a href="/blog/how-to-test-if-your-proxy-is-working">how to test if your proxy is working</a>.</p>
<p>If the proxy is your own Squid, its documentation explains the defaults: <a href="https://www.squid-cache.org/Doc/config/forwarded_for/" target="_blank" rel="noopener noreferrer"><code>forwarded_for</code></a> is <code>on</code> by default and adds the client IP; <code>off</code> replaces it with <code>unknown</code>; <code>delete</code> removes the header; <code>truncate</code> keeps only the client IP. Its <code>via</code> directive is also on by default. A stock Squid is therefore a transparent proxy until you set <code>forwarded_for delete</code> and <code>via off</code>.</p>

<h2>Reading X-Forwarded-For on your own server without being fooled</h2>
<p>Turn the problem around: if you run the website, any client can send any header. One request with a made-up value shows what happens:</p>
<pre><code>$ curl -H "X-Forwarded-For: 192.0.2.55" "https://httpbin.org/headers?show_env=1"
    "X-Forwarded-For": "192.0.2.55,203.0.113.7",</code></pre>
<p>httpbin's load balancer appended the real client address instead of replacing the header, which is common behaviour; Cloudflare documents the same append for requests that arrive with an X-Forwarded-For already set. An application that trusts the leftmost entry will log, rate-limit or allowlist <code>192.0.2.55</code>, an address the client simply typed. That is how IP rate limits and admin allowlists get bypassed.</p>
<p>The fix is to read the list from the right and trust only entries added by proxies you control. MDN describes two ways: count your proxies (with one load balancer, the rightmost entry is the client), or keep a list of trusted proxy ranges and walk from the right, skipping them, until the first address you do not trust. nginx's <a href="https://nginx.org/en/docs/http/ngx_http_realip_module.html" target="_blank" rel="noopener noreferrer">realip module</a> does the second:</p>
<pre><code>set_real_ip_from 10.0.0.0/8;     # your load balancers
real_ip_header   X-Forwarded-For;
real_ip_recursive on;            # skip trusted addresses from the right</code></pre>
<p>In Express, <code>app.set('trust proxy', 1)</code> trusts exactly one hop in front of the app. Behind a CDN, accept <code>CF-Connecting-IP</code> or <code>True-Client-IP</code> only on connections that come from that CDN's published ranges, and make sure the origin cannot be reached any other way.</p>
<p>For proxy users there are two lessons. Adding a fake <code>X-Forwarded-For</code> yourself rarely fools a site configured this way. And a transparent proxy hurts even on a well-configured site: the site treats the proxy as the client, but your real IP still sits in the header for its logs and fraud systems to read.</p>

<h2>Checking a BuyProxy endpoint the same way</h2>
<p>Header behaviour belongs to the gateway you connect to, so run the echo-server test on any provider before trusting it, BuyProxy included. BuyProxy (buyproxy.org) sells per-GB <a href="${buyproxyUrl('/residential-proxies', 'blog-proxy-headers-x-forwarded-for-via-forwarded')}" target="_blank" rel="noopener">residential proxies</a> from $0.99/GB, <a href="${buyproxyUrl('/datacenter-proxies', 'blog-proxy-headers-x-forwarded-for-via-forwarded')}" target="_blank" rel="noopener">datacenter proxies</a> from $0.99/GB, rotating ISP proxies from $1.49/GB and IPv6 proxies from $0.29/GB (full list on the <a href="${buyproxyUrl('/pricing', 'blog-proxy-headers-x-forwarded-for-via-forwarded')}" target="_blank" rel="noopener">pricing page</a>). They support HTTP, HTTPS and SOCKS5 with username and password authentication, so you can keep HTTP header handling out of the path entirely by using SOCKS5 or <code>https://</code> targets. Top-ups start at $5, by card or crypto, and credits never expire.</p>
`,
}
