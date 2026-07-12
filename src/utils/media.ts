import type { AssetKind, MediaAsset } from '../types'

const DEFAULT_IMAGE_DURATION = 4

export function assetKindFromFile(file: File): AssetKind | null {
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('audio/')) return 'audio'
  return null
}

export function loadAsset(id: string, file: File): Promise<MediaAsset> {
  const kind = assetKindFromFile(file)
  if (!kind) return Promise.reject(new Error(`Type de fichier non supporté: ${file.type}`))
  const url = URL.createObjectURL(file)

  if (kind === 'image') {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () =>
        resolve({
          id,
          kind,
          name: file.name,
          url,
          duration: DEFAULT_IMAGE_DURATION,
          width: img.naturalWidth,
          height: img.naturalHeight,
        })
      img.onerror = () => reject(new Error('Image illisible'))
      img.src = url
    })
  }

  const el = document.createElement(kind === 'video' ? 'video' : 'audio') as
    | HTMLVideoElement
    | HTMLAudioElement
  return new Promise((resolve, reject) => {
    el.preload = 'metadata'
    el.onloadedmetadata = () => {
      resolve({
        id,
        kind,
        name: file.name,
        url,
        duration: el.duration || 0,
        width: kind === 'video' ? (el as HTMLVideoElement).videoWidth : undefined,
        height: kind === 'video' ? (el as HTMLVideoElement).videoHeight : undefined,
      })
    }
    el.onerror = () => reject(new Error('Média illisible'))
    el.src = url
  })
}
