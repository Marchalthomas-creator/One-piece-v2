export type AssetKind = 'video' | 'image' | 'audio'

export interface MediaAsset {
  id: string
  kind: AssetKind
  name: string
  url: string
  duration: number // seconds; images use a nominal default
  width?: number
  height?: number
}

export type TrackKind = 'main' | 'music' | 'voiceover' | 'text'

interface ClipBase {
  id: string
  trackId: string
  start: number // position on the timeline, seconds
  duration: number // seconds
}

export interface MediaClip extends ClipBase {
  kind: 'video' | 'image' | 'audio' | 'voiceover'
  assetId: string
  /** offset into the source asset where playback starts (video/audio only) */
  inPoint: number
  volume: number // 0..1
  muted: boolean
}

export interface TextClip extends ClipBase {
  kind: 'text'
  text: string
  color: string
  fontSize: number
  x: number // 0..1, relative to canvas width
  y: number // 0..1, relative to canvas height
  fade: boolean
}

export type Clip = MediaClip | TextClip

export interface Track {
  id: string
  kind: TrackKind
  name: string
  clips: Clip[]
}

export interface Project {
  id: string
  name: string
  width: number
  height: number
  tracks: Track[]
  assets: MediaAsset[]
}

export const TRACK_IDS: Record<TrackKind, string> = {
  main: 'track-main',
  music: 'track-music',
  voiceover: 'track-voiceover',
  text: 'track-text',
}

export function isMediaClip(clip: Clip): clip is MediaClip {
  return clip.kind !== 'text'
}

export function isTextClip(clip: Clip): clip is TextClip {
  return clip.kind === 'text'
}

export function projectDuration(project: Project): number {
  let max = 0
  for (const track of project.tracks) {
    for (const clip of track.clips) {
      max = Math.max(max, clip.start + clip.duration)
    }
  }
  return max
}

export function trackEnd(track: Track): number {
  let max = 0
  for (const clip of track.clips) {
    max = Math.max(max, clip.start + clip.duration)
  }
  return max
}
