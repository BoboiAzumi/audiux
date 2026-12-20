import { useEffect, useRef } from 'react'
import { SR } from '../utils/constants'

export interface StemTrackData {
  id: 'vocals' | 'music'
  title: string
  file: File
  url: string
  channels: [Float32Array, Float32Array]
}

function buildWavFile(
  fileName: string,
  [left, right]: [Float32Array, Float32Array],
): File {
  const length = left.length
  let peak = 1

  for (let i = 0; i < length; i++) {
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]))
  }

  const buffer = new ArrayBuffer(44 + length * 4)
  const view = new DataView(buffer)
  const writeText = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(offset + i, text.charCodeAt(i))
    }
  }

  writeText(0, 'RIFF')
  view.setUint32(4, 36 + length * 4, true)
  writeText(8, 'WAVE')
  writeText(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 2, true)
  view.setUint32(24, SR, true)
  view.setUint32(28, SR * 4, true)
  view.setUint16(32, 4, true)
  view.setUint16(34, 16, true)
  writeText(36, 'data')
  view.setUint32(40, length * 4, true)

  let offset = 44
  for (let i = 0; i < length; i++) {
    const leftVal = Math.max(-1, Math.min(1, left[i] / peak))
    const rightVal = Math.max(-1, Math.min(1, right[i] / peak))
    view.setInt16(offset, Math.round(leftVal * 32767), true)
    offset += 2
    view.setInt16(offset, Math.round(rightVal * 32767), true)
    offset += 2
  }

  return new File([buffer], fileName, { type: 'audio/wav' })
}

export function useWavPreview() {
  const urlsRef = useRef<string[]>([])

  function clearPreviews() {
    for (const url of urlsRef.current) {
      URL.revokeObjectURL(url)
    }
    urlsRef.current = []
  }

  useEffect(() => {
    return () => {
      for (const url of urlsRef.current) {
        URL.revokeObjectURL(url)
      }
      urlsRef.current = []
    }
  }, [])

  function createStemPreview(
    id: 'vocals' | 'music',
    title: string,
    fileName: string,
    channels: [Float32Array, Float32Array],
  ): StemTrackData {
    const file = buildWavFile(fileName, channels)
    const url = URL.createObjectURL(file)
    urlsRef.current.push(url)
    return { id, title, file, url, channels }
  }

  return { createStemPreview, clearPreviews }
}
