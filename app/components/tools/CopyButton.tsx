'use client'

import { useEffect, useState } from 'react'

/** A small Copy button that says "Copied" for a moment after it copies `text`. */
export default function CopyButton({ text, label, done, className = '' }: { text: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(id)
  }, [copied])
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}
      className={`text-xs font-mono px-2.5 py-1 rounded-md border border-line-strong text-ink-2 hover:text-ink hover:border-ink-4 transition-colors ${className}`}
    >
      {copied ? done : label}
    </button>
  )
}
