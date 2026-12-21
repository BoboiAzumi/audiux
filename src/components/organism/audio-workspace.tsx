import { useAudioSeparator } from '../../hooks/use-audio-separator'
import { useOnnxModel } from '../../hooks/use-onnx-model'
import { ModelDownloadStatus } from '../molecules/model-download-status'
import { SpecRecommendation } from '../molecules/spec-recommendation'
import { AudioUploadCard } from './audio-upload-card'
import { SeparatedResultCard } from './separated-result-card'

export function AudioWorkspace() {
  const { isModelReady, modelError, modelStatus, getWorker } = useOnnxModel()
  const {
    stage,
    progress,
    error,
    result,
    isProcessing,
    separateAudio,
    reset,
  } = useAudioSeparator(getWorker, isModelReady)

  if (result) {
    return <SeparatedResultCard result={result} onUploadAgain={reset} />
  }

  return (
    <>
      <SpecRecommendation />
      <ModelDownloadStatus status={modelStatus} />
      <AudioUploadCard
        stage={stage}
        progress={progress}
        isProcessing={isProcessing}
        errorMessage={error || modelError}
        onProcess={(file) => void separateAudio(file)}
        onResetError={reset}
      />
    </>
  )
}
