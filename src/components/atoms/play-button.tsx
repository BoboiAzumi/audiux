import { Button } from '../ui/button'

interface PlayButtonProps {
  isPlaying: boolean
  disabled?: boolean
  size?: 'default' | 'sm' | 'lg'
  variant?: 'default' | 'outline' | 'ghost'
  onClick: () => void
}

export function PlayButton({
  isPlaying,
  disabled = false,
  size = 'default',
  variant = 'default',
  onClick,
}: PlayButtonProps) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled}
      onClick={onClick}
    >
      {isPlaying ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="mr-1.5"
        >
          <rect x="6" y="4" width="4" height="16" />
          <rect x="14" y="4" width="4" height="16" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="mr-1.5"
        >
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      )}
      {isPlaying ? 'Jeda' : 'Putar'}
    </Button>
  )
}
