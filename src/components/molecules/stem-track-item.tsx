import { useId } from 'react'
import { useWaveformPeaks } from '../../hooks/use-waveform-peaks'
import { DownloadButton } from '../atoms/download-button'
import { WaveformCanvas } from '../atoms/waveform-canvas'
import { Checkbox } from '../ui/checkbox'

interface StemTrackItemProps {
  title: string
  file: File
  checked: boolean
  currentTime: number
  duration: number
  onCheckedChange: (checked: boolean) => void
  onSeek: (ratio: number) => void
  onDownload: () => void
}

export function StemTrackItem({
  title,
  file,
  checked,
  currentTime,
  duration,
  onCheckedChange,
  onSeek,
  onDownload,
}: StemTrackItemProps) {
  const checkboxId = useId()
  const { peaks, duration: peakDuration, isDecoding } = useWaveformPeaks(file)
  const effectiveDuration = duration > 0 ? duration : peakDuration

  return (
    <div className="space-y-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={checkboxId}
          className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-neutral-900 select-none"
        >
          <Checkbox
            id={checkboxId}
            checked={checked}
            onChange={(event) => onCheckedChange(event.target.checked)}
          />
          <span>{title}</span>
        </label>

        <span className="text-xs text-neutral-500">
          {checked ? 'Aktif' : 'Dibisukan'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <WaveformCanvas
            peaks={peaks}
            currentTime={currentTime}
            duration={effectiveDuration}
            isDecoding={isDecoding}
            isMuted={!checked}
            onSeek={onSeek}
          />
        </div>
        <DownloadButton onClick={onDownload} />
      </div>
    </div>
  )
}
