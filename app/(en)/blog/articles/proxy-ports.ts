import type { BlogPost } from '../posts'
import { buyproxyUrl } from '../../../lib/site'

export const post: BlogPost = {
  slug: 'common-proxy-ports-and-how-to-check-them',
  title: 'Common Proxy Ports (3128, 8080, 1080) and How to Test Them',
  description: 'Common proxy ports checked against the IANA registry, plus real nc and curl output showing open, refused and filtered ports, and why an open port can mislead.',
  date: '2026-12-02',
  readTime: '11 min read',
  tags: ['proxy ports', 'port scanner', 'troubleshooting'],
  content: `
<p>The proxy ports you will meet most often are 8080, 3128, 1080 and 8888, plus the ordinary web ports 80 and 443. Only one of them, 1080 for SOCKS, is registered for a proxy protocol; the rest are habits inherited from software defaults, so the number alone tells you little about what is listening. Use the exact host and port your provider gives you, check that the port answers with <code>nc</code>, then prove the proxy works with <code>curl -x</code>.</p>

<h2>The usual proxy ports, checked against the IANA registry</h2>
<p>Most "common proxy ports" lists repeat each other. I looked each port up in the <a href="https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml" target="_blank" rel="noopener noreferrer">IANA service name and port number registry</a> in December 2026 and compared the official entry with where the proxy habit actually comes from.</p>
<table>
  <thead>
    <tr><th>Port</th><th>Why proxies use it</th><th>What IANA has registered</th></tr>
  </thead>
  <tbody>
    <tr><td>1080</td><td>SOCKS4 and SOCKS5. The SOCKS5 spec, <a href="https://www.rfc-editor.org/rfc/rfc1928" target="_blank" rel="noopener noreferrer">RFC 1928</a>, says the service is "conventionally located on TCP port 1080".</td><td>socks</td></tr>
    <tr><td>3128</td><td>Squid's documentation says Squid "normally listens to port 3128", and many other HTTP proxies copied it.</td><td>ndl-aas, "Active API Server Port". Unrelated to Squid.</td></tr>
    <tr><td>8080</td><td>The default alternate HTTP port. mitmproxy's regular HTTP proxy mode starts on it by default.</td><td>http-alt, "HTTP Alternate (see port 80)"</td></tr>
    <tr><td>8888</td><td>A popular second choice. Fiddler Classic's docs say its proxy is usually on 8888.</td><td>ddi-tcp-1, "NewsEDGE server TCP". Unrelated.</td></tr>
    <tr><td>8118</td><td>Privoxy, a filtering HTTP proxy.</td><td>privoxy. One of the few proxy products with its own entry.</td></tr>
    <tr><td>9050</td><td>Tor's default SocksPort. It binds to localhost, so other machines cannot use it.</td><td>versiera, "Versiera Agent Listener". Unrelated.</td></tr>
    <tr><td>80 and 443</td><td>Plain web ports. Some gateways listen here because restrictive networks rarely block them outbound.</td><td>http and https</td></tr>
  </tbody>
</table>
<p>Two practical consequences follow.</p>
<p>First, anything that names a port by its number is guessing. The <code>nc</code> on macOS prints <code>[tcp/http-alt]</code> next to 8080 because it reads <code>/etc/services</code>, a local copy of the IANA list. Our own Port Scanner labels 3128 "Squid/HTTP Proxy" from a fixed lookup table. Neither has talked to the service.</p>
<p>Second, the protocol is whatever the operator configured. A gateway can run SOCKS5 on 8080 or HTTP on 1080, and commercial gateways often use numbers that appear in no list, sometimes with a different port per protocol or session type. Set the scheme explicitly in your client (<code>http://</code> or <code>socks5h://</code> in curl) instead of inferring it from the number. If you are unsure which protocol you need, <a href="/blog/socks5-vs-http-proxy">SOCKS5 vs HTTP proxies</a> covers the trade-offs.</p>
<p>A protocol mismatch fails in its own recognizable way. Here I pointed curl's SOCKS5 client at a local port that answers in HTTP (curl 8.7.1, macOS, December 2026):</p>
<pre><code>$ curl -sS -x socks5h://127.0.0.1:8898 https://example.com/ -o /dev/null
curl: (97) Received invalid version in initial SOCKS5 response.</code></pre>
<p>The port was open and something answered. It just spoke the wrong protocol. Exit code 97 is curl's "proxy handshake error", and it means you should change the scheme, not the port.</p>

<h2>The second port: where the proxy will let you connect</h2>
<p>Every proxied connection involves two ports: the one the proxy listens on and the one on the destination. People check the first and forget the second.</p>
<p>For HTTPS, your client asks the proxy to open a tunnel with <code>CONNECT host:port</code>. Section 9.3.6 of <a href="https://www.rfc-editor.org/rfc/rfc9110#section-9.3.6" target="_blank" rel="noopener noreferrer">RFC 9110</a> warns that an open tunnel to any port could turn a proxy into a spam relay, and says proxies SHOULD restrict CONNECT to a limited set of known ports. Squid's <a href="https://www.squid-cache.org/Doc/config/http_access/" target="_blank" rel="noopener noreferrer">suggested http_access rules</a> do exactly that: <code>acl SSL_ports port 443</code> plus <code>http_access deny CONNECT !SSL_ports</code>. A separate Safe_ports list also refuses plain requests to most ports below 1025.</p>
<p>The result is a proxy that works for every normal HTTPS site and fails for <code>https://host:8443</code>, IMAP over TLS on 993, or SSH tunnelled through CONNECT. To show what that looks like, I ran a 40-line Python proxy on 127.0.0.1 with the same rule as Squid's suggested config:</p>
<pre><code>$ curl -v -x http://127.0.0.1:8899 https://example.com:8443/
* Establish HTTP proxy tunnel to example.com:8443
&gt; CONNECT example.com:8443 HTTP/1.1
&lt; HTTP/1.1 403 Forbidden
* CONNECT tunnel failed, response 403
$ echo $?
56</code></pre>
<p>The proxy port is fine; the destination port is refused. curl tunnels HTTPS URLs with CONNECT, but unless you add <code>--proxytunnel</code> it sends a plain <code>http://</code> URL to an HTTP proxy as an ordinary request carrying the full URL, so the same proxy can pass a plain-HTTP test and still refuse your traffic to 8443.</p>
<p>Keep this in mind when you read our <a href="/tools/proxy-tester">Proxy Tester</a> results. For an HTTP proxy it sends <code>http://ip-api.com/json</code> as an ordinary request carrying the full URL, the way a browser does, so it passes on a proxy that only allows tunnels to 443. A pass there tells you the proxy port answers and forwards plain HTTP. It does not prove the proxy will open a tunnel to the port your own traffic needs, so test that destination with curl as above.</p>

<h2>What open, refused and filtered look like from a terminal</h2>
<p>A TCP connection starts with a SYN. If something listens on the port, the host replies with a SYN-ACK. If nothing listens, <a href="https://www.rfc-editor.org/rfc/rfc9293" target="_blank" rel="noopener noreferrer">RFC 9293</a> has the host send a reset, which clients report as "connection refused". If a firewall silently drops the SYN, nothing comes back and the client waits until its timeout.</p>
<p>These ran with the <code>nc</code> that ships with macOS, wrapped in a timer. The targets are scanme.nmap.org, which the Nmap project runs so people can practise scanning (they ask for a few scans a day, not a loop), and example.com.</p>
<pre><code>$ nc -vz -G 5 scanme.nmap.org 22
Connection to scanme.nmap.org port 22 [tcp/ssh] succeeded!
  elapsed 0.35s

$ nc -vz -G 5 scanme.nmap.org 3128
nc: connectx to scanme.nmap.org port 3128 (tcp) failed: Connection refused
  elapsed 0.34s

$ nc -vz -G 5 example.com 8081
nc: connectx to example.com port 8081 (tcp) failed: Operation timed out
nc: connectx to example.com port 8081 (tcp) failed: Operation timed out
  elapsed 10.06s</code></pre>
<p>Look at the times. The refusal arrived as fast as the success, because a reset comes back in one round trip, just like a SYN-ACK. The filtered port took ten seconds because example.com has two IPv4 addresses and nc gave each one the full five seconds. So a fast answer, yes or no, means you reached the host. A wait that matches your timeout means something dropped the packets.</p>
<p>The exception is a firewall set to reject rather than drop. It sends back a reset or an ICMP error, so a blocked port can look closed or produce "No route to host".</p>
<p>curl can do the same check with its telnet scheme, and it reports more detail:</p>
<pre><code>$ curl -v --connect-timeout 5 telnet://scanme.nmap.org:3128
*   Trying 45.33.32.156:3128...
* connect to 45.33.32.156 port 3128 from 192.0.2.10 port 51685 failed: Connection refused
* Failed to connect to scanme.nmap.org port 3128 after 292 ms: Couldn't connect to server
(exit code 7)

$ curl -v --connect-timeout 5 telnet://example.com:8081
*   Trying 104.20.23.154:8081...
* ipv4 connect timeout after 2498ms, move on!
*   Trying 172.66.147.243:8081...
* ipv4 connect timeout after 2495ms, move on!
* Failed to connect to example.com port 8081 after 5005 ms: Timeout was reached
(exit code 28)</code></pre>
<p>Same port, same five-second setting, half the wait: curl split its budget across the two addresses, while nc spent the whole budget on each. (Output trimmed; the source address is replaced with a documentation address.)</p>

<h2>An open port is not always the server you meant</h2>
<p>On the same run, example.com port 8080 looked healthy:</p>
<pre><code>$ nc -vz -G 5 example.com 8080
Connection to example.com port 8080 [tcp/http-alt] succeeded!
  elapsed 0.05s

$ curl -v --max-time 8 http://example.com:8080/
* Connected to example.com (104.20.23.154) port 8080
&gt; GET / HTTP/1.1
&gt; Host: example.com:8080
* Operation timed out after 8004 milliseconds with 0 bytes received</code></pre>
<p>The handshake succeeded in 50 ms, then the request got nothing back for eight seconds. example.com is served through Cloudflare, and Cloudflare's <a href="https://developers.cloudflare.com/fundamentals/reference/network-ports/" target="_blank" rel="noopener noreferrer">network ports documentation</a> lists 8080 among the ports it proxies and warns that security scanners may report ports other than 80 and 443 as open on its network. The handshake was with a CDN edge, not with anything the site owner runs on 8080.</p>
<p>Load balancers and DDoS protection that complete handshakes on a server's behalf do the same thing. Treat "open" as "something accepted a TCP connection at that address" and follow it with a real proxy request.</p>

<h2>Checking a proxy port, step by step</h2>
<h3>1. Is the port reachable from where you are?</h3>
<ul>
  <li><strong>macOS:</strong> <code>nc -vz -G 5 HOST PORT</code>. On the macOS build, <code>-G</code> is the connect timeout; its man page documents <code>-w</code> as an idle timeout, so use <code>-G</code> to limit the connection attempt.</li>
  <li><strong>Linux (OpenBSD netcat):</strong> <code>nc -vz -w 5 HOST PORT</code>. The messages are worded slightly differently from macOS.</li>
  <li><strong>Windows PowerShell:</strong> <code>Test-NetConnection -ComputerName HOST -Port PORT</code>, then read the <code>TcpTestSucceeded</code> line. It does not separate refused from timed out, but a slow failure is the same hint as above.</li>
  <li><strong>Anywhere with curl:</strong> <code>curl -v --connect-timeout 5 telnet://HOST:PORT</code>.</li>
</ul>
<p>Only scan hosts you own or are allowed to test, such as your own server or a gateway you pay for.</p>

<h3>2. Does the proxy on that port work?</h3>
<pre><code>curl -v --connect-timeout 10 -x http://USER:PASS@HOST:PORT https://api.ipify.org
curl -v --connect-timeout 10 -x socks5h://USER:PASS@HOST:PORT https://api.ipify.org</code></pre>
<p>A working proxy returns its exit IP as the response body. If it doesn't, curl's exit code and last lines narrow it down:</p>
<table>
  <thead>
    <tr><th>What curl reports</th><th>What it means</th></tr>
  </thead>
  <tbody>
    <tr><td>Exit 7, "Couldn't connect to server" after a few hundred ms</td><td>Refused or unreachable: wrong port, service down, or listening on localhost only</td></tr>
    <tr><td>Exit 28, "Timeout was reached"</td><td>Filtered: a firewall on either side, or the host is down</td></tr>
    <tr><td>"CONNECT tunnel failed, response 407" (exit 56)</td><td>Port and protocol are right; the credentials are wrong or missing</td></tr>
    <tr><td>"CONNECT tunnel failed, response 403" (exit 56)</td><td>The proxy refused that destination, often a non-443 port</td></tr>
    <tr><td>Exit 97, SOCKS handshake error</td><td>Wrong protocol for that port, as in the example above</td></tr>
    <tr><td>Exit 0 and an IP in the body</td><td>Working. Check that the IP isn't yours.</td></tr>
  </tbody>
</table>
<p>The meanings of the exit codes come from the <code>curl</code> manual. For a full checklist that goes on to location and leaks, see <a href="/blog/how-to-test-if-your-proxy-is-working">how to test if your proxy is working</a>.</p>

<h2>Why our Port Scanner only says Open or Closed</h2>
<p>The <a href="/tools/port-scanner">Port Scanner</a> opens a TCP connection to each port from our server, so it answers a different question from <code>nc</code> on your laptop: is this port reachable from the public internet? Here is exactly what it does:</p>
<ul>
  <li>It takes up to 50 ports per scan, as single ports or ranges such as 8080-8090, with a timeout of 1 to 10 seconds. The Proxy preset fills in 3128, 8080, 8888, 1080, 3129 and 9090.</li>
  <li>It resolves the hostname once and scans the first address it gets back. A gateway with several addresses is tested on one of them.</li>
  <li>A completed handshake shows as <strong>Open</strong> with the connect time in milliseconds. Everything else (refused, dropped, timed out or unreachable) shows as <strong>Closed</strong>, with no time shown. It cannot tell you which kind of failure it was.</li>
  <li>It checks TCP only, does not speak HTTP or SOCKS, and does not test credentials.</li>
  <li>It refuses localhost, private ranges such as 10.x, 172.16-31.x and 192.168.x, and other reserved ranges, including the documentation addresses used in examples like 203.0.113.10.</li>
</ul>
<p>Combine it with a check from your own machine and the two results together locate the problem:</p>
<table>
  <thead>
    <tr><th>Port Scanner</th><th>nc from your machine</th><th>Likely cause</th></tr>
  </thead>
  <tbody>
    <tr><td>Open</td><td>Succeeded</td><td>The port is fine. Check protocol and credentials next.</td></tr>
    <tr><td>Open</td><td>Timed out</td><td>Your network blocks outbound traffic to that port.</td></tr>
    <tr><td>Closed</td><td>Refused, fast</td><td>Service down, wrong port, or bound to localhost.</td></tr>
    <tr><td>Closed</td><td>Timed out</td><td>A firewall in front of the server, or the host is offline.</td></tr>
    <tr><td>Closed</td><td>Succeeded</td><td>The server only accepts certain source IPs, such as yours. Expected if you set up an allowlist.</td></tr>
  </tbody>
</table>

<h2>Fixing refused, timed-out and blocked ports</h2>
<h3>Refused: check the port, the service and the bind address</h3>
<p>You reached the host and nothing is listening on that port. Recheck the port number first; 8800 for 8080 is a classic typo. On your own server, confirm the service is running, then check which address it is bound to. This is the test proxy from earlier:</p>
<pre><code>$ lsof -nP -iTCP:8899 -sTCP:LISTEN
COMMAND  ...  NAME
Python   ...  TCP 127.0.0.1:8899 (LISTEN)</code></pre>
<p><code>127.0.0.1:8899</code> means it accepts connections from this machine only, which is what I wanted for a test and exactly wrong for a proxy other machines should use. It needs to listen on <code>0.0.0.0</code> or a public address. On Linux, <code>sudo ss -tlnp</code> shows the same information.</p>
<h3>Timed out: find the firewall that drops it</h3>
<p>Packets are being dropped. Check, in order, that the host is up, that the cloud firewall (AWS security groups, Google Cloud firewall rules, Azure network security groups) allows inbound traffic on the port, ideally only from your IP, and that the host firewall does too: <code>sudo ufw allow 3128/tcp</code> on Ubuntu, <code>firewall-cmd</code> on RHEL-family systems.</p>
<h3>Blocked on your side: egress filtering</h3>
<p>Corporate, school, hotel and public Wi-Fi networks often allow outbound traffic only to a few ports such as 80 and 443. The tell is a port the Port Scanner sees as open that times out from your laptop. Confirm from a phone hotspot, then use a port the network allows or ask its administrator.</p>

<h2>Connecting to a BuyProxy gateway</h2>
<p>BuyProxy proxies speak HTTP, HTTPS and SOCKS5 with username and password authentication. There is no SOCKS4, so pick SOCKS5 in clients that offer both, or <code>socks5h://</code> in curl. Use the host and port BuyProxy gives you rather than a default from the table above, then run the two checks: <code>nc</code> for the port, <code>curl -x</code> for the proxy.</p>
<p><a href="${buyproxyUrl('/residential-proxies', 'blog-common-proxy-ports-and-how-to-check-them')}" target="_blank" rel="noopener">Residential</a> and <a href="${buyproxyUrl('/datacenter-proxies', 'blog-common-proxy-ports-and-how-to-check-them')}" target="_blank" rel="noopener">datacenter</a> proxies start at $0.99/GB, rotating ISP at $1.49/GB and IPv6 at $0.29/GB. The minimum top-up is $5, credits never expire, and you can pay by card or crypto. Every plan is on the <a href="${buyproxyUrl('/pricing', 'blog-common-proxy-ports-and-how-to-check-them')}" target="_blank" rel="noopener">pricing page</a>.</p>
`,
}
