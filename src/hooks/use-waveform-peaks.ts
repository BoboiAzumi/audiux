import { useEffect, useState } from 'react'

const BAR_COUNT = 160

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function extractPeaks(audioBuffer: AudioBuffer): number[] {
  const data = audioBuffer.getChannelData(0)
  const blockSize = Math.max(1, Math.floor(data.length / BAR_COUNT))
  const peaks: number[] = []
  let maxPeak = 0

  for (let i = 0; i < BAR_COUNT; i++) {
    const start = i * blockSize
    const end = Math.min(data.length, start + blockSize)
    let peak = 0

    for (let j = start; j < end; j++) {
      const value = Math.abs(data[j])
      if (value > peak) peak = value
    }

    peaks.push(peak)
    if (peak > maxPeak) maxPeak = peak
  }

  if (maxPeak === 0) return peaks
  return peaks.map((peak) => peak / maxPeak)
}

export function useWaveformPeaks(file: File | null) {
  const [peaks, setPeaks] = useState<number[]>([])
  const [duration, setDuration] = useState(0)
  const [loadedFile, setLoadedFile] = useState<File | null>(null)

  useEffect(() => {
    if (!file) return
    let isCancelled = false
    const audioContext = new AudioContext()

    file
      .arrayBuffer()
      .then((buffer) => audioContext.decodeAudioData(buffer))
      .then((decoded) => {
        if (isCancelled) return
        setPeaks(extractPeaks(decoded))
        setDuration(decoded.duration)
        setLoadedFile(file)
      })
      .catch(() => {
        if (isCancelled) return
        setPeaks(Array.from({ length: BAR_COUNT }, () => 0.15))
        setLoadedFile(file)
      })

    return () => {
      isCancelled = true
      void audioContext.close()
    }
  }, [file])

  const isDecoding = file !== null && loadedFile !== file

  return { peaks, duration, isDecoding }
}
