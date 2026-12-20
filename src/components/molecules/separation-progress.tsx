import type { SeparationStage } from '../../hooks/use-audio-separator'
import { Progress } from '../ui/progress'

interface SeparationProgressProps {
  stage: SeparationStage
  progress: number
}

function getStageText(stage: SeparationStage): string {
  if (stage === 'waiting-model') return 'Menyiapkan model pemisah audio...'
  if (stage === 'decoding') return 'Membaca sinyal audio...'
  if (stage === 'separating') return 'Memisahkan vokal dan musik...'
  return 'Memproses audio...'
}

export function SeparationProgress({
  stage,
  progress,
}: SeparationProgressProps) {
  const currentProgress = stage === 'separating' ? progress : 0

  return (
    <div className="space-y-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-neutral-900">
          {getStageText(stage)}
        </p>
        <span className="font-mono text-xs tabular-nums text-neutral-600">
          {currentProgress}%
        </span>
      </div>

      <Progress value={currentProgress} />

      <p className="text-xs text-neutral-500">
        Proses berjalan di browser Anda. Mohon tunggu hingga selesai.
      </p>
    </div>
  )
}
