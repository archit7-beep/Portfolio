import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

export function InkButton({
  href,
  onClick,
  children,
  variant = 'dark',
  size = 'md',
  external = false,
  className = '',
  icon = <ArrowUpRight className="icon" strokeWidth={2} aria-hidden="true" />,
}) {
  const [hovered, setHovered] = useState(false)

  const classes = [
    'btn',
    'ink-btn',
    variant === 'paper' ? 'btn--paper' : '',
    size === 'sm' ? 'btn--sm' : '',
    hovered ? 'is-inked' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      <span className="ink-btn__face">
        <span className="ink-btn__label">
          <span className="ink-btn__roll">
            <span>{children}</span>
            <span aria-hidden="true">{children}</span>
          </span>
        </span>
        <span className="ink-btn__icon">
          <span className="ink-btn__roll">
            <span>{icon}</span>
            <span aria-hidden="true">{icon}</span>
          </span>
        </span>
      </span>
      <span className="ink-btn__wash" aria-hidden="true">
        <span className="ink-btn__label">
          <span className="ink-btn__roll">
            <span>{children}</span>
            <span>{children}</span>
          </span>
        </span>
        <span className="ink-btn__icon">
          <span className="ink-btn__roll">
            <span>{icon}</span>
            <span>{icon}</span>
          </span>
        </span>
      </span>
    </>
  )

  const commonProps = {
    className: classes,
    onClick,
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
  }

  if (href) {
    return (
      <a
        href={href}
        {...commonProps}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    )
  }

  return (
    <button type="button" onClick={onClick} {...commonProps}>
      {content}
    </button>
  )
}
