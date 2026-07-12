import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import { v4 as uuid } from 'uuid'
import type { Clip, MediaAsset, MediaClip, Project, Track, TrackKind } from '../types'
import { TRACK_IDS, trackEnd } from '../types'

function emptyProject(): Project {
  const tracks: Track[] = [
    { id: TRACK_IDS.main, kind: 'main', name: 'Vidéo / Photos', clips: [] },
    { id: TRACK_IDS.music, kind: 'music', name: 'Musique', clips: [] },
    { id: TRACK_IDS.voiceover, kind: 'voiceover', name: 'Voix off', clips: [] },
    { id: TRACK_IDS.text, kind: 'text', name: 'Texte', clips: [] },
  ]
  return { id: uuid(), name: 'Mon montage', width: 1280, height: 720, tracks, assets: [] }
}

type Action =
  | { type: 'ADD_ASSET'; asset: MediaAsset }
  | { type: 'ADD_MEDIA_CLIP_TO_TRACK'; trackKind: TrackKind; assetId: string; duration: number; startOverride?: number }
  | { type: 'ADD_TEXT_CLIP'; startOverride?: number }
  | { type: 'MOVE_CLIP'; clipId: string; newStart: number }
  | { type: 'TRIM_CLIP'; clipId: string; edge: 'start' | 'end'; newTime: number }
  | { type: 'SPLIT_CLIP'; clipId: string; atTime: number }
  | { type: 'DELETE_CLIP'; clipId: string }
  | { type: 'UPDATE_CLIP'; clipId: string; patch: Partial<Clip> }
  | { type: 'RENAME_PROJECT'; name: string }

function findTrackOfClip(project: Project, clipId: string): Track | undefined {
  return project.tracks.find((t) => t.clips.some((c) => c.id === clipId))
}

function reducer(project: Project, action: Action): Project {
  switch (action.type) {
    case 'ADD_ASSET':
      return { ...project, assets: [...project.assets, action.asset] }

    case 'ADD_MEDIA_CLIP_TO_TRACK': {
      const track = project.tracks.find((t) => t.kind === action.trackKind)
      if (!track) return project
      const start = action.startOverride ?? trackEnd(track)
      const kind: MediaClip['kind'] =
        action.trackKind === 'main'
          ? clipKindForAsset(project, action.assetId)
          : action.trackKind === 'music'
            ? 'audio'
            : 'voiceover'
      const clip: MediaClip = {
        id: uuid(),
        trackId: track.id,
        kind,
        assetId: action.assetId,
        start,
        duration: action.duration,
        inPoint: 0,
        volume: 1,
        muted: false,
      }
      return updateTrack(project, track.id, (t) => ({ ...t, clips: [...t.clips, clip] }))
    }

    case 'ADD_TEXT_CLIP': {
      const track = project.tracks.find((t) => t.kind === 'text')
      if (!track) return project
      const start = action.startOverride ?? trackEnd(track)
      const clip: Clip = {
        id: uuid(),
        trackId: track.id,
        kind: 'text',
        start,
        duration: 3,
        text: 'Nouveau texte',
        color: '#ffffff',
        fontSize: 48,
        x: 0.5,
        y: 0.85,
        fade: true,
      }
      return updateTrack(project, track.id, (t) => ({ ...t, clips: [...t.clips, clip] }))
    }

    case 'MOVE_CLIP': {
      const track = findTrackOfClip(project, action.clipId)
      if (!track) return project
      const newStart = Math.max(0, action.newStart)
      return updateTrack(project, track.id, (t) => ({
        ...t,
        clips: t.clips.map((c) => (c.id === action.clipId ? { ...c, start: newStart } : c)),
      }))
    }

    case 'TRIM_CLIP': {
      const track = findTrackOfClip(project, action.clipId)
      if (!track) return project
      return updateTrack(project, track.id, (t) => ({
        ...t,
        clips: t.clips.map((c) => {
          if (c.id !== action.clipId) return c
          if (action.edge === 'start') {
            const delta = action.newTime - c.start
            const newStart = Math.max(0, action.newTime)
            const newDuration = Math.max(0.2, c.duration - (newStart - c.start))
            if ('assetId' in c) {
              const newIn = Math.max(0, c.inPoint + delta)
              return { ...c, start: newStart, duration: newDuration, inPoint: newIn }
            }
            return { ...c, start: newStart, duration: newDuration }
          } else {
            const newDuration = Math.max(0.2, action.newTime - c.start)
            return { ...c, duration: newDuration }
          }
        }),
      }))
    }

    case 'SPLIT_CLIP': {
      const track = findTrackOfClip(project, action.clipId)
      if (!track) return project
      return updateTrack(project, track.id, (t) => ({
        ...t,
        clips: t.clips.flatMap((c) => {
          if (c.id !== action.clipId) return [c]
          const cut = action.atTime
          if (cut <= c.start + 0.05 || cut >= c.start + c.duration - 0.05) return [c]
          const firstDuration = cut - c.start
          const secondDuration = c.duration - firstDuration
          if ('assetId' in c) {
            const first: Clip = { ...c, duration: firstDuration }
            const second: Clip = {
              ...c,
              id: uuid(),
              start: cut,
              duration: secondDuration,
              inPoint: c.inPoint + firstDuration,
            }
            return [first, second]
          }
          const first: Clip = { ...c, duration: firstDuration }
          const second: Clip = { ...c, id: uuid(), start: cut, duration: secondDuration }
          return [first, second]
        }),
      }))
    }

    case 'DELETE_CLIP': {
      const track = findTrackOfClip(project, action.clipId)
      if (!track) return project
      return updateTrack(project, track.id, (t) => ({
        ...t,
        clips: t.clips.filter((c) => c.id !== action.clipId),
      }))
    }

    case 'UPDATE_CLIP': {
      const track = findTrackOfClip(project, action.clipId)
      if (!track) return project
      return updateTrack(project, track.id, (t) => ({
        ...t,
        clips: t.clips.map((c) => (c.id === action.clipId ? ({ ...c, ...action.patch } as Clip) : c)),
      }))
    }

    case 'RENAME_PROJECT':
      return { ...project, name: action.name }

    default:
      return project
  }
}

function clipKindForAsset(project: Project, assetId: string): 'video' | 'image' {
  const asset = project.assets.find((a) => a.id === assetId)
  return asset?.kind === 'image' ? 'image' : 'video'
}

function updateTrack(project: Project, trackId: string, fn: (t: Track) => Track): Project {
  return { ...project, tracks: project.tracks.map((t) => (t.id === trackId ? fn(t) : t)) }
}

interface StoreValue {
  project: Project
  dispatch: React.Dispatch<Action>
}

const StoreContext = createContext<StoreValue | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [project, dispatch] = useReducer(reducer, undefined, emptyProject)
  const value = useMemo(() => ({ project, dispatch }), [project])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useProject() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useProject must be used within ProjectProvider')
  return ctx
}
