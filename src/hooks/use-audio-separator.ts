import { useRef, useState } from 'react'
import type * as ort from 'onnxruntime-web'
import { decodeFile } from '../utils/audio'
import { separate } from '../utils/separate'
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
  getSession: () => Promise<ort.InferenceSession>,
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
      const session = await getSession()
      if (runIdRef.current !== runId) return

      setStage('decoding')
      await nextFrame()
      const [left, right] = await decodeFile(file)
      if (runIdRef.current !== runId) return

      setStage('separating')
      await nextFrame()
      const out = await separate(session, [left, right], (val: number) => {
        if (runIdRef.current === runId) setProgress(val)
        return val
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
