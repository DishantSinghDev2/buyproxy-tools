<p align="center">
  <img src="public/logo.png" width="80" alt="BuyProxy Tools" />
</p>

<h1 align="center">BuyProxy Tools</h1>

<p align="center">
  Free, server-side proxy tools — proxy tester, IP checker, DNS leak test and more. No sign-up, no rate limits.
</p>

<p align="center">
  <a href="https://www.buyproxy.org/?utm_source=github&utm_medium=readme&utm_campaign=free-tools">
    <img src="https://img.shields.io/badge/Powered%20by-BuyProxy-2563eb?style=flat-square" alt="BuyProxy" />
  </a>
  <a href="https://github.com/DishantSinghDev2/buyproxy-tools">
    <img src="https://img.shields.io/badge/open%20source-MIT-2563eb?style=flat-square" alt="Open Source" />
  </a>
  <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Render-Node.js-46E3B7?style=flat-square&logo=render&logoColor=white" alt="Render" />
</p>

---

## ✦ What is this?

**BuyProxy Tools** is an open-source collection of free proxy and network utilities: fifteen tools and a blog, in English and 15 other languages. Proxy tests and port scans run on the server, so the target never sees your own IP.

Built to complement **[BuyProxy](https://www.buyproxy.org/?utm_source=github&utm_medium=readme&utm_campaign=free-tools)** — residential and datacenter proxies from **$0.99/GB**, IPv6 from $0.29/GB, ISP from $1.49/GB and mobile from $3.99/GB. Credits never expire.

Also check out the **[BuyProxy extension](https://chromewebstore.google.com/detail/buyproxy-extension-for-pr/fjaojhapmoiodbcmpbiphefjkmjmjpaf)** for Chrome.

---

## Tools

| Tool | Description |
|---|---|
| **[Proxy Tester](https://tools.buyproxy.org/tools/proxy-tester)** | Test HTTP, SOCKS4 and SOCKS5 proxies one at a time or in bulk: exit IP, latency, location, ISP, anonymity level |
| **[What Is My IP](https://tools.buyproxy.org/tools/my-ip)** | Your public IP, ISP, location, ASN and whether it is flagged as a proxy, hosting or mobile address |
| **[DNS Leak Test](https://tools.buyproxy.org/tools/dns-leak)** | Check what DNS and WebRTC reveal while you use a proxy or VPN |
| **[IP Lookup](https://tools.buyproxy.org/tools/ip-lookup)** | Location, ISP, ASN and proxy/hosting flags for any IP or hostname |
| **[User Agent Checker](https://tools.buyproxy.org/tools/user-agent)** | Read your browser's user agent, or parse any string you paste |
| **[Port Scanner](https://tools.buyproxy.org/tools/port-scanner)** | Check up to 50 ports on a public host |
| **[HTTP Headers Inspector](https://tools.buyproxy.org/tools/headers)** | See the exact headers your browser or proxy sends |
| **[Proxy Speed Test](https://tools.buyproxy.org/tools/speed-test)** | Latency, download and upload speed of your current connection |
| **[SOCKS5 Config Generator](https://tools.buyproxy.org/tools/socks5-generator)** | Turn one proxy line into ready-made SOCKS5 settings for curl, Python, Node.js, Go, Git, proxychains and the shell |
| **[IP Blacklist Checker](https://tools.buyproxy.org/tools/blacklist-checker)** | Look an IPv4 address or hostname up on 17 public DNS blocklists at once |
| **[Browser Fingerprint Test](https://tools.buyproxy.org/tools/browser-fingerprint)** | Check whether your time zone, languages, WebRTC, user agent and GPU fit the IP you browse from |
| **[Proxy Bandwidth Calculator](https://tools.buyproxy.org/tools/bandwidth-calculator)** | Work out how many GB a scraping or automation job uses, and what it costs on each plan |
| **[DNS Lookup](https://tools.buyproxy.org/tools/dns-lookup)** | A, AAAA, CNAME, MX, NS, TXT, SOA, CAA and HTTPS records from Cloudflare or Google, side by side; PTR for IPs |
| **[Proxy Format Converter](https://tools.buyproxy.org/tools/proxy-format-converter)** | Convert proxy lists between host:port:user:pass, user:pass@host:port, URLs, CSV and JSON |
| **[Subnet Calculator](https://tools.buyproxy.org/tools/subnet-calculator)** | IPv4 and IPv6 CIDR ranges, masks, splits and range-to-CIDR |

---

## Languages

English lives at the root (`/tools/my-ip`); every other language has the same pages under its own prefix (`/es/tools/my-ip`):

`es` `pt` `fr` `de` `it` `pl` `ru` `tr` `ar` `hi` `id` `vi` `ja` `ko` `zh`

The text is in `content/<lang>/ui.json` and `content/<lang>/blog/*.html`. A missing string fails the build, so no language can ship half translated.

---

## Features

- **End-to-end encrypted credentials** — proxy usernames and passwords are encrypted in the browser before leaving your device; nothing is ever logged in plaintext
- **Server-side testing** — proxy requests never touch your machine; your real IP stays private
- **Private networks are off limits** — the proxy tester and port scanner refuse loopback, private and reserved addresses
- **Bulk proxy tester** — paste any number of proxies, configure threads (1–50), timeout, and delay
- **All common formats** — `host:port`, `host:port:user:pass`, `user:pass@host:port`, `http://`, `socks4://`, `socks5://`
- **Anonymity detection** — Elite / Anonymous / Transparent classification via header inspection
- **Live results** — results stream in as tests complete, with per-proxy status indicators
- **Export** — download alive proxies as TXT or CSV
- **Light and dark** — follows your system, with a switch in the header
- **No sign-up, no limits** — completely free, open source

---

## Proxy Tester — How It Works

The server sends plain HTTP requests through your proxy, to an IP lookup service and to two header-echo services, and reports:

- **Exit IP** — the IP the destination server sees
- **Latency** — round-trip time through the proxy
- **Geolocation** — country, city, region
- **ISP** — the internet service provider of the exit node
- **Anonymity** — whether the proxy adds headers that reveal your real IP or that a proxy is in use

Because tests run on the server, results don't depend on your own connection.

---

## Security — End-to-End Encrypted Credentials

Proxy credentials (username + password) are encrypted **in the browser** before the request leaves your device, using **ECDH P-256 + AES-256-GCM**.

```
Browser                                   Next.js server (Render)
───────                                   ───────────────────────
Generate ephemeral ECDH keypair
Derive shared secret (ECDH)
Encrypt {host, port, user, pass}
  → AES-256-GCM ciphertext   ──HTTPS──►   Decrypt in memory
                                          Run the proxy test
                             ◄─────────   Return the result, discard the credentials
```

- The server decrypts in memory for the duration of the test, with no writes to disk or logs
- A fresh ephemeral key pair is generated for every request, so no two requests share a key

The server's key pair is generated once; see [Generate encryption keys](#generate-encryption-keys).

---

## Architecture

```
Browser  ──HTTPS──►  Next.js on Render (Node.js)
(encrypted blob)       /api/proxy-test
                         Decrypt in memory → testProxy()
                         undici ProxyAgent / SOCKS
                              │
                              ▼
                        ip-api.com  +  httpbin.org / postman-echo.com
```

Everything runs in a single Next.js app deployed on Render. No separate services, no edge runtime.

---

## Get Started

### Live site

→ **[tools.buyproxy.org](https://tools.buyproxy.org)**

### Run locally

**Prerequisites:** Node.js 20.9+, npm

```bash
git clone https://github.com/DishantSinghDev2/buyproxy-tools.git
cd buyproxy-tools
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** Encryption is disabled in local dev unless you add keys to `.env.local`. The tool falls back to plaintext automatically — fine for development.

### Deploy to Render

1. Create a new **Web Service** on [render.com](https://render.com), connect this repo
2. Leave **Root Directory** empty
3. **Build command:** `npm install && npm run build`
4. **Start command:** `npm run start`
5. Add environment variables:
   - `ECDH_PRIVATE_KEY_JWK` — from key generation below
   - `ECDH_PUBLIC_KEY_B64` — from key generation below

### Generate encryption keys

```bash
node -e "
const { webcrypto } = require('node:crypto');
(async () => {
  const pair = await webcrypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  const priv = await webcrypto.subtle.exportKey('jwk', pair.privateKey);
  const pub = await webcrypto.subtle.exportKey('raw', pair.publicKey);
  console.log('ECDH_PRIVATE_KEY_JWK=' + JSON.stringify(JSON.stringify(priv)));
  console.log('ECDH_PUBLIC_KEY_B64=' + Buffer.from(pub).toString('base64'));
})();
"
```

Add both values to Render's environment variables.

---

## Tech Stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Runtime | Node.js 20.9+ on [Render](https://render.com) |
| Proxy testing | [undici](https://undici.nodejs.org) `ProxyAgent` + [socks](https://github.com/JoshGlazebrook/socks) |
| Encryption | ECDH P-256 + AES-256-GCM (Web Crypto API) |
| Styling | Tailwind CSS v4 |
| IP Geo | [ip-api.com](https://ip-api.com) |
| Anonymity check | [httpbin.org](https://httpbin.org/headers) + [postman-echo.com](https://postman-echo.com/headers) |

---

## Project Structure

```
app/
  (en)/                    # English pages: home, tools, blog
  [lang]/                  # the same pages in the other 15 languages
  components/              # header, footer, language menu, theme switch
    tools/                 # the fifteen tools (client components)
  api/                     # server routes behind the tools
  i18n/                    # languages, UI strings, localized prices
  lib/                     # proxy testing, encryption, private-network guard, site facts
  sitemap.ts               # every page with its language alternates
content/
  <lang>/ui.json           # interface and page text
  <lang>/tools-more.json   # text of the seven newer tools, and the longer guides on the first eight
  <lang>/blog/*.html       # blog posts
public/                    # logos
next.config.ts
```

---

## Scripts

```bash
npm run dev      # local dev server (Next.js, Turbopack)
npm run build    # production build
npm run start    # start production server
```

---

## Get Proxies — from $0.99/GB

BuyProxy Tools is designed to work with **[BuyProxy](https://www.buyproxy.org/?utm_source=github&utm_medium=readme&utm_campaign=free-tools)**:

| Product | From |
|---|---|
| Residential (195+ countries, rotating & sticky) | $0.99/GB |
| Datacenter | $0.99/GB |
| IPv6 | $0.29/GB |
| ISP | $1.49/GB |
| Premium Residential (state, city, ASN targeting) | $1.99/GB |
| Mobile (100+ countries) | $3.99/GB |

- HTTP, HTTPS and SOCKS5 · pay per GB, credits never expire · $5 minimum top-up
- Dedicated IPv4/IPv6, static ISP, unlimited ISP, dedicated mobile and a Scraper API too

→ [See all pricing at buyproxy.org](https://www.buyproxy.org/pricing?utm_source=github&utm_medium=readme&utm_campaign=free-tools)

---

## Also Try

**[BuyProxy extension](https://chromewebstore.google.com/detail/buyproxy-extension-for-pr/fjaojhapmoiodbcmpbiphefjkmjmjpaf)** — use your BuyProxy proxies from Chrome.

---

## License

MIT © [BuyProxy](https://www.buyproxy.org/?utm_source=github&utm_medium=readme&utm_campaign=free-tools)
