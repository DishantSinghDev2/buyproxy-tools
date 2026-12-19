import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'webrtc-leak-real-ip-behind-proxy',
  title: 'WebRTC Leak: Why Your Real IP Shows Up Behind a Proxy',
  description: 'A WebRTC leak reveals your real IP through STUN even behind a proxy. Chrome 158 tests show which policy stops it, which launch flag works and how to check.',
  date: '2026-12-02',
  readTime: '12 min read',
  tags: ['webrtc leak', 'browser privacy', 'proxy setup'],
  content: `
<p>A WebRTC leak happens when a web page asks your browser to prepare a peer-to-peer connection and the browser sends a STUN request over UDP straight out of your normal connection, around the proxy. The STUN server replies with the public IP it saw, the browser lists that address as a "server reflexive" (srflx) candidate, and the page's JavaScript reads it. No permission prompt is involved. Browser proxy settings cover HTTP and HTTPS, so a proxy that is spotless at the header level can still hand a site your home IP this way.</p>
<p>The fix is to make the browser refuse UDP that doesn't go through the proxy: the <code>disable_non_proxied_udp</code> policy in Chrome and Brave, or <code>media.peerconnection.ice.proxy_only_if_behind_proxy</code> in Firefox. The milder settings many guides suggest, including the mDNS protection browsers now switch on by default, hide your LAN address and leave the public one exposed. I tested each of these on 2 December 2026, and the results are below.</p>

<h2>Chrome 158 behind a proxy: the same candidates as without one</h2>
<p>The setup: macOS 27.0.1, Google Chrome 158.0.8127.91 running headless with a fresh profile, and a page on localhost that creates an RTCPeerConnection with Google's public STUN server (stun.l.google.com:19302), opens a data channel and records every candidate for six seconds. Chrome's proxy pointed at a logging proxy on 127.0.0.1 that speaks SOCKS5 and HTTP. My real public address is replaced with 203.0.113.45, and the trailing generation and network fields are cut from each line:</p>
<pre><code># no proxy
candidate:1211038799 1 udp 2113937151 d2a9cdd8-beaf-45c3-acb0-7a59aacd04c2.local 49388 typ host
candidate:2373996918 1 udp 1677729535 203.0.113.45 18156 typ srflx raddr 0.0.0.0 rport 0

# --proxy-server=socks5://127.0.0.1:1080
candidate:2235577810 1 udp 2113937151 520dc979-4746-4408-836d-52a226963eae.local 57885 typ host
candidate:2936849866 1 udp 1677729535 203.0.113.45 18589 typ srflx raddr 0.0.0.0 rport 0

# --proxy-server=http://127.0.0.1:1080
candidate:1227959509 1 udp 2113937151 847df70d-9f0b-4cb6-a7cd-e795b974779b.local 49336 typ host
candidate:4233478700 1 udp 1677729535 203.0.113.45 18104 typ srflx raddr 0.0.0.0 rport 0</code></pre>
<p>The home IP is in all three runs. The proxy's log for those runs contained nothing from WebRTC, only Chrome's own component-update downloads. That matches Chromium's proxy documentation, which says Chrome uses SOCKS5 only for TCP-based URL requests and can't relay UDP over it. A site that compares this candidate with the IP your HTTP request came from sees two different addresses, and the second one is yours. That mismatch is a standard proxy-detection signal, and it fires even for an elite proxy that adds no revealing headers (the header side is covered in <a href="/blog/proxy-anonymity-levels-explained">proxy anonymity levels explained</a>).</p>

<h2>Reading a candidate line</h2>
<p>Each line is an ICE candidate: an address and port where the browser could be reached. The word after <code>typ</code> is what matters.</p>
<table>
  <thead>
    <tr><th>Type</th><th>What the address is</th><th>Behind a browser proxy</th></tr>
  </thead>
  <tbody>
    <tr><td><code>host</code></td><td>An address on one of your own network interfaces</td><td>Replaced by a random .local name by default in Chrome and Firefox</td></tr>
    <tr><td><code>srflx</code> (server reflexive)</td><td>Your public IP and port, as the STUN server saw them</td><td>Your real IP. This is the leak.</td></tr>
    <tr><td><code>prflx</code> (peer reflexive)</td><td>An address learned from the other peer during connectivity checks</td><td>Only appears once a real call is being set up</td></tr>
    <tr><td><code>relay</code></td><td>An address on a TURN relay server</td><td>Only if the page configures TURN, and it's the relay's IP, not yours</td></tr>
  </tbody>
</table>
<p>The .local names come from a scheme in which the browser swaps the host IP for a random version-4 UUID ending in .local and answers for that name only over multicast DNS on your LAN. The <a href="https://datatracker.ietf.org/doc/html/draft-ietf-mmusic-mdns-ice-candidates-03" target="_blank" rel="noopener noreferrer">IETF draft on mDNS ICE candidates</a> also has the browser set the related address (raddr) of the srflx candidate to 0.0.0.0, which is why that field above carries no information. Firefox has the same protection as <code>media.peerconnection.ice.obfuscate_host_addresses</code>, on by default. It exists to stop sites fingerprinting your LAN address. It was never meant to hide the public one: the draft treats an address that is already exposed to the internet as needing no protection.</p>
<p>The protection also switches off once a site has camera or microphone access. Same Chrome, same SOCKS5 proxy, with the page granted the microphone before gathering:</p>
<pre><code>candidate:2029392119 1 udp 2122260223 192.168.1.23 50964 typ host
candidate:3066039664 1 udp 1686052607 203.0.113.45 17716 typ srflx raddr 192.168.1.23 rport 50964
candidate:225793953 1 tcp 1518280447 192.168.1.23 9 typ host tcptype active</code></pre>
<p>Now the page gets the LAN address (192.168.1.23 stands in for mine) as well as the public one. Any site you've allowed to use your camera or microphone gets both.</p>
<p>One thing I couldn't test: this connection has no IPv6. On a dual-stack network the browser gathers IPv6 candidates too, and IPv6 addresses are normally globally routable, so an IPv6 srflx candidate, or an IPv6 host candidate the browser doesn't conceal, can be your real address while IPv4 looks clean. If your proxy only carries IPv4, read the IPv6 lines separately.</p>

<h2>Checking your own browser in two minutes</h2>
<h3>With our leak test</h3>
<p>Open the <a href="/tools/dns-leak">DNS Leak Test</a> with the proxy on. Despite the name, the check it runs is a WebRTC one. It does what my test page did, against stun.l.google.com:19302, for up to four seconds, and lists the IPv4 addresses it finds in the candidates. Addresses in 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8 and 169.254.0.0/16 are labelled local. Every other address is compared with the IP our server saw on your HTTP request and marked Matches or Different IP!.</p>
<ul>
  <li><strong>Different IP! next to a public address:</strong> WebRTC is reaching the internet outside your proxy. Turn the proxy off and compare it with <a href="/tools/my-ip">My IP</a>; it will usually be your home address.</li>
  <li><strong>Matches:</strong> the STUN request left from the same IP as your HTTP traffic, which is what a full-tunnel VPN should produce.</li>
  <li><strong>None detected:</strong> no candidate carried an IPv4 address. Either WebRTC is restricted, which is what you want behind a proxy, or your network blocks UDP to Google's STUN server.</li>
  <li><strong>A local address listed:</strong> your browser isn't hiding LAN addresses on this page, usually because of a non-default policy (see the table further down).</li>
</ul>
<p>Know its limits before you trust a clean result. It reads IPv4 only, so IPv6 candidates are ignored, and it skips .local names because they aren't addresses. If your browser reaches our server over IPv6, the HTTP side is an IPv6 address that no IPv4 candidate can match, so you can see Different IP! with no proxy involved. Addresses in 100.64.0.0/10 (carrier-grade NAT, and some overlay VPNs) aren't on the local list, so they would also show as Different IP!. It uses one STUN server on one port, so a site running its own STUN or TURN server on port 443 might get through where ours didn't. Finally, the amber "VPN/Proxy Detected" banner is a separate signal: IP data flags the address your HTTP request came from as a proxy or hosting address. It doesn't mean anything leaked.</p>

<h3>In the browser console</h3>
<pre><code>const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
pc.createDataChannel('');
pc.onicecandidate = (e) =&gt; { if (e.candidate) console.log(e.candidate.candidate); };
pc.createOffer().then((o) =&gt; pc.setLocalDescription(o));</code></pre>
<p>Look for <code>typ srflx</code>; this shows IPv6 lines too. For every candidate of every connection while a page runs, open <code>chrome://webrtc-internals</code> (<code>edge://webrtc-internals</code> in Edge) or <code>about:webrtc</code> in Firefox.</p>

<h2>Chrome's four IP handling policies, tested</h2>
<p>Chromium-based browsers control this with one setting, the WebRTC IP handling policy. Its four values correspond to the four modes in <a href="https://www.rfc-editor.org/rfc/rfc8828" target="_blank" rel="noopener noreferrer">RFC 8828, WebRTC IP Address Handling Requirements</a>. I set each value in a fresh profile and ran the same page through the SOCKS5 proxy:</p>
<table>
  <thead>
    <tr><th>Policy</th><th>RFC 8828 mode</th><th>Host candidate</th><th>srflx candidate</th><th>Stops the leak behind a proxy?</th></tr>
  </thead>
  <tbody>
    <tr><td><code>default</code></td><td>1: all interfaces</td><td>.local name</td><td>Real public IP</td><td>No</td></tr>
    <tr><td><code>default_public_and_private_interfaces</code></td><td>2: default route plus its private address</td><td>Raw LAN IP</td><td>Real public IP, LAN IP as raddr</td><td>No, and it reveals more</td></tr>
    <tr><td><code>default_public_interface_only</code></td><td>3: default route only</td><td>None</td><td>Real public IP</td><td>No</td></tr>
    <tr><td><code>disable_non_proxied_udp</code></td><td>4: force proxy</td><td>None</td><td>None</td><td>Yes</td></tr>
  </tbody>
</table>
<p>Two rows deserve a second look. The second one put my LAN address in plain text, both as the host candidate and in the srflx related-address field, because in this test Chrome applied its .local substitution only under the default policy. An extension or guide that picks "public and private interfaces" for privacy therefore shows pages more than the default does. The third row hides interfaces but still reports the public address, because behind a browser-level proxy your default route is your real connection. Modes 2 and 3 help behind a full-tunnel VPN, where the default route is the tunnel. Behind a proxy, only Mode 4 works.</p>
<p>With <code>disable_non_proxied_udp</code> Chrome produced no candidates at all. RFC 8828 says Mode 4 falls back to TCP through the proxy when the proxy can't carry UDP. In practice a page then needs a TURN server reachable over TCP or TLS, and calls over that path lose some quality. For proxied browsing that's the right trade.</p>

<h2>Setting the policy in each browser</h2>
<h3>Chrome</h3>
<p>Chrome's settings page has no switch for this. There are three ways to set it, from most to least durable:</p>
<ul>
  <li><strong>Enterprise policy.</strong> <a href="https://chromeenterprise.google/policies/#WebRtcIPHandling" target="_blank" rel="noopener noreferrer">WebRtcIPHandling</a> takes the same four values and has been supported on desktop Chrome since version 91. WebRtcIPHandlingUrl, from Chrome 133, sets the policy per site, so you can leave your video-call domain on default and force the proxy everywhere else. Set them like any Chrome policy: the registry on Windows, a configuration profile on macOS, a JSON file in /etc/opt/chrome/policies/managed on Linux.</li>
  <li><strong>An extension</strong> built on Chrome's chrome.privacy API, which exposes the same setting as <code>network.webRTCIPHandlingPolicy</code>. Pick one that names "Disable non-proxied UDP" explicitly and is still maintained.</li>
  <li><strong>A launch flag</strong>, for testing and automation. The flag's name depends on which Chrome build you run, as the next section shows.</li>
</ul>
<p>Edge and other Chromium browsers share the engine. Check their own policy lists for the names they use, and verify with the leak test.</p>

<h3>Brave</h3>
<p>Brave puts the four values in its settings under "WebRTC IP handling policy" (search settings for WebRTC). Choose "Disable non-proxied UDP".</p>

<h3>Firefox</h3>
<p>Firefox exposes the controls in <code>about:config</code>:</p>
<ul>
  <li><code>media.peerconnection.ice.proxy_only_if_behind_proxy</code> set to true: when a proxy is configured, WebRTC has to use it. This is the one to set for proxied browsing, and calls keep working normally whenever no proxy is configured.</li>
  <li><code>media.peerconnection.ice.proxy_only</code> set to true: proxy-only all the time. <code>media.peerconnection.ice.proxy_only_if_pbmode</code> does the same for private windows only.</li>
  <li><code>media.peerconnection.ice.default_address_only</code> and <code>media.peerconnection.ice.no_host</code>: limit candidates to the default route and drop host candidates, Firefox's take on Modes 2 and 3. They have the same weakness behind a proxy as Chrome's middle rows.</li>
  <li><code>media.peerconnection.enabled</code> set to false: WebRTC off. It works, but every in-browser call breaks, and a browser with no RTCPeerConnection at all stands out.</li>
</ul>
<p>Mozilla ran into this exact leak in its own product this year. <a href="https://bugzilla.mozilla.org/show_bug.cgi?id=2026571" target="_blank" rel="noopener noreferrer">Mozilla bug 2026571</a> (CVE-2026-6782) reported that with Firefox's built-in VPN, IP Protection, switched on in Firefox 149, a page could still learn the real public IP through STUN. The fix, which landed in Firefox 151 and was uplifted to 150, turns on the proxy-only WebRTC preference while a VPN session is active. If the browser maker's own proxy needed that setting, yours does too.</p>

<h3>Safari</h3>
<p>Safari has no user setting that forces WebRTC through a proxy. WebKit's <a href="https://webkit.org/blog/7763/a-closer-look-into-webrtc/" target="_blank" rel="noopener noreferrer">description of its ICE candidate filtering</a> says that pages without camera or microphone access get only server-reflexive and relay candidates. That hides your LAN address and leaves exactly the candidate that leaks. If Safari's WebRTC address has to match your proxy exit, route the whole machine instead (a full-tunnel VPN, or one on your router) so the STUN request leaves from the same IP. Otherwise, use a browser you can lock down for proxied work.</p>

<h3>Content blockers</h3>
<p>uBlock Origin's old option to stop WebRTC leaking local IP addresses no longer exists in desktop browsers. It was removed in version 1.38 because browsers now hide LAN addresses themselves, and <a href="https://github.com/gorhill/uBlock/wiki/Prevent-WebRTC-from-leaking-local-IP-address" target="_blank" rel="noopener noreferrer">the uBlock Origin wiki</a> says it was never meant to hide your internet-facing IP. Don't count a content blocker as WebRTC protection behind a proxy.</p>

<h2>The automation flag that silently does nothing</h2>
<p>Most guides give <code>--force-webrtc-ip-handling-policy=disable_non_proxied_udp</code> as the launch flag for headless browsers. In my tests, whether it worked depended on the build:</p>
<table>
  <thead>
    <tr><th>Build</th><th><code>--webrtc-ip-handling-policy</code></th><th><code>--force-webrtc-ip-handling-policy</code></th></tr>
  </thead>
  <tbody>
    <tr><td>Google Chrome 158.0.8127.91</td><td>Applied: no candidates</td><td>Ignored: real IP in srflx</td></tr>
    <tr><td>Chrome for Testing 159.0.8154.6</td><td>Applied</td><td>Ignored</td></tr>
    <tr><td>chrome-headless-shell 159.0.8154.6</td><td>Ignored</td><td>Applied</td></tr>
  </tbody>
</table>
<p>The Chromium source explains it. Full Chrome keeps the policy as a profile preference, and its command-line switch for that preference is <code>--webrtc-ip-handling-policy</code>. The force- variant is a lower-level switch that chrome-headless-shell, a separate stripped-down build, reads instead. Which build you're running depends on the tool. Puppeteer's default headless mode runs full Chrome for Testing, as does Playwright when headed or launched with <code>channel: 'chromium'</code>. Playwright's default headless Chromium, and Puppeteer with <code>headless: 'shell'</code>, run chrome-headless-shell. Neither build complains about a switch it doesn't use, so pass both:</p>
<pre><code>const browser = await chromium.launch({
  proxy: { server: 'http://proxy.example.com:8080', username: 'USER', password: 'PASS' },
  args: [
    '--webrtc-ip-handling-policy=disable_non_proxied_udp',
    '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
  ],
});</code></pre>
<p>With both flags, Chrome 158 and chrome-headless-shell each returned zero candidates. Re-run a leak check inside the automated browser after every browser upgrade, because a flag that stops applying fails without an error. For Firefox under Playwright, set the preference through <code>firefoxUserPrefs: { 'media.peerconnection.ice.proxy_only_if_behind_proxy': true }</code>.</p>

<h2>Blocking DNS won't stop it</h2>
<p>A tempting shortcut is to stop the browser resolving anything locally with Chromium's <code>--host-resolver-rules</code> flag, the fix our <a href="/blog/dns-leak-test-what-it-is-and-how-to-fix-it">DNS leak test guide</a> uses for stray lookups. That does break the STUN step, but only when the STUN server is given as a hostname:</p>
<pre><code># --host-resolver-rules="MAP * ~NOTFOUND , EXCLUDE localhost"
# STUN given as stun:stun.l.google.com:19302
candidate:1968809625 1 udp 2113937151 7cf9eeb5-4e16-46c1-961a-05ae3ff23031.local 57392 typ host

# same flags, STUN given as stun:74.125.250.129:19302
candidate:3558043903 1 udp 2113937151 25c2bf56-9acf-4fd4-ad6e-69a5ae6d8ddc.local 52136 typ host
candidate:1357309069 1 udp 1677729535 203.0.113.45 18888 typ srflx raddr 0.0.0.0 rport 0</code></pre>
<p>A detection script only has to use an IP address for its STUN server. Fix the WebRTC policy itself.</p>

<h2>Replacing the address instead of hiding it</h2>
<p>Some browser profiles used for QA and ad verification don't block WebRTC. They report the proxy's exit IP as the public candidate, since a browser that returns no candidates at all is itself unusual. That only holds while the exit stays the same. If the profile looks up the exit once at launch and the proxy rotates afterwards, the WebRTC address and the HTTP address drift apart, and you've built the very mismatch you were trying to avoid. Use a sticky session that lasts longer than the browsing session (the trade-offs are in <a href="/blog/rotating-vs-sticky-proxy-sessions">rotating vs sticky proxy sessions</a>), and run the leak test inside the profile before real work.</p>

<h2>What BuyProxy can and can't do here</h2>
<p>No proxy, ours included, can fix a WebRTC leak; the browser policy does that. What the proxy controls is how long an exit IP holds, which matters when a profile reports the exit as its WebRTC address. <a href="${buyproxyUrl('/premium-residential-proxies', 'blog-webrtc-leak-real-ip-behind-proxy')}" target="_blank" rel="noopener">Premium Residential</a> proxies, from $2.99/GB, let you set the sticky length anywhere from 3 minutes to 24 hours, with state, city and ASN targeting. They are real home connections, so an IP can change before the session ends if the device goes offline; re-run the leak test after long idle periods. Core <a href="${buyproxyUrl('/residential-proxies', 'blog-webrtc-leak-real-ip-behind-proxy')}" target="_blank" rel="noopener">Residential Proxies</a>, from $0.99/GB in 195+ countries, either rotate or hold one IP for about 10 minutes. BuyProxy supports HTTP, HTTPS and SOCKS5 with username and password authentication. The minimum top-up is $5, credits never expire, and you can pay by card or crypto. Every rate is on the <a href="${buyproxyUrl('/pricing', 'blog-webrtc-leak-real-ip-behind-proxy')}" target="_blank" rel="noopener">pricing page</a>.</p>
`,
}
