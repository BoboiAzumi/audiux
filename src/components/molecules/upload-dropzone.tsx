import type { DragEvent, KeyboardEvent } from 'react'

interface UploadDropzoneProps {
  isDragging: boolean
  onBrowse: () => void
  onDragOver: (event: DragEvent<HTMLDivElement>) => void
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void
  onDrop: (event: DragEvent<HTMLDivElement>) => void
}

export function UploadDropzone({
  isDragging,
  onBrowse,
  onDragOver,
  onDragLeave,
  onDrop,
}: UploadDropzoneProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onBrowse()
    }
  }

  const borderStyle = isDragging
    ? 'border-neutral-900 bg-neutral-100'
    : 'border-neutral-300 bg-neutral-50 hover:border-neutral-400 hover:bg-neutral-100'

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onBrowse}
      onKeyDown={handleKeyDown}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center transition-colors ${borderStyle}`}
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" x2="12" y1="3" y2="15" />
        </svg>
      </div>
      <p className="text-sm font-medium text-neutral-900">
        Seret file audio ke sini, atau klik area ini
      </p>
      <p className="mt-1.5 text-xs text-neutral-500">
        MP3, WAV, FLAC, OGG, atau M4A
      </p>
    </div>
  )
}
