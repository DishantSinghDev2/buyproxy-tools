/**
 * Inline script that requests a tool's data while the page is still loading. Without it the request can only start once
 * every script has been downloaded and React has started, which is seconds later on a slow connection. The tool picks
 * the answer up with getJson (lib/early.ts). `onData` is the source of a function to run as soon as the data is there.
 */
export default function EarlyFetch({ url, onData = 'function(){}' }: { url: string; onData?: string }) {
  const u = JSON.stringify(url)
  const js = `(function(p){window.__early={url:${u},json:p};p.then(${onData}).catch(function(){})})(fetch(${u}).then(function(r){return r.json()}))`
  return <script dangerouslySetInnerHTML={{ __html: js }} />
}
