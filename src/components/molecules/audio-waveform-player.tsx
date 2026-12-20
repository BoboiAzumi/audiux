import { useEffect, useRef, useState } from 'react'
import { formatAudioTime, useWaveformPeaks } from '../../hooks/use-waveform-peaks'
import { PlayButton } from '../atoms/play-button'
import { WaveformCanvas } from '../atoms/waveform-canvas'

interface AudioWaveformPlayerProps {
  file: File
  src: string
}

export function AudioWaveformPlayer({ file, src }: AudioWaveformPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const { peaks, duration: decodedDuration, isDecoding } = useWaveformPeaks(file)

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [metaDuration, setMetaDuration] = useState(0)

  const duration = metaDuration > 0 ? metaDuration : decodedDuration

  useEffect(() => {
    if (!isPlaying) return
    let frameId = 0

    function updateTime() {
      if (audioRef.current) setCurrentTime(audioRef.current.currentTime)
      frameId = requestAnimationFrame(updateTime)
    }

    frameId = requestAnimationFrame(updateTime)
    return () => cancelAnimationFrame(frameId)
  }, [isPlaying])

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio.play()
    } else {
      audio.pause()
    }
  }

  function handleSeek(ratio: number) {
    const audio = audioRef.current
    if (!audio || duration <= 0) return
    const nextTime = ratio * duration
    audio.currentTime = nextTime
    setCurrentTime(nextTime)
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
      <audio
        ref={audioRef}
        src={src}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setMetaDuration(e.currentTarget.duration)
          }
        }}
        onEnded={() => {
          setIsPlaying(false)
          setCurrentTime(0)
        }}
      />

      <WaveformCanvas
        peaks={peaks}
        currentTime={currentTime}
        duration={duration}
        isDecoding={isDecoding}
        onSeek={handleSeek}
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <PlayButton
          isPlaying={isPlaying}
          disabled={isDecoding}
          variant="outline"
          size="sm"
          onClick={togglePlay}
        />
        <span className="font-mono text-xs tabular-nums text-neutral-600">
          {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
        </span>
      </div>
    </div>
  )
}
