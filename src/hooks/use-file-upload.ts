import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'

function isValidAudioFile(file: File): boolean {
  if (file.type.startsWith('audio/')) return true
  return /\.(mp3|wav|flac|ogg|m4a|aac|webm)$/i.test(file.name)
}

export function useFileUpload(disabled: boolean, onResetResult: () => void) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState('')

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function selectFile(file: File | undefined) {
    if (!file || disabled) return
    if (!isValidAudioFile(file)) {
      setFileError('Pilih file audio yang valid (MP3, WAV, FLAC, OGG, atau M4A).')
      return
    }
    onResetResult()
    setFileError('')
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function clearFile() {
    if (disabled) return
    onResetResult()
    setSelectedFile(null)
    setPreviewUrl('')
    setFileError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  function openFilePicker() {
    if (!disabled) inputRef.current?.click()
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0])
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    if (!disabled) setIsDragging(true)
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    selectFile(event.dataTransfer.files?.[0])
  }

  return {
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
  }
}
