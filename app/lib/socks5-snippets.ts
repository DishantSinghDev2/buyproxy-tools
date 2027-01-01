/**
 * The SOCKS5 config generator's output. Pure, so it can be tested: every snippet must send its request through the
 * proxy, resolve DNS at the proxy when asked to (socks5h, curl's --socks5-hostname, proxychains' proxy_dns), and survive
 * any character in the login.
 */
import { hostWithPort } from './proxy-line'

export interface Socks5Settings {
  host: string
  port: string
  username: string
  password: string
  /** Resolve hostnames at the proxy (socks5h). */
  remoteDns: boolean
}

/** What the fields hold before the visitor enters a proxy: BuyProxy's gateway answers SOCKS5 on port 9696. */
export const SOCKS5_EXAMPLE: Socks5Settings = { host: 'gw.buyproxy.org', port: '9696', username: 'user', password: 'pass', remoteDns: true }

export type SnippetKey = 'url' | 'curl' | 'python' | 'node' | 'go' | 'git' | 'proxychains' | 'env'
export const SNIPPET_KEYS: SnippetKey[] = ['url', 'curl', 'python', 'node', 'go', 'git', 'proxychains', 'env']

/** A value as one POSIX shell word: unchanged when it's plain, otherwise single-quoted so $, spaces or quotes can't break it. */
export function shellWord(value: string): string {
  if (/^[A-Za-z0-9._:@%+=,/-]+$/.test(value)) return value
  return `'${value.replace(/'/g, `'\\''`)}'`
}

/** user:password@ for a URL, percent-encoded so @ : / # ? % in a login can't break it. Empty when there is no login. */
export function urlLogin(username: string, password: string): string {
  if (!username && !password) return ''
  return password ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@` : `${encodeURIComponent(username)}@`
}

/** Text that is safe inside a JavaScript template literal. */
function templateText(value: string): string {
  return value.replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${')
}

/** A Go interpreted string literal. */
function goString(value: string): string {
  return JSON.stringify(value)
}

export function buildSocks5Snippets(s: Socks5Settings): Record<SnippetKey, string> {
  const port = Number(s.port) || 1080
  const endpoint = hostWithPort({ host: s.host || 'proxy.example.com', port })
  const scheme = s.remoteDns ? 'socks5h' : 'socks5'
  const login = urlLogin(s.username, s.password)
  const url = `${scheme}://${login}${endpoint}`
  const hasLogin = Boolean(s.username || s.password)

  const curl = [
    `curl ${s.remoteDns ? '--socks5-hostname' : '--socks5'} ${shellWord(endpoint)} \\`,
    ...(hasLogin ? [`  --proxy-user ${shellWord(`${s.username}:${s.password}`)} \\`] : []),
    `  https://example.com`,
  ].join('\n')

  // requests needs PySocks for socks5 URLs, which the [socks] extra installs. It decodes the %-encoded login itself.
  const python = [
    `# pip install "requests[socks]"`,
    `import requests`,
    ``,
    `proxy = ${JSON.stringify(url)}`,
    `proxies = {"http": proxy, "https": proxy}`,
    ``,
    `response = requests.get("https://example.com", proxies=proxies, timeout=30)`,
    `print(response.status_code)`,
  ].join('\n')

  // Node's built-in fetch ignores `agent`, so the request goes through https.get, which uses it.
  const node = [
    `// npm install socks-proxy-agent`,
    `const https = require("https");`,
    `const { SocksProxyAgent } = require("socks-proxy-agent");`,
    ``,
    ...(hasLogin
      ? [
          `const username = encodeURIComponent(${JSON.stringify(s.username)});`,
          `const password = encodeURIComponent(${JSON.stringify(s.password)});`,
          `const agent = new SocksProxyAgent(`,
          '  `' + scheme + '://${username}' + (s.password ? ':${password}' : '') + '@' + templateText(endpoint) + '`',
          `);`,
        ]
      : [`const agent = new SocksProxyAgent(${JSON.stringify(url)});`]),
    ``,
    `https`,
    `  .get("https://example.com", { agent }, (res) => res.pipe(process.stdout))`,
    `  .on("error", console.error);`,
  ].join('\n')

  // net/http understands socks5:// and always sends the hostname to the proxy, so DNS is resolved there.
  const go = [
    `package main`,
    ``,
    `import (`,
    `\t"fmt"`,
    `\t"net/http"`,
    `\t"net/url"`,
    `)`,
    ``,
    `func main() {`,
    `\tproxy := &url.URL{`,
    `\t\tScheme: "socks5",`,
    ...(hasLogin ? [`\t\tUser:   url.UserPassword(${goString(s.username)}, ${goString(s.password)}),`] : []),
    `\t\tHost:   ${goString(endpoint)},`,
    `\t}`,
    `\tclient := &http.Client{Transport: &http.Transport{Proxy: http.ProxyURL(proxy)}}`,
    ``,
    `\tresp, err := client.Get("https://example.com")`,
    `\tif err != nil {`,
    `\t\tpanic(err)`,
    `\t}`,
    `\tdefer resp.Body.Close()`,
    `\tfmt.Println(resp.Status)`,
    `}`,
  ].join('\n')

  const git = [
    `# every repository`,
    `git config --global http.proxy ${shellWord(url)}`,
    ``,
    `# or just one clone`,
    `git -c http.proxy=${shellWord(url)} clone https://github.com/git/git.git`,
  ].join('\n')

  const proxychains = [
    `# /etc/proxychains4.conf or ~/.proxychains/proxychains.conf`,
    `strict_chain`,
    ...(s.remoteDns ? [`proxy_dns`] : []),
    `tcp_read_time_out 15000`,
    `tcp_connect_time_out 8000`,
    ``,
    `[ProxyList]`,
    `socks5 ${s.host || 'proxy.example.com'} ${port}${hasLogin ? ` ${s.username} ${s.password}` : ''}`,
    ``,
    `# then: proxychains4 curl https://example.com`,
  ].join('\n')

  const env = [
    `export ALL_PROXY=${shellWord(url)}`,
    `export all_proxy="$ALL_PROXY"`,
    ``,
    `curl https://example.com`,
  ].join('\n')

  return { url, curl, python, node, go, git, proxychains, env }
}
