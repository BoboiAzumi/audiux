import { useEffect, useRef, useState } from 'react'

export function useStemPlayer() {
  const vocalsRef = useRef<HTMLAudioElement>(null)
  const musicRef = useRef<HTMLAudioElement>(null)
  const [isVocalChecked, setIsVocalChecked] = useState(true)
  const [isMusicChecked, setIsMusicChecked] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    if (vocalsRef.current) vocalsRef.current.volume = isVocalChecked ? 1 : 0
    if (musicRef.current) musicRef.current.volume = isMusicChecked ? 1 : 0
  }, [isVocalChecked, isMusicChecked])

  useEffect(() => {
    if (!isPlaying) return
    let frameId = 0
    function updateTime() {
      if (vocalsRef.current) setCurrentTime(vocalsRef.current.currentTime)
      frameId = requestAnimationFrame(updateTime)
    }
    frameId = requestAnimationFrame(updateTime)
    return () => cancelAnimationFrame(frameId)
  }, [isPlaying])

  function stopPlayback() {
    vocalsRef.current?.pause()
    musicRef.current?.pause()
    setIsPlaying(false)
  }

  function togglePlay() {
    const vocals = vocalsRef.current
    const music = musicRef.current
    if (!vocals || !music) return
    if (isPlaying) {
      stopPlayback()
      return
    }
    vocals.volume = isVocalChecked ? 1 : 0
    music.volume = isMusicChecked ? 1 : 0
    music.currentTime = vocals.currentTime
    void vocals.play()
    void music.play()
    setIsPlaying(true)
  }

  function seekTo(ratio: number) {
    const vocals = vocalsRef.current
    const music = musicRef.current
    if (!vocals || !music || duration <= 0) return
    const nextTime = ratio * duration
    vocals.currentTime = nextTime
    music.currentTime = nextTime
    setCurrentTime(nextTime)
  }

  function handleMetadataLoaded(nextDuration: number) {
    if (Number.isFinite(nextDuration) && nextDuration > 0) setDuration(nextDuration)
  }

  function handleEnded() {
    stopPlayback()
    if (vocalsRef.current) vocalsRef.current.currentTime = 0
    if (musicRef.current) musicRef.current.currentTime = 0
    setCurrentTime(0)
  }

  return {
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
  }
}
