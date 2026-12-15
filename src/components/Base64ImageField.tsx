'use client'

import { useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import { useId, useState } from 'react'

const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const MAX_DIMENSION = 1600
const WEBP_QUALITY = 0.82
const JPEG_QUALITY = 0.85
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

async function encodeImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
    const alreadyCompact = scale === 1 && file.type === 'image/webp' && file.size < 400 * 1024
    if (alreadyCompact) return blobToDataURL(file)

    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    if (!context) return blobToDataURL(file)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    let blob = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY)
    if (blob && blob.type !== 'image/webp') {
      blob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY)
    }
    return blob ? blobToDataURL(blob) : blobToDataURL(file)
  } finally {
    bitmap.close()
  }
}

export const Base64ImageField: TextFieldClientComponent = ({ path, field }) => {
  const { value, setValue } = useField<string>({ path })
  const inputId = useId()
  const [error, setError] = useState<string | null>(null)
  const imageValue = typeof value === 'string' ? value : ''

  const handleFile = async (file: File | undefined): Promise<void> => {
    setError(null)
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Formats acceptés : JPEG, PNG, WebP et GIF.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('La taille maximale est de 4 Mo par image.')
      return
    }
    try {
      setValue(await encodeImage(file))
    } catch {
      setError('Impossible de lire ce fichier.')
    }
  }

  return (
    <div className="base64-image-field">
      <label htmlFor={inputId}>{typeof field.label === 'string' ? field.label : path}</label>
      <input id={inputId} type="file" accept={ACCEPTED_TYPES.join(',')} onChange={(event) => void handleFile(event.currentTarget.files?.[0])} />
      {imageValue ? (
        <div className="base64-image-preview">
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL preview cannot use next/image */}
          <img src={imageValue} alt="Aperçu de l’image sélectionnée" />
          <button type="button" onClick={() => setValue('')}>Supprimer l’image</button>
        </div>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
      <small>L’image est redimensionnée (max 1600 px, WebP) puis encodée en Base64.</small>
    </div>
  )
}
