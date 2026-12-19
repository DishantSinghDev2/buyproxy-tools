import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'rotating-vs-sticky-proxy-sessions',
  title: 'Rotating vs Sticky Proxy Sessions: When Your IP Changes',
  description: 'Rotating proxies change IP per connection, not per request. A local test shows how keep-alive bends rotation, when to go sticky, and how long to hold an IP.',
  date: '2026-12-02',
  readTime: '11 min read',
  tags: ['rotating proxy', 'sticky sessions', 'proxy basics'],
  content: `
<p>A <strong>rotating</strong> proxy gives you a new exit IP each time you open a new connection through its gateway. A <strong>sticky</strong> session keeps sending your traffic out through the same exit for a set time, keyed to a session ID you choose. Use sticky when the site has to tie one step to the next (a login, a cart, a multi-page form), and rotate when every request stands on its own.</p>
<p>One detail changes how you should write your client. For HTTPS, a rotating gateway can only change your IP when a new connection opens, so "new IP per request" really means "new IP per connection", and your HTTP library decides how often that happens. The local test below shows a Python requests.Session on a rotating gateway behaving like neither mode.</p>

<h2>What the gateway sees when you fetch an HTTPS page</h2>
<p>Your client never asks the gateway for the page itself. It sends a CONNECT request that names only the host and port. The gateway opens a TCP connection to that host from one of its exits, replies 200, and from then on relays encrypted bytes it can't read. This is curl going through the local test gateway described in the next section (trimmed):</p>
<pre><code>$ curl -sv -x http://USER-session-a1b2:PASS@127.0.0.1:3129 --cacert cert.pem https://localhost:9443/ip
&gt; CONNECT localhost:9443 HTTP/1.1
&gt; Host: localhost:9443
&gt; Proxy-Authorization: Basic VVNFUi1zZXNzaW9uLWExYjI6UEFTUw==
&gt; User-Agent: curl/8.7.1
&gt; Proxy-Connection: Keep-Alive
&gt;
&lt; HTTP/1.1 200 Connection established
&lt;
* CONNECT tunnel established, response 200
* (304) (OUT), TLS handshake, Client hello (1):
...
&gt; GET /ip HTTP/1.1
&gt; Host: localhost:9443
...
{"ip": "203.0.113.14"}</code></pre>
<p><a href="https://www.rfc-editor.org/rfc/rfc9110#section-9.3.6" target="_blank" rel="noopener noreferrer">RFC 9110, section 9.3.6 (CONNECT)</a> says that after a successful reply the proxy restricts itself to "blind forwarding of data, in both directions, until the tunnel is closed." Everything the gateway learns about you comes from the few header lines above: the destination host and port, and the username, which is where providers put session IDs and targeting options. The GET line, your cookies and every later request on that connection travel inside TLS. The only moment the gateway can choose an exit is when the tunnel opens.</p>
<p>Plain http:// URLs work differently. The client sends each request to the proxy with the full URL in the request line, the absolute form in <a href="https://www.rfc-editor.org/rfc/rfc9112#section-3.2.2" target="_blank" rel="noopener noreferrer">RFC 9112, section 3.2.2</a>, so the gateway sees every request and could pick a new exit for each one, even on a reused connection. Whether it does is up to the provider, and very little worth fetching is still served over plain HTTP. SOCKS5 behaves like CONNECT: each SOCKS connect command opens one TCP stream through one exit. The <a href="/blog/socks5-vs-http-proxy">SOCKS5 vs HTTP proxy comparison</a> covers the other differences.</p>

<h2>A test: one rotating gateway, called five different ways</h2>
<p>To see the effect without guessing at any provider's internals, I wrote a small Python lab that runs two servers on 127.0.0.1:</p>
<ul>
  <li>A toy gateway on port 3129. Every new CONNECT tunnel gets the next address from 203.0.113.0/24, a documentation range standing in for real exit IPs. If the proxy username contains "session-" followed by an ID, the same ID always gets the same exit, which is a sticky session.</li>
  <li>An HTTPS origin on port 9443 that replies with the exit address of the tunnel the request arrived on. Like most real web servers it closes keep-alive connections that sit idle; here the limit is 5 seconds.</li>
</ul>
<p>Everything ran on macOS in December 2026 with curl 8.7.1, Python 3.9.6 and requests 2.32.5. First, curl:</p>
<pre><code># three separate runs: three connections, three exits
$ for i in 1 2 3; do curl -s -x http://127.0.0.1:3129 --cacert cert.pem https://localhost:9443/ip; echo; done
{"ip": "203.0.113.10"}
{"ip": "203.0.113.11"}
{"ip": "203.0.113.12"}

# one run, two URLs: curl reuses its connection, so one exit
$ curl -s -x http://127.0.0.1:3129 --cacert cert.pem https://localhost:9443/ip https://localhost:9443/ip
{"ip": "203.0.113.13"}{"ip": "203.0.113.13"}

# sticky username, three separate runs: the same exit every time
$ for i in 1 2 3; do curl -s -x http://USER-session-a1b2:PASS@127.0.0.1:3129 --cacert cert.pem https://localhost:9443/ip; echo; done
{"ip": "203.0.113.14"}
{"ip": "203.0.113.14"}
{"ip": "203.0.113.14"}</code></pre>
<p>Then Python, through the gateway without a session ID, so in rotating mode. Stripped of its print labels, the Session part of the script boils down to this:</p>
<pre><code>PROXY = "http://127.0.0.1:3129"
s = requests.Session()
s.proxies.update({"http": PROXY, "https": PROXY})
s.verify = "cert.pem"
for _ in range(3):
    print(s.get("https://localhost:9443/ip").json()["ip"])</code></pre>
<p>Output from the full script:</p>
<pre><code>requests.get(), 3 calls:
   203.0.113.15
   203.0.113.16
   203.0.113.17
requests.Session(), 3 calls:
   203.0.113.18
   203.0.113.18
   203.0.113.18
same Session, different hostname (127.0.0.1):
   203.0.113.19
same Session, back to localhost after 6 s idle:
   203.0.113.20</code></pre>
<p>The gateway's log shows what happened underneath (trimmed to the Session calls):</p>
<pre><code>[gateway   9.1s] tunnel 11: CONNECT localhost:9443 user=- -&gt; exit 203.0.113.18
[gateway   9.1s] tunnel 12: CONNECT 127.0.0.1:9443 user=- -&gt; exit 203.0.113.19
[gateway  14.1s] tunnel 11: closed after 2604 bytes
[gateway  14.1s] tunnel 12: closed after 1832 bytes
[gateway  15.1s] tunnel 13: CONNECT localhost:9443 user=- -&gt; exit 203.0.113.20</code></pre>
<p>Three requests to localhost went through one tunnel. The second hostname got its own tunnel. Both tunnels closed exactly 5 seconds after their last use, when the origin dropped the idle connections, and the next request had to open tunnel 13 with a new exit.</p>

<h2>What the test means for real code</h2>
<ul>
  <li><strong>A Session on a rotating plan doesn't rotate.</strong> requests keeps the connection to each host open and reuses it, as <a href="https://requests.readthedocs.io/en/latest/user/advanced/#session-objects" target="_blank" rel="noopener noreferrer">the requests documentation on Session objects</a> says it will, so three calls left through one exit. Browsers and HTTP/2 clients go further, carrying many requests to a site over a single connection.</li>
  <li><strong>It isn't sticky either.</strong> The exit changed when the Session called a second hostname, because each host gets its own pooled connection and therefore its own tunnel. It changed again after the server closed an idle connection. On a real site you don't control that timeout, so the IP flips at moments you didn't choose: the login on one exit, the next page on another, with the same session cookie. To a fraud check, that looks a lot like a stolen cookie.</li>
  <li><strong>Sticky routing survives new connections.</strong> The session ID in the username is matched every time a tunnel opens, so separate curl runs kept one exit. That is the property multi-step flows need, and it doesn't depend on how your client handles connections.</li>
  <li><strong>Unread response bodies cost you an exit.</strong> The same documentation notes that a connection only returns to the pool once the response body has been read in full. With stream=True and a body you never finish reading, the next call opens a new connection, which on a rotating plan means a new IP.</li>
</ul>

<h2>Make the client match the mode you chose</h2>
<p>If you want a fresh IP for every request, force a fresh connection for every request. Separate curl runs do that, and so does requests.get() without a Session. With a Session, send a Connection: close header. In a fresh run of the same lab:</p>
<pre><code># s.get("https://localhost:9443/ip", headers={"Connection": "close"}), three times
Session + "Connection: close", 3 calls:
   203.0.113.11
   203.0.113.12
   203.0.113.13</code></pre>
<p>The cost is a new TCP connection, CONNECT exchange and TLS handshake through the gateway on every request, which adds latency. <a href="/blog/why-is-my-proxy-slow">Why Is My Proxy Slow?</a> breaks those costs down.</p>
<p>If you want one IP across several hostnames and idle gaps, don't rely on keep-alive. Use a sticky session ID. Most providers set stickiness through the proxy username: you append a session parameter and an ID you make up, and sometimes a duration. The gateway maps that ID to an exit until the session expires or the exit goes away. A new ID gets a new IP, so ten workers with ten IDs normally get ten different IPs. The exact syntax differs by provider, so copy it from your dashboard and build the username in one place:</p>
<pre><code>import secrets

GATEWAY = "gateway.example.com:PORT"
PASSWORD = "PASS"
# Example shape only. Use the format your provider documents.
USER_TEMPLATE = "USER-session-{sid}"

def sticky_proxy(sid=None):
    sid = sid or secrets.token_hex(4)
    user = USER_TEMPLATE.format(sid=sid)
    url = f"http://{user}:{PASSWORD}@{GATEWAY}"
    return sid, {"http": url, "https": url}</code></pre>
<p>Give each task its own ID and its own cookie jar. Sharing one ID across many threads puts all of them on one IP, which is the fastest way to hit a per-IP rate limit.</p>

<h2>Which tasks need which mode</h2>
<table>
  <thead>
    <tr><th>Task</th><th>Mode</th><th>Why</th></tr>
  </thead>
  <tbody>
    <tr><td>Independent page fetches (product pages, public listings, search results)</td><td>Rotating, one connection per request</td><td>Each request stands alone, and load spreads across many IPs</td></tr>
    <tr><td>Pagination</td><td>Short sticky, or rotating if each page has its own URL</td><td>Some sites tie page cursors or tokens to the session, and an IP change mid-sequence can trigger re-checks</td></tr>
    <tr><td>Logging in to an account you control</td><td>Sticky</td><td>Session cookies are often risk-scored against the IP, and a login followed by requests from several countries looks like a takeover</td></tr>
    <tr><td>Carts and checkouts</td><td>Sticky, long enough to finish</td><td>Cart state lives in the session, and fraud checks compare IPs across steps</td></tr>
    <tr><td>Multi-step forms (bookings, applications)</td><td>Sticky</td><td>Form tokens and step state are tied to the session</td></tr>
    <tr><td>Managing accounts you are authorized to run, within the platform's rules</td><td>Long sticky or a static IP</td><td>A consistent IP per account looks like normal use</td></tr>
    <tr><td>Geo checks and ad verification</td><td>Rotating with country targeting</td><td>You want many vantage points, not continuity</td></tr>
  </tbody>
</table>
<p>Whichever mode you use, pace requests to the site's rate limits and follow its terms. Neither mode makes heavy traffic acceptable.</p>

<h2>How long a sticky session should last</h2>
<p>Session length is a trade-off. Too short, and the IP changes mid-task: you get logged out, the cart empties, or the site asks you to verify again. Too long, and you depend on one exit for longer. Residential and mobile exits are real devices that go offline, and every request in the session lands on one IP, which concentrates your traffic against that site's per-IP limits.</p>
<p>Set the length to your longest task plus a margin. A login followed by 20 pages that takes 3 minutes fits a 5 to 10 minute session. Account work spread across a day needs hours, or a static IP. Change the session ID between tasks, never in the middle of one.</p>

<h2>When a sticky exit disappears mid-task</h2>
<p>Sticky sessions are best effort on residential and mobile pools. A household router reboots, a phone changes networks, an exit goes offline. Depending on the provider, the gateway then returns a connection error or quietly moves your session ID to a new IP. Plan for both:</p>
<ul>
  <li><strong>Record the exit IP</strong> at the start of each task by calling an IP echo such as https://api.ipify.org through the same session ID, and check it again before sensitive steps such as checkout.</li>
  <li><strong>Restart from a safe point</strong> if the IP changes. Don't carry old cookies onto a new IP halfway through a checkout. Start the flow again with a new session ID and an empty cookie jar.</li>
  <li><strong>Don't hammer retries.</strong> A short backoff and a clean restart beat ten instant retries on whatever IP the gateway hands you next.</li>
</ul>

<h2>Checking rotation and stickiness on your own plan</h2>
<p>Don't take a plan's description on faith. These four checks take a few minutes, and the first two need nothing but a terminal.</p>
<h3>1. Repeat requests to an IP echo</h3>
<p>Each curl run opens a new connection, so this shows what the gateway does per connection:</p>
<pre><code>for i in 1 2 3 4 5; do curl -s -x http://USER:PASS@gateway.example.com:PORT https://api.ipify.org; echo; sleep 2; done</code></pre>
<p>On a rotating setup you should see mostly different IPs; rotation doesn't promise uniqueness, so an occasional repeat is normal. Swap in a sticky username and you should see the same IP five times.</p>
<h3>2. Measure how long a session really lasts</h3>
<p>This polls through one session ID every 30 seconds and prints only when the IP changes:</p>
<pre><code>import time, requests

PROXY = "http://STICKY_USERNAME:PASS@gateway.example.com:PORT"
proxies = {"http": PROXY, "https": PROXY}
last, start = None, time.time()

while time.time() - start &lt; 30 * 60:
    try:
        ip = requests.get("https://api.ipify.org", proxies=proxies, timeout=15).text.strip()
    except requests.RequestException as e:
        ip = f"error: {type(e).__name__}"
    if ip != last:
        print(f"{time.time() - start:6.0f}s  {ip}")
        last = ip
    time.sleep(30)</code></pre>
<p>It uses requests.get() rather than a Session on purpose. As the lab showed, every requests.get() call is a new connection, so you are testing the gateway's session mapping, not a kept-alive tunnel. Run it a few times. The first change tells you how long sessions actually last on that pool, which matters more than the advertised length.</p>
<h3>3. Use our Proxy Tester in Bulk mode</h3>
<p>The <a href="/tools/proxy-tester">Proxy Tester</a> tests proxies from our server by fetching http://ip-api.com/json through them, and it accepts HTTP, SOCKS4 and SOCKS5 proxies. To check rotation without writing code, switch to Bulk mode and paste the same proxy line 10 times (Bulk takes up to 100 lines). Set threads to 1 and the delay to 1 or 2 seconds. Every line gets its own fresh connections, so a rotating line should show a mix of addresses in the Exit IP column and a sticky line should show one address on every row. The Location and ISP columns show whether your country targeting is working, and Export CSV saves every tested row. One caveat: the anonymity grade comes from two separate requests to header-echo services, each on its own connection, so on a rotating line they can go out through a different exit from the one shown in the Exit IP column. Location data comes from ip-api.com's database, so read city-level results with the caveats in <a href="/blog/why-does-my-ip-show-the-wrong-location">why an IP can show the wrong location</a>.</p>
<h3>4. Check what a site sees in your browser</h3>
<p>For browser work, route the browser through your sticky session and open <a href="/tools/my-ip">What Is My IP</a>. It shows the IP a site sees, with location, ISP, AS number and Proxy/VPN, Hosting and Mobile flags. Check it at the start and end of a session to confirm the IP held. Don't use page reloads to test rotation: the browser reuses its open connection while it has one, exactly like the Session in the lab, so you can see the same IP on a rotating plan. If you're new to checking proxies, <a href="/blog/how-to-test-if-your-proxy-is-working">how to test if your proxy is working</a> covers the basics.</p>

<h2>Picking a BuyProxy plan by session need</h2>
<p>For independent fetches and short sequences, <a href="${buyproxyUrl('/residential-proxies', 'blog-rotating-vs-sticky-proxy-sessions')}" target="_blank" rel="noopener">BuyProxy Residential</a> (from $0.99/GB) offers rotating home IPs with country targeting in 195+ countries. Sticky mode on this Core Residential plan is an on/off setting that holds one IP for about 10 minutes. When a task needs a longer or predictable window, <a href="${buyproxyUrl('/premium-residential-proxies', 'blog-rotating-vs-sticky-proxy-sessions')}" target="_blank" rel="noopener">Premium Residential</a> (from $2.99/GB) lets you set the sticky length anywhere from 3 minutes to 24 hours and adds state, city and ASN targeting. Both run on real home connections, so a sticky IP can change early if the device behind it goes offline; the restart advice above applies. If you need one address for days, <a href="${buyproxyUrl('/static-isp-proxies', 'blog-rotating-vs-sticky-proxy-sessions')}" target="_blank" rel="noopener">Static ISP proxies</a> start at $4.30 per IP.</p>
<p>The per-GB plans support HTTP, HTTPS and SOCKS5 with username and password authentication, top-ups start at $5 by card or crypto, and credits never expire. Compare plans on the <a href="${buyproxyUrl('/pricing', 'blog-rotating-vs-sticky-proxy-sessions')}" target="_blank" rel="noopener">pricing page</a>, then run the checks above to confirm how sessions behave on yours.</p>
`,
}
