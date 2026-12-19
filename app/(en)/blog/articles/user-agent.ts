import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'what-is-a-user-agent-string',
  title: 'User Agent String: How to Read, Check and Change Yours',
  description: 'A user agent string tells sites your browser and OS. See what Chrome 158, curl and Python really send, how Client Hints changed it, and how to change it.',
  date: '2026-12-02',
  readTime: '11 min read',
  tags: ['user agent', 'client hints', 'browser fingerprint'],
  content: `
<p>A user agent string is the value of the <code>User-Agent</code> request header: one line of text that your browser, app or script sends with every HTTP request to say what software it is. Servers use it to choose a layout, count browsers and filter bots. In current Chrome the string is also deliberately vague, because the precise details (exact OS version, CPU type, full build number) moved into separate headers called User-Agent Client Hints.</p>
<p>Everything below was captured on one Mac in December 2026: an Apple M1 Pro running macOS 27.0.1, with Chrome 158, curl 8.7.1 and Python's requests 2.32.5. Outputs are trimmed, and nothing in them identifies the machine's network.</p>

<h2>What curl, Python and Chrome sent from the same Mac</h2>
<p>curl prints every request header it sends when you add <code>-v</code>. Lines starting with <code>&gt;</code> are outgoing:</p>
<pre><code>$ curl -v https://httpbin.org/headers
&gt; GET /headers HTTP/2
&gt; Host: httpbin.org
&gt; User-Agent: curl/8.7.1
&gt; Accept: */*</code></pre>
<p>Python's requests library keeps the headers it sent on the response object:</p>
<pre><code>import requests
r = requests.get("https://httpbin.org/headers", timeout=10)
print(r.request.headers)

{'User-Agent': 'python-requests/2.32.5', 'Accept-Encoding': 'gzip, deflate', 'Accept': '*/*', 'Connection': 'keep-alive'}</code></pre>
<p>For Chrome I ran the installed Chrome 158 in headless mode against a small local Python server that prints every header it receives. This is the complete page request, minus <code>Accept-Language</code>:</p>
<pre><code>GET / HTTP/1.1
Host: 127.0.0.1:18766
Connection: keep-alive
sec-ch-ua: "Chromium";v="158", "Not.A/Brand";v="24", "Google Chrome";v="158"
sec-ch-ua-mobile: ?0
sec-ch-ua-platform: "macOS"
Upgrade-Insecure-Requests: 1
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36
Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/jxl,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7
Sec-Fetch-Site: none
Sec-Fetch-Mode: navigate
Sec-Fetch-User: ?1
Sec-Fetch-Dest: document
Accept-Encoding: gzip, deflate, br, zstd</code></pre>
<p>Three things stand out. The scripts name themselves plainly, which is why <code>curl/</code> and <code>python-requests/</code> are the first strings bot filters look for. Chrome describes an Intel Mac on macOS 10.15.7 while running on Apple Silicon with macOS 27. And headless Chrome writes <code>HeadlessChrome</code> into its user agent while its <code>sec-ch-ua</code> header still says "Google Chrome", a contradiction it ships with by default. A normal windowed Chrome sends the same line with <code>Chrome/158.0.0.0</code> in that slot.</p>

<h2>Reading the string token by token</h2>
<p>The grammar comes from the HTTP spec, RFC 9110: product tokens like <code>name/version</code>, each optionally followed by a comment in parentheses, most significant first. The same RFC asks implementations not to borrow other products' tokens to claim compatibility. Browsers did exactly that for twenty years, and a Chrome string is mostly borrowed tokens:</p>
<table>
  <thead>
    <tr><th>Token</th><th>What it really means</th></tr>
  </thead>
  <tbody>
    <tr><td><code>Mozilla/5.0</code></td><td>Legacy. In the 1990s, servers sent frames and other rich features only to browsers that identified as Mozilla (Netscape), so every other browser started claiming to be Mozilla and never stopped.</td></tr>
    <tr><td><code>(Macintosh; Intel Mac OS X 10_15_7)</code></td><td>Platform comment. Frozen by UA reduction, explained below.</td></tr>
    <tr><td><code>AppleWebKit/537.36</code></td><td>Engine token, frozen at this value since Chrome's Blink engine forked from WebKit in 2013.</td></tr>
    <tr><td><code>(KHTML, like Gecko)</code></td><td>WebKit grew out of KDE's KHTML engine, and "like Gecko" got it the pages written for Firefox.</td></tr>
    <tr><td><code>Chrome/158.0.0.0</code></td><td>The actual browser and major version. Minor, build and patch numbers are always zero now.</td></tr>
    <tr><td><code>Safari/537.36</code></td><td>Lets sites that look for "Safari" treat Chrome as a WebKit browser.</td></tr>
  </tbody>
</table>
<p>Other Chromium browsers keep that base and append their own token: <code>Edg/</code> for Edge, <code>OPR/</code> for Opera, and Chrome on iPhone uses <code>CriOS/</code>. Firefox has its own layout. On Windows, the current release (Firefox 161) sends:</p>
<pre><code>Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:161.0) Gecko/20100101 Firefox/161.0</code></pre>
<p>Crawlers that want to be recognized put a name and a contact URL in the comment, as Googlebot does with <code>Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)</code>. Sites that care verify such claims by reverse DNS, not by trusting the string.</p>
<p>Because every Chromium browser contains <code>Chrome/</code> and every WebKit browser contains <code>Safari/</code>, a parser has to test the most specific token first. Our <a href="/tools/user-agent">User Agent Checker</a> checks bot and script names first (curl, python-requests, wget, Scrapy, anything containing "bot", "crawl" or "spider"), then <code>Edg/</code>, <code>OPR/</code>, <code>Chrome/</code>, <code>Chromium/</code> and <code>Firefox/</code>, and calls a string Safari only when it also carries a <code>Version/</code> token. MDN's <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/User-Agent" target="_blank" rel="noopener noreferrer">User-Agent reference</a> keeps current example strings for each browser if you need more.</p>

<h2>Why Chrome reports Intel Mac OS X 10_15_7 on an Apple Silicon Mac</h2>
<p>That is User-Agent reduction, which Chromium rolled out in phases between Chrome 101 and Chrome 113, in 2022 and 2023. The <a href="https://www.chromium.org/updates/ua-reduction/" target="_blank" rel="noopener noreferrer">Chromium UA reduction page</a> lists what got frozen:</p>
<ul>
  <li>Minor, build and patch versions are always <code>0.0.0</code> (from Chrome 101).</li>
  <li>Each desktop OS reports one fixed platform (from Chrome 107): <code>Windows NT 10.0; Win64; x64</code>, <code>Macintosh; Intel Mac OS X 10_15_7</code>, <code>X11; Linux x86_64</code> or <code>X11; CrOS x86_64 14541.0.0</code>.</li>
  <li>Android reports <code>Linux; Android 10; K</code> whatever the real version and phone model (from Chrome 110).</li>
  <li>From Chrome 113, every page load gets the reduced string. The opt-out trial for sites is over.</li>
</ul>
<p>Two practical consequences. You cannot tell Windows 11 from Windows 10 with the string; Microsoft says outright that it will not be updated to distinguish them. And any parser that reads the platform token reports the frozen value. Ours shows every current Mac as macOS 10.15.7 and every Chromium-on-Windows machine as "Windows 10 / 11". The parser is reading correctly; the browser is the one being vague.</p>

<h2>Where the detail went: User-Agent Client Hints</h2>
<p>The information removed from the string now travels in <code>Sec-CH-UA-*</code> request headers. Chromium browsers send three of them by default on secure connections: <code>Sec-CH-UA</code> (brands and major versions), <code>Sec-CH-UA-Mobile</code> and <code>Sec-CH-UA-Platform</code>, the three you can see in the capture above. Anything more precise has to be requested by the server with an <code>Accept-CH</code> response header, as <a href="https://developer.chrome.com/docs/privacy-security/user-agent-client-hints" target="_blank" rel="noopener noreferrer">Chrome's Client Hints documentation</a> describes.</p>
<p>To watch that round trip, I changed the local server to answer with:</p>
<pre><code>Accept-CH: Sec-CH-UA-Platform-Version, Sec-CH-UA-Full-Version-List, Sec-CH-UA-Arch, Sec-CH-UA-Bitness, Sec-CH-UA-Model
Critical-CH: Sec-CH-UA-Platform-Version</code></pre>
<p><code>Critical-CH</code> tells Chrome the page depends on that hint, so instead of waiting for the next page load it retried immediately. The server logged two requests back to back (trimmed to the user agent and hint lines):</p>
<pre><code>---- GET / HTTP/1.1
sec-ch-ua: "Chromium";v="158", "Not.A/Brand";v="24", "Google Chrome";v="158"
sec-ch-ua-mobile: ?0
sec-ch-ua-platform: "macOS"
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36
---- GET / HTTP/1.1
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36
sec-ch-ua: "Chromium";v="158", "Not.A/Brand";v="24", "Google Chrome";v="158"
sec-ch-ua-mobile: ?0
sec-ch-ua-arch: "arm"
sec-ch-ua-platform: "macOS"
sec-ch-ua-platform-version: "27.0.1"
sec-ch-ua-model: ""
sec-ch-ua-bitness: "64"
sec-ch-ua-full-version-list: "Chromium";v="158.0.8127.91", "Not.A/Brand";v="24.0.0.0", "Google Chrome";v="158.0.8127.91"</code></pre>
<p>The same browser that calls itself an Intel Mac on 10.15.7 reports, when asked, a 64-bit ARM CPU, macOS 27.0.1 and the full build number. JavaScript on that page got the same answer from <code>navigator.userAgentData.getHighEntropyValues()</code>:</p>
<pre><code>{"architecture":"arm","bitness":"64","mobile":false,"model":"","platform":"macOS","platformVersion":"27.0.1", ...}</code></pre>
<p>The server was plain <code>http://127.0.0.1</code>; Chrome sent the hints because it treats localhost as a secure context. A public site has to be on HTTPS to receive them.</p>
<p>Three details help when you read these headers:</p>
<ul>
  <li><strong>The fake brand is on purpose.</strong> "Not.A/Brand" is GREASE: Chrome mixes in a made-up brand whose name and version vary, so servers cannot hard-code an exact brand list and break when it changes.</li>
  <li><strong>Windows 11 lives in a hint.</strong> According to <a href="https://learn.microsoft.com/en-us/microsoft-edge/web-platform/how-to-detect-win11" target="_blank" rel="noopener noreferrer">Microsoft's Edge documentation</a>, <code>Sec-CH-UA-Platform-Version</code> of 13.0.0 or higher means Windows 11, and 1.0.0 to 10.0.0 means Windows 10.</li>
  <li><strong>Only Chromium sends them.</strong> Firefox and Safari have not implemented User-Agent Client Hints; <a href="https://caniuse.com/wf-ua-client-hints" target="_blank" rel="noopener noreferrer">caniuse</a> shows no support through Firefox 164 and Safari 27.3 as of December 2026. No <code>Sec-CH-UA</code> from Firefox or Safari is normal. No <code>Sec-CH-UA</code> from something claiming to be Chrome over HTTPS is a signal in itself.</li>
</ul>

<h2>Changing the string leaves the hints behind</h2>
<p>This is where most user agent spoofing falls apart. I launched the same Chrome with the <code>--user-agent</code> flag set to a Windows Chrome string and captured the request again:</p>
<pre><code>sec-ch-ua: "Chromium";v="158", "Not.A/Brand";v="24", "Google Chrome";v="158"
sec-ch-ua-mobile: ?0
sec-ch-ua-platform: "macOS"
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36</code></pre>
<p>The string says Windows; the hint two lines up says macOS. Real Chrome never sends that pair, so it is one of the cheapest checks a bot filter can run. It is far from the only one:</p>
<ul>
  <li><strong>The rest of the header set.</strong> Compare Chrome's request with curl's: no <code>Sec-Fetch-*</code>, no <code>Upgrade-Insecure-Requests</code>, and <code>Accept: */*</code> instead of Chrome's long list. Copying Chrome's user agent into a script changes one line out of a dozen.</li>
  <li><strong>The protocol.</strong> requests speaks HTTP/1.1 (<code>r.raw.version</code> returned 11 in my run), while curl negotiated HTTP/2 with the same server, as browsers normally do.</li>
  <li><strong>The TLS handshake.</strong> The ClientHello is sent before any header and identifies the TLS library behind the client. Bot-management products summarize it as JA3 or JA4 fingerprints. A Chrome user agent arriving on a Python or curl handshake contradicts itself before the server reads a single header.</li>
  <li><strong>Location and language.</strong> JavaScript can read the browser's timezone and languages and compare them with where the IP geolocates; see <a href="/blog/why-does-my-ip-show-the-wrong-location">why an IP can show the wrong location</a> before blaming the proxy for a mismatch.</li>
  <li><strong>The type of IP.</strong> An iPhone user agent from a datacenter range is an odd pairing. Mobile and residential addresses fit consumer browser profiles; <a href="/blog/residential-vs-datacenter-proxies">residential vs datacenter proxies</a> covers the difference.</li>
</ul>
<p>The rule I work by: run a real browser, keep its own user agent, and change what sits around it (IP, timezone, locale). If you need to present a different browser, for example to test how your own site serves Android users, change the hints together with the string. Both DevTools and Puppeteer can do that, as shown below.</p>

<h2>How to check your user agent</h2>
<ul>
  <li><strong>In the browser:</strong> open the User Agent Checker. It shows your raw string with a copy button, a Parsed Info tab (browser, version, engine, OS, device type and a Bot / Crawler flag) and a Raw Headers tab. That tab lists eleven headers from the page's own background request to our server: <code>user-agent</code>, <code>accept</code>, <code>accept-language</code>, <code>accept-encoding</code>, the three default <code>sec-ch-ua</code> hints, <code>dnt</code>, <code>upgrade-insecure-requests</code>, <code>sec-fetch-site</code> and <code>sec-fetch-mode</code>. Because that request is a script fetch rather than a page load, expect <code>accept: */*</code> and <code>sec-fetch-mode: cors</code> there, not the page-load values shown earlier. The checker does not request high-entropy hints.</li>
  <li><strong>In the DevTools console:</strong> <code>navigator.userAgent</code> returns the string. In Chromium browsers, <code>await navigator.userAgentData.getHighEntropyValues(['platformVersion', 'architecture'])</code> returns the detailed hints. Firefox and Safari have no <code>navigator.userAgentData</code>.</li>
  <li><strong>From a script:</strong> <code>curl -v</code> or <code>r.request.headers</code> in Python, as in the first section, show exactly what your code sends. Point them at a neutral echo such as httpbin.org/headers to see what arrived.</li>
</ul>

<h2>How to change it, client by client</h2>
<h3>Chrome</h3>
<p>Open DevTools, press <code>Cmd+Shift+P</code> on a Mac or <code>Ctrl+Shift+P</code> elsewhere, run "Show Network conditions", untick "Use browser default" under User agent, then pick or type a string and reload. The "User agent client hints" section underneath sets matching brands and platform, so fill it in. Google's guide to <a href="https://developer.chrome.com/docs/devtools/device-mode/override-user-agent" target="_blank" rel="noopener noreferrer">overriding the user agent in DevTools</a> walks through it. Treat it as a testing tool, not a browser setting.</p>
<h3>Safari</h3>
<p>Turn on Safari &gt; Settings &gt; Advanced &gt; "Show features for web developers". The Develop menu then appears in the menu bar, and Develop &gt; User Agent switches the string. Safari sends no Client Hints, so there is nothing to keep in sync.</p>
<h3>Firefox</h3>
<p>In Responsive Design Mode, picking a device sets that device's user agent, and Add Custom Device lets you enter your own. For a global override, create a string preference named <code>general.useragent.override</code> in <code>about:config</code>; delete it to return to the default.</p>
<h3>curl</h3>
<pre><code>curl -v -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36" https://httpbin.org/headers</code></pre>
<p><code>-A ""</code> removes the header entirely (I checked: httpbin then received only Host and Accept), and <code>-A " "</code> sends it blank. The handshake still belongs to curl.</p>
<h3>Python requests</h3>
<pre><code>import requests

s = requests.Session()
s.headers.update({
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
})
r = s.get("https://httpbin.org/headers", timeout=10)
print(r.request.headers["User-Agent"])</code></pre>
<p>That fixes the header, not the HTTP version or the TLS fingerprint. For targets that check those, drive a real browser.</p>
<h3>Puppeteer and Chrome flags</h3>
<p>Puppeteer's current <code>page.setUserAgent()</code> takes an options object, and its <code>userAgentMetadata</code> field sets the Client Hints along with the string:</p>
<pre><code>await page.setUserAgent({
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
  userAgentMetadata: {
    brands: [
      { brand: 'Chromium', version: '158' },
      { brand: 'Google Chrome', version: '158' },
    ],
    platform: 'Windows',
    platformVersion: '13.0.0',
    architecture: 'x86',
    model: '',
    mobile: false,
  },
});</code></pre>
<p>Chrome's own <code>--user-agent</code> launch flag only replaces the string, as the capture above shows. Playwright's <code>userAgent</code> context option is documented as a string override with nothing said about hints, so whatever you use, load a header echo in that browser and read what actually goes out.</p>

<h2>A proxy changes your IP, not your user agent</h2>
<p>For <code>http://</code> URLs, an HTTP proxy forwards your User-Agent as it is, unless it has been configured to rewrite it. For <code>https://</code> URLs it relays an encrypted tunnel and never sees the inner headers. One quirk: curl also puts its User-Agent on the <code>CONNECT</code> request it sends to the proxy, so the proxy operator sees <code>curl/8.7.1</code> even when the site's headers are encrypted. What proxies can and cannot add to your requests is covered in <a href="/blog/proxy-headers-x-forwarded-for-via-forwarded">proxy headers: X-Forwarded-For, Via and Forwarded</a>.</p>

<h2>Matching the IP to the browser profile</h2>
<p>Once the browser side is consistent, the IP has to fit it: a residential or mobile address for a consumer browser profile, in a country that matches the timezone and language, held for the whole session. BuyProxy (buyproxy.org) sells <a href="${buyproxyUrl('/residential-proxies', 'blog-what-is-a-user-agent-string')}" target="_blank" rel="noopener">residential proxies</a> from $0.99/GB with country targeting in 195+ countries, either rotating or with sticky sessions that hold one IP for about 10 minutes. <a href="${buyproxyUrl('/premium-residential-proxies', 'blog-what-is-a-user-agent-string')}" target="_blank" rel="noopener">Premium Residential</a> ($2.99/GB) adds state, city and ASN targeting, with a sticky session length you set from 3 minutes to 24 hours; these are real home connections, so an IP can change early if the device goes offline. For mobile user agents there are <a href="${buyproxyUrl('/mobile-proxies', 'blog-what-is-a-user-agent-string')}" target="_blank" rel="noopener">mobile proxies</a> from $3.99/GB. All of them work over HTTP, HTTPS and SOCKS5 with username and password authentication, top-ups start at $5 by card or crypto, and credits never expire. With any provider, confirm the exit IP in <a href="/tools/my-ip">What Is My IP</a> and the outgoing headers in a header echo before you scale up.</p>
`,
}
