import { Link } from 'react-router-dom'

/** Official KavachPause shield mark (supplied brand asset). */
export function BrandMark({ className = 'h-10 w-10', alt = 'KavachPause' }) {
  return (
    <img
      src="/brand/logo-mark.png"
      alt={alt}
      width="512"
      height="512"
      className={`shrink-0 rounded-[22%] object-cover ${className}`}
    />
  )
}

/** Mark + wordmark lockup used in headers, footers and auth screens. */
export function BrandLockup({ to = '/', subtitle, compact = false, className = '' }) {
  const content = (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <BrandMark className={compact ? 'h-9 w-9' : 'h-11 w-11'} />
      <span className="min-w-0 text-left">
        <span
          className={`block font-bold leading-tight tracking-tight text-ink ${
            compact ? 'text-[15px]' : 'text-[17px]'
          }`}
        >
          Kavach<span className="text-brand">Pause</span>
        </span>
        {subtitle ? (
          <span className="mt-0.5 block text-[11px] leading-tight text-ink-soft">{subtitle}</span>
        ) : null}
      </span>
    </span>
  )

  if (!to) return content
  return (
    <Link to={to} className="inline-flex rounded-2xl focus-visible:outline-offset-4" aria-label="KavachPause home">
      {content}
    </Link>
  )
}
