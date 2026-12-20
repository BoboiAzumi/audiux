import type { SeparationResult } from '../../hooks/use-audio-separator'
import { useStemPlayer } from '../../hooks/use-stem-player'
import { formatAudioTime } from '../../hooks/use-waveform-peaks'
import { downloadWav } from '../../utils/audio'
import { PlayButton } from '../atoms/play-button'
import { StemTrackItem } from '../molecules/stem-track-item'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'

interface SeparatedResultCardProps {
  result: SeparationResult
  onUploadAgain: () => void
}

export function SeparatedResultCard({ result, onUploadAgain }: SeparatedResultCardProps) {
  const {
    vocalsRef,
    musicRef,
    isVocalChecked,
    isMusicChecked,
    isPlaying,
    currentTime,
    duration,
    setIsVocalChecked,
    setIsMusicChecked,
    togglePlay,
    stopPlayback,
    seekTo,
    handleMetadataLoaded,
    handleEnded,
  } = useStemPlayer()

  function handleUploadAgainClick() {
    stopPlayback()
    onUploadAgain()
  }

  const isPlayDisabled = !isPlaying && !isVocalChecked && !isMusicChecked

  return (
    <Card className="w-full shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Hasil Pemisahan</CardTitle>
          <span className="font-mono text-xs tabular-nums text-neutral-600">
            {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
          </span>
        </div>
        <CardDescription>
          Centang trek yang ingin diputar bersamaan atau salah satu.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <audio
          ref={vocalsRef}
          src={result.vocals.url}
          onLoadedMetadata={(e) => handleMetadataLoaded(e.currentTarget.duration)}
          onEnded={handleEnded}
        />
        <audio ref={musicRef} src={result.music.url} />

        <StemTrackItem
          title={result.vocals.title}
          file={result.vocals.file}
          checked={isVocalChecked}
          currentTime={currentTime}
          duration={duration}
          onCheckedChange={setIsVocalChecked}
          onSeek={seekTo}
          onDownload={() => downloadWav(result.vocals.file.name, result.vocals.channels)}
        />

        <StemTrackItem
          title={result.music.title}
          file={result.music.file}
          checked={isMusicChecked}
          currentTime={currentTime}
          duration={duration}
          onCheckedChange={setIsMusicChecked}
          onSeek={seekTo}
          onDownload={() => downloadWav(result.music.file.name, result.music.channels)}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <PlayButton isPlaying={isPlaying} disabled={isPlayDisabled} onClick={togglePlay} />
          <Button type="button" variant="outline" onClick={handleUploadAgainClick}>
            Upload Kembali
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
