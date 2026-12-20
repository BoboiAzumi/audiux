import { useEffect, useState } from 'react'
import type * as ort from 'onnxruntime-web'
import { createSession } from '../libs/onnx'

let sharedSessionPromise: Promise<ort.InferenceSession> | null = null

function loadModelSession(): Promise<ort.InferenceSession> {
  if (!sharedSessionPromise) {
    sharedSessionPromise = createSession().catch((err) => {
      sharedSessionPromise = null
      throw err
    })
  }
  return sharedSessionPromise
}

export function useOnnxModel() {
  const [isModelReady, setIsModelReady] = useState(false)
  const [modelError, setModelError] = useState('')

  useEffect(() => {
    let isMounted = true

    loadModelSession()
      .then(() => {
        if (isMounted) {
          setIsModelReady(true)
          setModelError('')
        }
      })
      .catch((err) => {
        if (isMounted) {
          const message =
            err instanceof Error && err.message
              ? `Gagal memuat model: ${err.message}`
              : 'Gagal memuat model pemisah audio.'
          setModelError(message)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  function getSession(): Promise<ort.InferenceSession> {
    setModelError('')
    return loadModelSession().then((session) => {
      setIsModelReady(true)
      return session
    })
  }

  return {
    isModelReady,
    modelError,
    getSession,
  }
}
