import type { HTMLAttributes } from 'react'

interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value?: number
}

export function Progress({
  value = 0,
  className = '',
  ...props
}: ProgressProps) {
  const safeValue = Math.min(100, Math.max(0, Math.round(value)))

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeValue}
      className={`h-2 w-full overflow-hidden rounded-full bg-neutral-200 ${className}`}
      {...props}
    >
      <div
        className="h-full bg-neutral-900 transition-all duration-200"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  )
}
