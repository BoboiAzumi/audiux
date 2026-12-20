import { Button } from '../ui/button'

interface UploadActionsProps {
  isProcessing: boolean
  onChangeFile: () => void
  onProcess: () => void
}

export function UploadActions({
  isProcessing,
  onChangeFile,
  onProcess,
}: UploadActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
      <Button
        type="button"
        variant="outline"
        disabled={isProcessing}
        onClick={onChangeFile}
      >
        Ganti File
      </Button>
      <Button type="button" disabled={isProcessing} onClick={onProcess}>
        {isProcessing ? 'Memproses...' : 'Pisahkan Vokal & Musik'}
      </Button>
    </div>
  )
}
