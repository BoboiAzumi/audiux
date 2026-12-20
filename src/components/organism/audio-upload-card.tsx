import type { SeparationStage } from '../../hooks/use-audio-separator'
import { useFileUpload } from '../../hooks/use-file-upload'
import { AudioWaveformPlayer } from '../molecules/audio-waveform-player'
import { SelectedFileCard } from '../molecules/selected-file-card'
import { SeparationProgress } from '../molecules/separation-progress'
import { UploadActions } from '../molecules/upload-actions'
import { UploadDropzone } from '../molecules/upload-dropzone'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'

interface AudioUploadCardProps {
  stage: SeparationStage
  progress: number
  isProcessing: boolean
  errorMessage: string
  onProcess: (file: File) => void
  onResetError: () => void
}

export function AudioUploadCard({
  stage,
  progress,
  isProcessing,
  errorMessage,
  onProcess,
  onResetError,
}: AudioUploadCardProps) {
  const {
    inputRef,
    selectedFile,
    previewUrl,
    isDragging,
    fileError,
    clearFile,
    openFilePicker,
    handleInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  } = useFileUpload(isProcessing, onResetError)

  const activeError = fileError || errorMessage

  function handleProcessClick() {
    if (!selectedFile || isProcessing) return
    document.querySelectorAll('audio').forEach((el) => el.pause())
    onProcess(selectedFile)
  }

  return (
    <Card className="w-full shadow-sm">
      <CardHeader>
        <CardTitle>Unggah Audio</CardTitle>
        <CardDescription>
          Pilih atau seret file audio untuk memisahkan trek vokal dan musik.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <input ref={inputRef} type="file" accept="audio/*" onChange={handleInputChange} className="hidden" />
        {!selectedFile ? (
          <UploadDropzone
            isDragging={isDragging}
            onBrowse={openFilePicker}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          />
        ) : (
          <div className="space-y-4">
            <SelectedFileCard file={selectedFile} disabled={isProcessing} onRemove={clearFile} />
            {previewUrl && (
              <AudioWaveformPlayer
                key={`${selectedFile.name}-${selectedFile.lastModified}`}
                file={selectedFile}
                src={previewUrl}
              />
            )}
            {isProcessing && <SeparationProgress stage={stage} progress={progress} />}
            <UploadActions isProcessing={isProcessing} onChangeFile={openFilePicker} onProcess={handleProcessClick} />
          </div>
        )}
        {activeError && (
          <p className="mt-3 rounded-md border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs text-neutral-800">
            {activeError}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
