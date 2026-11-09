import type { ReactNode } from 'react'
import { navigateWithTransition } from './navigation'

// Crawlers ignore click handlers, so every in-site link must be a real anchor
// with an href. The handler only upgrades it to a client-side transition.
export function TransitionLink({
  href,
  className,
  children,
  ariaLabel,
}: {
  href: string
  className?: string
  children: ReactNode
  ariaLabel?: string
}) {
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      onClick={(event) => {
        event.preventDefault()
        navigateWithTransition(href)
      }}
      className={className}
    >
      {children}
    </a>
  )
}
