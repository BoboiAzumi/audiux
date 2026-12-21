import { useRef, useState } from 'react'
import { decodeFile } from '../utils/audio'
import type { WorkerResponse } from '../workers/separator.worker'
import { useWavPreview } from './use-wav-preview'
import type { StemTrackData } from './use-wav-preview'

export type SeparationStage = 'idle' | 'waiting-model' | 'decoding' | 'separating' | 'done' | 'error'

export interface SeparationResult {
  vocals: StemTrackData
  music: StemTrackData
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0))
  })
}

export function useAudioSeparator(
  getWorker: () => Promise<Worker>,
  isModelReady: boolean,
) {
  const runIdRef = useRef(0)
  const { createStemPreview, clearPreviews } = useWavPreview()
  const [stage, setStage] = useState<SeparationStage>('idle')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState<SeparationResult | null>(null)

  function reset() {
    runIdRef.current += 1
    clearPreviews()
    setStage('idle')
    setProgress(0)
    setError('')
    setResult(null)
  }

  async function separateAudio(file: File) {
    const runId = runIdRef.current + 1
    runIdRef.current = runId
    clearPreviews()
    setResult(null)
    setError('')
    setProgress(0)

    try {
      if (!isModelReady) {
        setStage('waiting-model')
        await nextFrame()
      }
      const worker = await getWorker()
      if (runIdRef.current !== runId) return

      setStage('decoding')
      await nextFrame()
      const [left, right] = await decodeFile(file)
      if (runIdRef.current !== runId) return

      const rightCopy = left.buffer === right.buffer ? right.slice() : right

      setStage('separating')
      await nextFrame()
      const out = await new Promise<{
        vocals: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>]
        music: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>]
      }>((resolve, reject) => {
        const handleMessage = (event: MessageEvent<WorkerResponse>) => {
          const msg = event.data
          if (msg.type === 'progress' && msg.id === runId) {
            if (runIdRef.current === runId) setProgress(msg.value)
          } else if (msg.type === 'done' && msg.id === runId) {
            worker.removeEventListener('message', handleMessage)
            resolve({ vocals: msg.vocals, music: msg.music })
          } else if (msg.type === 'error' && msg.id === runId) {
            worker.removeEventListener('message', handleMessage)
            reject(new Error(msg.message))
          }
        }

        worker.addEventListener('message', handleMessage)
        worker.postMessage(
          { type: 'separate', id: runId, left, right: rightCopy },
          [left.buffer, rightCopy.buffer],
        )
      })
      if (runIdRef.current !== runId) return

      const baseName = file.name.replace(/\.[^/.]+$/, '').trim() || 'audio'
      const vocals = createStemPreview('vocals', 'Vokal', `${baseName}-vocals.wav`, [out.vocals[0], out.vocals[1]])
      const music = createStemPreview('music', 'Musik', `${baseName}-music.wav`, [out.music[0], out.music[1]])

      setProgress(100)
      setResult({ vocals, music })
      setStage('done')
    } catch (err) {
      if (runIdRef.current !== runId) return
      const msg = err instanceof Error && err.message ? `Gagal memproses audio: ${err.message}` : 'Gagal memisahkan audio.'
      setError(msg)
      setStage('error')
    }
  }

  const isProcessing = stage === 'waiting-model' || stage === 'decoding' || stage === 'separating'

  return { stage, progress, error, result, isProcessing, separateAudio, reset }
}
