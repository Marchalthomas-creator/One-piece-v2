import { useEffect, useRef, type RefObject } from 'react'
import { useProject } from '../state/store'
import { usePlayback } from '../state/playback'
import { audioEngine } from '../audio/AudioEngine'
import type { MediaClip, TextClip, TrackKind } from '../types'

interface Props {
  canvasRef: RefObject<HTMLCanvasElement | null>
}

function findActiveMediaClip(clips: MediaClip[], t: number): MediaClip | undefined {
  return clips.find((c) => t >= c.start && t < c.start + c.duration)
}

export default function PreviewPlayer({ canvasRef }: Props) {
  const { project } = useProject()
  const { currentTime, isPlaying } = usePlayback()
  const hiddenRef = useRef<HTMLDivElement>(null)
  const videoEls = useRef(new Map<string, HTMLVideoElement>())
  const audioEls = useRef(new Map<string, HTMLAudioElement>())
  const imageEls = useRef(new Map<string, HTMLImageElement>())
  const activeIds = useRef(new Set<string>())

  function getVideoEl(assetId: string, url: string, trackKind: TrackKind): HTMLVideoElement {
    let el = videoEls.current.get(assetId)
    if (!el) {
      el = document.createElement('video')
      el.src = url
      el.preload = 'auto'
      el.playsInline = true
      el.muted = false
      hiddenRef.current?.appendChild(el)
      videoEls.current.set(assetId, el)
      audioEngine.connectElement(el, trackKind)
    }
    return el
  }

  function getAudioEl(assetId: string, url: string, trackKind: TrackKind): HTMLAudioElement {
    let el = audioEls.current.get(assetId)
    if (!el) {
      el = document.createElement('audio')
      el.src = url
      el.preload = 'auto'
      hiddenRef.current?.appendChild(el)
      audioEls.current.set(assetId, el)
      audioEngine.connectElement(el, trackKind)
    }
    return el
  }

  function getImageEl(assetId: string, url: string): HTMLImageElement {
    let el = imageEls.current.get(assetId)
    if (!el) {
      el = new Image()
      el.src = url
      imageEls.current.set(assetId, el)
    }
    return el
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const usedThisFrame = new Set<string>()
    const mainTrack = project.tracks.find((t) => t.kind === 'main')
    const musicTrack = project.tracks.find((t) => t.kind === 'music')
    const voiceTrack = project.tracks.find((t) => t.kind === 'voiceover')
    const textTrack = project.tracks.find((t) => t.kind === 'text')

    // --- main video/image track ---
    const mainClip = mainTrack && findActiveMediaClip(mainTrack.clips as MediaClip[], currentTime)
    if (mainClip) {
      const asset = project.assets.find((a) => a.id === mainClip.assetId)
      if (asset?.kind === 'video') {
        const el = getVideoEl(asset.id, asset.url, 'main')
        usedThisFrame.add(asset.id)
        const desired = mainClip.inPoint + (currentTime - mainClip.start)
        el.volume = mainClip.muted ? 0 : mainClip.volume
        if (Math.abs(el.currentTime - desired) > 0.25) el.currentTime = desired
        if (isPlaying) {
          if (el.paused) el.play().catch(() => {})
        } else if (!el.paused) {
          el.pause()
        }
        ctx.drawImage(el, 0, 0, canvas.width, canvas.height)
      } else if (asset?.kind === 'image') {
        const img = getImageEl(asset.id, asset.url)
        if (img.complete) ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      }
    }

    // --- music track ---
    if (musicTrack) {
      const clip = findActiveMediaClip(musicTrack.clips as MediaClip[], currentTime)
      if (clip) {
        const asset = project.assets.find((a) => a.id === clip.assetId)
        if (asset) {
          const el = getAudioEl(asset.id, asset.url, 'music')
          usedThisFrame.add(asset.id)
          const desired = clip.inPoint + (currentTime - clip.start)
          el.volume = clip.muted ? 0 : clip.volume
          if (Math.abs(el.currentTime - desired) > 0.25) el.currentTime = desired
          if (isPlaying) {
            if (el.paused) el.play().catch(() => {})
          } else if (!el.paused) el.pause()
        }
      }
    }

    // --- voiceover track ---
    if (voiceTrack) {
      const clip = findActiveMediaClip(voiceTrack.clips as MediaClip[], currentTime)
      if (clip) {
        const asset = project.assets.find((a) => a.id === clip.assetId)
        if (asset) {
          const el = getAudioEl(asset.id, asset.url, 'voiceover')
          usedThisFrame.add(asset.id)
          const desired = clip.inPoint + (currentTime - clip.start)
          el.volume = clip.muted ? 0 : clip.volume
          if (Math.abs(el.currentTime - desired) > 0.25) el.currentTime = desired
          if (isPlaying) {
            if (el.paused) el.play().catch(() => {})
          } else if (!el.paused) el.pause()
        }
      }
    }

    // pause any media element that is no longer the active clip for its track
    for (const [id, el] of videoEls.current) {
      if (!usedThisFrame.has(id) && !el.paused) el.pause()
    }
    for (const [id, el] of audioEls.current) {
      if (!usedThisFrame.has(id) && !el.paused) el.pause()
    }
    activeIds.current = usedThisFrame

    // --- text overlays ---
    if (textTrack) {
      for (const clip of textTrack.clips as TextClip[]) {
        if (currentTime < clip.start || currentTime >= clip.start + clip.duration) continue
        let alpha = 1
        if (clip.fade) {
          const fadeDur = Math.min(0.4, clip.duration / 3)
          const rel = currentTime - clip.start
          const toEnd = clip.start + clip.duration - currentTime
          if (rel < fadeDur) alpha = rel / fadeDur
          else if (toEnd < fadeDur) alpha = toEnd / fadeDur
        }
        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
        ctx.fillStyle = clip.color
        ctx.font = `700 ${clip.fontSize}px system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.shadowColor = 'rgba(0,0,0,0.65)'
        ctx.shadowBlur = 10
        ctx.fillText(clip.text, clip.x * canvas.width, clip.y * canvas.height)
        ctx.restore()
      }
    }
  }, [project, currentTime, isPlaying, canvasRef])

  return (
    <div ref={hiddenRef} style={{ position: 'fixed', top: -9999, left: -9999, width: 2, height: 2, overflow: 'hidden' }} />
  )
}
