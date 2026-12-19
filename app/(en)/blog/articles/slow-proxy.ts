import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'why-is-my-proxy-slow',
  title: 'Why Is My Proxy Slow? Timing Every Hop With curl',
  description: 'Why is my proxy slow? Real curl timings show where the seconds go: handshakes, distance, connection reuse and exit type, plus what speed tests miss.',
  date: '2026-12-02',
  readTime: '12 min read',
  tags: ['proxy speed', 'troubleshooting', 'performance'],
  content: `
<p>A proxy is usually slow because each new connection pays three or four round trips over a longer path before the first byte arrives, and many setups open a new connection for every request. Distance multiplies that cost, residential and mobile exits add a slow and unpredictable last mile, and blocks or retries can pass for slowness. curl's timing variables tell you which of these you have in a couple of minutes, and the fix depends entirely on which number is large.</p>

<h2>Count the round trips before blaming bandwidth</h2>
<p>Most "slow proxy" complaints are about latency, not bandwidth. Here is what a cold HTTPS request through an HTTP proxy has to do before you see a byte of the page. "Your leg" is you to the gateway; "full path" is you, gateway, exit and site end to end.</p>
<table>
  <thead>
    <tr><th>Step</th><th>Round trips</th></tr>
  </thead>
  <tbody>
    <tr><td>TCP handshake with the gateway</td><td>1 on your leg</td></tr>
    <tr><td>CONNECT request; the gateway picks an exit and the exit opens TCP to the site</td><td>1 on your leg, plus the exit's own DNS lookup and handshake with the site</td></tr>
    <tr><td>TLS 1.3 handshake with the site, through the tunnel</td><td>1 over the full path</td></tr>
    <tr><td>Your request and the first byte of the answer</td><td>1 over the full path, plus server time</td></tr>
  </tbody>
</table>
<p>A request on a tunnel that is already open needs only the last row. That is the whole game: on a 10 ms path nobody notices the difference, and on a 380 ms path it is worth over a second per request, as the test below shows.</p>
<p>SOCKS5 with a username and password costs more on your leg. The client sends its list of auth methods and waits for the server's choice, sends the credentials and waits for approval, then sends the connect request (<a href="https://www.rfc-editor.org/rfc/rfc1928" target="_blank" rel="noopener noreferrer">RFC 1928</a>, with the password step defined in RFC 1929). That is three round trips to the gateway before the tunnel exists. An HTTP proxy takes the credentials in a Proxy-Authorization header on the CONNECT request itself, as the example in <a href="https://www.rfc-editor.org/rfc/rfc9110#section-9.3.6" target="_blank" rel="noopener noreferrer">RFC 9110, section 9.3.6</a> shows, so it needs one. If you are far from the gateway and open many short connections, that difference is measurable.</p>

<h2>What I measured: the same request, near and far, cold and reused</h2>
<p>To see the round trips directly, I timed one small HTTPS request against two regional AWS API endpoints, the same service in a nearby region and in a region on another continent. I ran curl 8.7.1 on macOS in December 2026, giving it the URL twice in one command so the second transfer reuses the first connection. This is the one-line format file, saved as <code>t.txt</code>:</p>
<pre><code>dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  ttfb %{time_starttransfer}  total %{time_total}  new_conns %{num_connects}</code></pre>
<p>Values are seconds and cumulative from the start of each transfer. <code>new_conns</code> is 1 when curl opened a new connection and 0 when it reused one. Output trimmed to two runs near and three far:</p>
<pre><code># nearby region
dns 0.004266  tcp 0.032621  tls 0.066395  ttfb 0.096760  total 0.096834  new_conns 1
dns 0.000010  tcp 0.000000  tls 0.000000  ttfb 0.029415  total 0.029483  new_conns 0
dns 0.010828  tcp 0.038750  tls 0.074363  ttfb 0.109585  total 0.109677  new_conns 1
dns 0.000009  tcp 0.000000  tls 0.000000  ttfb 0.029818  total 0.029947  new_conns 0

# region on another continent
dns 0.002630  tcp 0.391333  tls 0.783852  ttfb 1.176519  total 1.176748  new_conns 1
dns 0.000394  tcp 0.000000  tls 0.000000  ttfb 0.394720  total 0.395455  new_conns 0
dns 0.002365  tcp 0.378261  tls 1.110314  ttfb 1.479188  total 1.479638  new_conns 1
dns 0.000044  tcp 0.000000  tls 0.000000  ttfb 0.378319  total 0.378759  new_conns 0
dns 0.005862  tcp 0.372198  tls 0.743212  ttfb 1.120396  total 1.121040  new_conns 1
dns 0.000082  tcp 0.000000  tls 0.000000  ttfb 0.385913  total 0.389975  new_conns 0</code></pre>
<p>On the far endpoint, the TCP handshake took one round trip of about 0.38 s. The TLS 1.3 handshake (<a href="https://www.rfc-editor.org/rfc/rfc8446" target="_blank" rel="noopener noreferrer">RFC 8446</a>) added roughly one more, and the request itself one more, so a cold request cost 1.12 to 1.18 s. The middle run's handshake took two round trips instead of one and pushed the total to 1.48 s, which is why you never judge a route from one sample. Every reused request finished in 0.38 to 0.39 s: one round trip.</p>
<p>The nearby endpoint shows the same three-to-one ratio, but 0.1 s against 0.03 s is hard to feel. Distance doesn't add a fixed penalty; it multiplies every round trip, and connection reuse removes most of them. A proxy that sends your traffic somewhere far away and opens a new tunnel per request pays the worst version of both.</p>

<h2>Through a proxy, time_connect only describes the first hop</h2>
<p>Next I sent the far request through a 40-line HTTP CONNECT proxy written in Python and running on the same Mac, so the hop to the proxy cost almost nothing and everything else stayed the same:</p>
<pre><code>$ curl -s -o /dev/null -o /dev/null -x http://127.0.0.1:8899 -w @t.txt https://FAR-ENDPOINT/ https://FAR-ENDPOINT/
dns 0.000073  tcp 0.000296  tls 0.770886  ttfb 1.163515  total 1.163610  new_conns 1
dns 0.000011  tcp 0.000000  tls 0.000000  ttfb 0.385398  total 0.385504  new_conns 0

# the proxy's own log for that request
CONNECT FAR-ENDPOINT:443 HTTP/1.1 -&gt; upstream TCP connect 380 ms</code></pre>
<p>The total barely moved, but the columns did. <code>tcp</code> dropped to 0.0003 s because the <a href="https://curl.se/docs/manpage.html" target="_blank" rel="noopener noreferrer">curl manual</a> defines <code>time_connect</code> as the TCP connect "to the remote host (or proxy)". Through a proxy, that is the proxy. The site's DNS lookup and TCP handshake, 380 ms done by the proxy, now hide inside <code>time_appconnect</code> along with TLS. <code>time_namelookup</code> likewise only covers the proxy's hostname. Here is the exchange in <code>curl -v</code>:</p>
<pre><code>*   Trying 127.0.0.1:8899...
* Connected to 127.0.0.1 (127.0.0.1) port 8899
* Establish HTTP proxy tunnel to FAR-ENDPOINT:443
&gt; CONNECT FAR-ENDPOINT:443 HTTP/1.1
&lt; HTTP/1.1 200 Connection established
* CONNECT tunnel established, response 200
* SSL connection using TLSv1.3 / AEAD-CHACHA20-POLY1305-SHA256 / [blank] / UNDEF
&lt; HTTP/1.1 200 OK</code></pre>
<p>So for a proxied request, read the gaps like this:</p>
<ul>
  <li><strong>connect minus dns:</strong> your round trip to the gateway, and nothing else.</li>
  <li><strong>tls minus connect:</strong> the CONNECT exchange, the exit's DNS lookup and handshake with the site, and TLS across the whole path. This is the part that depends on which exit you got.</li>
  <li><strong>ttfb minus tls:</strong> one full-path round trip plus the site's processing time.</li>
  <li><strong>total minus ttfb:</strong> the body transfer, limited by the slowest link, which on residential exits is often the exit's own line.</li>
</ul>
<p>The reused second request took 0.385 s through the proxy, the same as direct. Once a tunnel is open, a nearby proxy adds almost nothing. A real gateway adds its own distance, but the rule holds: the cost is in opening tunnels.</p>

<h2>Run the same test on your own proxy</h2>
<p>Save this as <code>timing.txt</code> (one value per line; the line breaks are printed as they are):</p>
<pre><code>dns      %{time_namelookup}
connect  %{time_connect}
tls      %{time_appconnect}
ttfb     %{time_starttransfer}
total    %{time_total}
new      %{num_connects}
status   %{http_code}
</code></pre>
<p>Then run the same target with and without the proxy, twice per command so you see a cold and a reused request:</p>
<pre><code>curl -s -o /dev/null -o /dev/null -w @timing.txt -x http://USER:PASS@GATEWAY:PORT https://example.com/ https://example.com/
curl -s -o /dev/null -o /dev/null -w @timing.txt https://example.com/ https://example.com/</code></pre>
<p>Use a URL from the site you actually care about, because CDNs and origin servers behave differently. Repeat it 10 to 20 times and compare the median with the worst run; on rotating plans each run may land on a different exit. Then match the biggest gap:</p>
<table>
  <thead>
    <tr><th>Biggest gap</th><th>Points to</th><th>Try first</th></tr>
  </thead>
  <tbody>
    <tr><td>connect minus dns</td><td>You are far from the gateway, or your own network is slow</td><td>Run the job closer to the gateway; check the direct baseline</td></tr>
    <tr><td>tls minus connect, and it jumps between runs</td><td>A distant or slow exit, or one far from the site</td><td>Reuse tunnels; pick an exit country near the site; loosen narrow targeting</td></tr>
    <tr><td>ttfb minus tls</td><td>The site is slow, throttling you, or serving a challenge page</td><td>Check the status code and body; slow down</td></tr>
    <tr><td>total minus ttfb</td><td>Low bandwidth on the exit</td><td>Smaller responses, or a different exit type</td></tr>
    <tr><td>new is 1 on every request in your app</td><td>No connection reuse</td><td>Sessions and keep-alive (below)</td></tr>
  </tbody>
</table>
<p>If the direct run is just as slow, the proxy isn't your problem.</p>

<h2>The causes, in the order I would check them</h2>
<h3>A new tunnel for every request</h3>
<p>This is the most common one, and it often comes from code that looks harmless: calling <code>requests.get()</code> in a loop, creating a new HTTP client per task, or asking the gateway for a fresh IP on every request. An open tunnel is tied to one exit, so a new IP always means a new tunnel and the cold path from the test above. If the task doesn't need a new IP each time, keep connections open and use a sticky session so new connections land on the same exit. <a href="/blog/rotating-vs-sticky-proxy-sessions">Rotating vs sticky proxy sessions</a> covers which jobs need which.</p>
<pre><code>import requests
from requests.adapters import HTTPAdapter

PROXY = "http://USER:PASS@GATEWAY:PORT"

s = requests.Session()
s.proxies = {"http": PROXY, "https": PROXY}
s.mount("https://", HTTPAdapter(pool_maxsize=40))  # at least your thread count

r = s.get("https://example.com/", timeout=(10, 30))  # (connect, read) in seconds</code></pre>
<p>HTTP/2 helps further when the site supports it, because many requests can share one tunnel. They also share one exit IP.</p>

<h3>A long path: you, gateway, exit, site</h3>
<p>A proxied request crosses four points. A client in Europe, using a US gateway, exiting in Brazil, to reach a site hosted in Virginia crosses the Atlantic and the equator several times, and every round trip in the table above pays for all of it. Keep your client near the gateway and, when the content allows, choose an exit country near the site. City or ASN targeting is useful when you need it, but it shrinks the pool of exits the gateway can choose from.</p>

<h3>The exit is somebody's home connection</h3>
<p>A residential exit is a real household device. The gateway reaches it over the public internet, and the response leaves through that household's upload link, which on many cable and DSL plans is much slower than the download link. It shares that line with everything else the household is doing, often sits behind Wi-Fi, and can go offline in the middle of your session. Mobile exits add the radio network's scheduling delay and conditions that change as the phone moves. Datacenter proxies, and ISP proxies hosted in data centers, run on servers with provisioned links, so their timings are far more consistent. That consistency is the main reason to pick them when a target accepts them; <a href="/blog/residential-vs-datacenter-proxies">residential vs datacenter proxies</a> covers when it doesn't.</p>

<h3>SOCKS handshakes and where DNS happens</h3>
<p>Besides the extra round trips described above, SOCKS changes where the site's hostname is resolved. With <code>socks5h://</code> in curl, the proxy resolves it; with <code>socks5://</code>, your machine does and sends the proxy an IP address. For sites on DNS-steered CDNs, resolving locally can return an edge near you rather than near the exit, so the exit ends up talking to a distant server. It also sends your lookups to your own resolver, which a <a href="/blog/dns-leak-test-what-it-is-and-how-to-fix-it">DNS leak test</a> will show. HTTP proxies receive the hostname in the CONNECT request and resolve it themselves.</p>

<h3>Concurrency, pools and queues</h3>
<p>With too few workers, latency caps throughput: 5 threads at 2 seconds per request is 2.5 requests per second whatever the bandwidth. With too many, requests queue behind your plan's concurrency limit, the site's rate limit or your own connection pool. A <code>requests</code> adapter keeps at most 10 connections per host by default. Run 40 threads against it and urllib3 logs "Connection pool is full, discarding connection", meaning connections are thrown away after use and the next request starts cold. Size the pool to your thread count, as in the snippet above, then ramp concurrency in steps (5, 10, 20, 40) and stop where requests per second stops climbing.</p>

<h3>Blocks and retries that look like slowness</h3>
<p>A 403, a 429 or a challenge page that arrives in 300 ms isn't fast; it is failing quickly, and an instant retry doubles the time and, on per-GB plans, the bandwidth. Check status codes and bodies, back off with jitter, honor a Retry-After header, and stay within the site's rate limits and terms. Set timeouts too. In requests, <code>timeout=(10, 30)</code> caps the connect at 10 s and the wait between bytes at 30 s. The <a href="https://requests.readthedocs.io/en/latest/user/advanced/" target="_blank" rel="noopener noreferrer">requests documentation</a> points out that neither is a wall-clock limit and that the connect timeout applies per IP address, so a host with two dead addresses can take twice as long to fail.</p>

<h3>Your own client</h3>
<p>Sometimes the slow part is local: CPU-heavy parsing on the download threads, a headless browser fetching images and fonts you never use, a VPN running underneath the proxy, or a weak Wi-Fi link. Running the job on a server near the gateway removes several of these at once.</p>

<h2>What our Speed Test and Proxy Tester measure, exactly</h2>
<p>Both tools are useful for this, as long as you know what each number contains.</p>
<p>The <a href="/tools/speed-test">Speed Test</a> runs in your browser and talks to our server. Ping is four small requests (the server returns 1 KB each); it drops the fastest and slowest and averages the other two. Because the page was just loaded from the same server, those requests usually ride an open connection, so the figure is roughly one warm round trip plus a little server time. Download is a single 5 MB transfer timed from the moment the request goes out, so the wait for the first byte is included. Upload is a single 2 MB POST timed until our server replies. To test a proxy with it, set the proxy in your browser, confirm the exit IP changed on <a href="/tools/my-ip">What Is My IP</a>, and run it again. The difference is the cost of the proxy path to our server. It is one stream to our server, not your target, and not a measure of parallel throughput.</p>
<p>The <a href="/tools/proxy-tester">Proxy Tester</a> runs on our server instead. Its latency is the time from the start of the test until the response headers of <code>http://ip-api.com/json</code> come back through your proxy, on a brand-new connection every time. That includes the TCP handshake from our server to your proxy, the SOCKS handshake for SOCKS4 and SOCKS5 (an HTTP proxy gets the request directly, with no CONNECT exchange, the way a browser sends plain-HTTP requests), the proxy's connection to ip-api.com, and one request. It is always a cold request, so compare it with the first row of your curl test, not the reused one. Bulk mode tests up to 100 proxies with adjustable threads, timeout and delay and exports CSV, which makes it easy to compare countries or gateways side by side. If the tester's latency looks fine and your own requests are slow, look at the path between you and the gateway.</p>

<h2>When a different proxy type is the fix</h2>
<p>If the tls column stays large and jumpy after you reuse connections and shorten the path, the exit's last mile is probably the limit. When the site accepts non-residential IPs, run the same script through a datacenter or ISP exit and compare the same columns before deciding.</p>
<p>BuyProxy sells <a href="${buyproxyUrl('/isp-proxies', 'blog-why-is-my-proxy-slow')}" target="_blank" rel="noopener">rotating ISP proxies</a> from $1.49/GB and <a href="${buyproxyUrl('/datacenter-proxies', 'blog-why-is-my-proxy-slow')}" target="_blank" rel="noopener">datacenter proxies</a> from $0.99/GB. Core <a href="${buyproxyUrl('/residential-proxies', 'blog-why-is-my-proxy-slow')}" target="_blank" rel="noopener">residential proxies</a> also start at $0.99/GB, with country targeting and an optional sticky session that holds one IP for about 10 minutes. Premium Residential, from $2.99/GB, adds state, city and ASN targeting with sticky sessions you can set from 3 minutes to 24 hours; these are real home connections, so an IP can change early if the device goes offline. All plans support HTTP, HTTPS and SOCKS5 with username and password. The minimum top-up is $5 and credits never expire, so you can buy a little and run the measurements above against your own target first. Every plan is on the <a href="${buyproxyUrl('/pricing', 'blog-why-is-my-proxy-slow')}" target="_blank" rel="noopener">pricing page</a>.</p>
`,
}
