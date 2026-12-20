import type { ModelStatus } from '../../hooks/use-onnx-model'
import { Progress } from '../ui/progress'

interface ModelDownloadStatusProps {
  status: ModelStatus
}

function toMegabytes(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1)
}

function getTitle(status: ModelStatus): string {
  if (status.stage === 'initializing') return 'Menyiapkan model di browser...'
  if (status.fromCache) return 'Memuat model dari cache browser...'
  return 'Mengunduh model pemisah audio...'
}

export function ModelDownloadStatus({ status }: ModelDownloadStatusProps) {
  if (status.stage === 'ready' || status.stage === 'error') return null

  const hasTotal = status.total > 0
  const percent = hasTotal ? Math.round((status.loaded / status.total) * 100) : 0
  const isDownloading = status.stage === 'downloading'
  const barValue = isDownloading ? percent : 100

  return (
    <div className="mb-4 space-y-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-neutral-900">{getTitle(status)}</p>
        {isDownloading && hasTotal && (
          <span className="font-mono text-xs tabular-nums text-neutral-600">
            {percent}%
          </span>
        )}
      </div>

      <Progress value={barValue} />

      <p className="text-xs text-neutral-500">
        {isDownloading
          ? `${toMegabytes(status.loaded)} MB${hasTotal ? ` / ${toMegabytes(status.total)} MB` : ''} diunduh. Model hanya diunduh sekali dan disimpan di browser.`
          : 'Proses ini hanya berjalan di perangkat Anda dan bisa memakan waktu beberapa saat.'}
      </p>
    </div>
  )
}
