const CACHE_NAME = 'audiux-model-v1'
const MIN_MODEL_BYTES = 1024 * 1024

export interface DownloadProgress {
  loaded: number
  total: number
  fromCache: boolean
}

type ProgressHandler = (progress: DownloadProgress) => void

async function readBlobWithProgress(
  response: Response,
  onProgress: ProgressHandler,
): Promise<Blob> {
  const total = Number(response.headers.get('content-length')) || 0

  if (!response.body) {
    const blob = await response.blob()
    onProgress({ loaded: blob.size, total: blob.size, fromCache: false })
    return blob
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array<ArrayBuffer>[] = []
  let loaded = 0

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value as Uint8Array<ArrayBuffer>)
    loaded += value.length
    onProgress({ loaded, total, fromCache: false })
  }

  return new Blob(chunks)
}

export async function loadModelBytes(
  url: string,
  onProgress: ProgressHandler,
): Promise<Uint8Array<ArrayBuffer>> {
  const cache = 'caches' in globalThis ? await caches.open(CACHE_NAME) : null

  const cached = await cache?.match(url)
  if (cached) {
    const bytes = new Uint8Array(await cached.arrayBuffer())
    if (bytes.length >= MIN_MODEL_BYTES) {
      onProgress({ loaded: bytes.length, total: bytes.length, fromCache: true })
      return bytes
    }
    await cache?.delete(url)
  }

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Model gagal diunduh (HTTP ${response.status})`)
  }

  const blob = await readBlobWithProgress(response, onProgress)
  if (blob.size < MIN_MODEL_BYTES) {
    throw new Error('File model tidak valid atau belum lengkap')
  }

  await cache?.put(url, new Response(blob)).catch(() => undefined)
  return new Uint8Array(await blob.arrayBuffer())
}
