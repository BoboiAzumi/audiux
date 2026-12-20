import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'

interface WaveformCanvasProps {
  peaks: number[]
  currentTime: number
  duration: number
  isDecoding: boolean
  isMuted?: boolean
  onSeek: (ratio: number) => void
}

export function WaveformCanvas({
  peaks,
  currentTime,
  duration,
  isDecoding,
  isMuted = false,
  onSeek,
}: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const midY = height / 2

    ctx.clearRect(0, 0, width, height)

    ctx.strokeStyle = '#efefef'
    ctx.lineWidth = 1
    for (let i = 1; i < 8; i++) {
      const x = Math.round((width / 8) * i) + 0.5
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    ctx.strokeStyle = '#e5e5e5'
    ctx.beginPath()
    ctx.moveTo(0, midY)
    ctx.lineTo(width, midY)
    ctx.stroke()

    if (peaks.length === 0) return

    const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0
    const progressX = progress * width
    const slotWidth = width / peaks.length
    const barWidth = Math.max(2, slotWidth * 0.65)
    const maxHalf = height * 0.42
    const activeColor = isMuted ? '#a3a3a3' : '#171717'
    const idleColor = isMuted ? '#d4d4d4' : '#a3a3a3'

    for (let i = 0; i < peaks.length; i++) {
      const x = i * slotWidth + (slotWidth - barWidth) / 2
      const half = Math.max(1.5, peaks[i] * maxHalf)
      ctx.fillStyle = x <= progressX ? activeColor : idleColor
      ctx.fillRect(x, midY - half, barWidth, half * 2)
    }

    const headX = Math.min(width - 1, Math.max(1, progressX))
    ctx.fillStyle = activeColor
    ctx.fillRect(headX - 1, 0, 2, height)
  }, [peaks, currentTime, duration, isMuted])

  function handleClick(event: MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas || duration <= 0) return
    const rect = canvas.getBoundingClientRect()
    const ratio = (event.clientX - rect.left) / rect.width
    onSeek(Math.min(1, Math.max(0, ratio)))
  }

  return (
    <div className="overflow-hidden rounded-md border border-neutral-200 bg-white">
      {isDecoding ? (
        <div className="flex h-24 items-center justify-center text-xs text-neutral-500">
          Memuat sinyal audio...
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          width={720}
          height={96}
          onClick={handleClick}
          className="block h-24 w-full cursor-pointer"
        />
      )}
    </div>
  )
}
