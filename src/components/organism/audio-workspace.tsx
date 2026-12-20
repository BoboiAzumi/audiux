import { useAudioSeparator } from '../../hooks/use-audio-separator'
import { useOnnxModel } from '../../hooks/use-onnx-model'
import { AudioUploadCard } from './audio-upload-card'
import { SeparatedResultCard } from './separated-result-card'

export function AudioWorkspace() {
  const { isModelReady, modelError, getSession } = useOnnxModel()
  const {
    stage,
    progress,
    error,
    result,
    isProcessing,
    separateAudio,
    reset,
  } = useAudioSeparator(getSession, isModelReady)

  if (result) {
    return <SeparatedResultCard result={result} onUploadAgain={reset} />
  }

  return (
    <AudioUploadCard
      stage={stage}
      progress={progress}
      isProcessing={isProcessing}
      errorMessage={error || modelError}
      onProcess={(file) => void separateAudio(file)}
      onResetError={reset}
    />
  )
}
