'use client'

import { useEffect } from 'react'

/** localStorage key for the visitor's pick. The inline script in lib/theme-script.ts reads the same key before first paint. */
const STORAGE_KEY = 'theme'

function systemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Sets data-theme for a pick, or removes it so globals.css follows the system setting. */
function applyChoice(choice: string | null) {
  const root = document.documentElement
  if (choice === 'light' || choice === 'dark') root.dataset.theme = choice
  else delete root.dataset.theme
}

/**
 * Header button that switches between light and dark. Both icons are rendered and CSS shows the right one, so the
 * server markup never depends on the theme and nothing flashes or mismatches on hydration.
 */
export default function ThemeToggle({ label, title }: { label: string; title: string }) {
  // Keep other open tabs in step when the pick changes in one of them.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) applyChoice(e.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function toggle() {
    const system = systemTheme()
    const current = document.documentElement.dataset.theme ?? system
    const next = current === 'dark' ? 'light' : 'dark'
    // Picking the theme the system already uses clears the pick, so the site follows the system again from then on.
    const choice = next === system ? null : next
    try {
      if (choice) localStorage.setItem(STORAGE_KEY, choice)
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage can be blocked (private mode, strict settings); the switch still works for this page view.
    }
    applyChoice(choice)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={title}
      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-2 hover:text-ink hover:bg-subtle transition-colors"
    >
      {/* Moon in light mode (switches to dark), sun in dark mode (switches to light). */}
      <svg className="dark:hidden" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg className="hidden dark:block" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    </button>
  )
}
