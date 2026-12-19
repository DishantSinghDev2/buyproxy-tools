declare global {
  interface Window {
    __early?: { url: string; json: Promise<unknown> }
  }
}

/**
 * GET a JSON API route. If the page's inline script (components/EarlyFetch.tsx) already asked for it while the HTML was
 * loading, this hands over that answer, once; any later call, such as a refresh, makes a new request.
 */
export function getJson<T>(url: string): Promise<T> {
  const early = window.__early
  if (early?.url === url) {
    delete window.__early
    return early.json as Promise<T>
  }
  return fetch(url).then(r => r.json() as Promise<T>)
}
