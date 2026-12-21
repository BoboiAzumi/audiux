import { useEffect, useState, useSyncExternalStore } from 'react'
import { MODEL_URL } from '../utils/constants'
import { loadModelBytes } from './model-cache'
import type { WorkerResponse } from '../workers/separator.worker'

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
let workerPromise: Promise<Worker> | null = null;
let workerInstance: Worker | null = null;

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

function loadModelWorker(): Promise<Worker> {
  if (!workerPromise) {
    setStatus({ stage: 'downloading', loaded: 0, total: 0, fromCache: false })
    workerPromise = loadModelBytes(MODEL_URL, setStatus)
      .then((bytes) => {
        setStatus({ stage: 'initializing' })
        if (!workerInstance) {
          workerInstance = new Worker(
            new URL('../workers/separator.worker.ts', import.meta.url),
            { type: "module" }
          );
        }

        const worker = workerInstance;
        return new Promise<Worker>((resolve, reject) => {
          const cleanup = () => {
            worker.removeEventListener('message', handleMessage)
            worker.removeEventListener('error', handleError)
            worker.removeEventListener('messageerror', handleMessageError)
          }

          const handleMessage = (event: MessageEvent<WorkerResponse>) => {
            if (event.data.type === "init-done") {
              cleanup()
              setStatus({ stage: 'ready' })
              resolve(worker);
            } else if (event.data.type === 'init-error') {
              cleanup()
              reject(new Error(event.data.message))
            }
          }

          const handleError = (event: ErrorEvent) => {
            cleanup()
            workerInstance?.terminate()
            workerInstance = null
            reject(new Error(event.message || 'Worker gagal dimuat'))
          }

          const handleMessageError = () => {
            cleanup()
            reject(new Error('Gagal menerima pesan dari worker'))
          }

          worker.addEventListener('message', handleMessage);
          worker.addEventListener('error', handleError);
          worker.addEventListener('messageerror', handleMessageError);
          worker.postMessage({ type: 'init', modelBytes: bytes }, [bytes.buffer])
        });
      })
      .catch((err) => {
        workerPromise = null
        setStatus({ stage: 'error' })
        throw err
      })
  }
  return workerPromise
}

export function useOnnxModel() {
  const modelStatus = useSyncExternalStore(subscribe, getStatus)
  const [modelError, setModelError] = useState('')

  useEffect(() => {
    let isMounted = true

    loadModelWorker().catch((err) => {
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

  function getWorker(): Promise<Worker> {
    setModelError('')
    return loadModelWorker()
  }

  return {
    isModelReady: modelStatus.stage === 'ready',
    modelError,
    modelStatus,
    getWorker,
  }
}
