import { useEffect, useState, useSyncExternalStore } from 'react'
import type * as ort from 'onnxruntime-web'
import { createSession } from '../libs/onnx'
import { MODEL_URL } from '../utils/constants'
import { loadModelBytes } from './model-cache'

export type ModelStage = 'downloading' | 'initializing' | 'ready' | 'error'

export interface ModelStatus {
  stage: ModelStage
  loaded: number
  total: number
  fromCache: boolean
}

let status: ModelStatus = {
  stage: 'downloading',
  loaded: 0,
  total: 0,
  fromCache: false,
}
let sessionPromise: Promise<ort.InferenceSession> | null = null
const listeners = new Set<() => void>()

function setStatus(next: Partial<ModelStatus>) {
  status = { ...status, ...next }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getStatus() {
  return status
}

function loadModelSession(): Promise<ort.InferenceSession> {
  if (!sessionPromise) {
    setStatus({ stage: 'downloading', loaded: 0, total: 0, fromCache: false })
    sessionPromise = loadModelBytes(MODEL_URL, setStatus)
      .then((bytes) => {
        setStatus({ stage: 'initializing' })
        return createSession(bytes)
      })
      .then((session) => {
        setStatus({ stage: 'ready' })
        return session
      })
      .catch((err) => {
        sessionPromise = null
        setStatus({ stage: 'error' })
        throw err
      })
  }
  return sessionPromise
}

export function useOnnxModel() {
  const modelStatus = useSyncExternalStore(subscribe, getStatus)
  const [modelError, setModelError] = useState('')

  useEffect(() => {
    let isMounted = true

    loadModelSession().catch((err) => {
      if (!isMounted) return
      const message =
        err instanceof Error && err.message
          ? `Gagal memuat model: ${err.message}`
          : 'Gagal memuat model pemisah audio.'
      setModelError(message)
    })

    return () => {
      isMounted = false
    }
  }, [])

  function getSession(): Promise<ort.InferenceSession> {
    setModelError('')
    return loadModelSession()
  }

  return {
    isModelReady: modelStatus.stage === 'ready',
    modelError,
    modelStatus,
    getSession,
  }
}
