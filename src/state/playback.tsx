import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useProject } from './store'
import { projectDuration } from '../types'
import { audioEngine } from '../audio/AudioEngine'

interface PlaybackValue {
  currentTime: number
  isPlaying: boolean
  duration: number
  play: () => void
  pause: () => void
  toggle: () => void
  seek: (t: number) => void
}

const PlaybackContext = createContext<PlaybackValue | null>(null)

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const { project } = useProject()
  const duration = projectDuration(project)
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const rafRef = useRef<number | null>(null)
  const lastRef = useRef<number>(0)

  useEffect(() => {
    if (!isPlaying) return
    lastRef.current = performance.now()
    const tick = (now: number) => {
      const dt = (now - lastRef.current) / 1000
      lastRef.current = now
      setCurrentTime((t) => {
        const next = t + dt
        if (next >= duration) {
          setIsPlaying(false)
          return 0
        }
        return next
      })
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isPlaying, duration])

  const play = () => {
    audioEngine.resume()
    if (duration <= 0) return
    if (currentTime >= duration) setCurrentTime(0)
    setIsPlaying(true)
  }
  const pause = () => setIsPlaying(false)
  const toggle = () => (isPlaying ? pause() : play())
  const seek = (t: number) => setCurrentTime(Math.min(Math.max(t, 0), Math.max(duration, 0)))

  return (
    <PlaybackContext.Provider value={{ currentTime, isPlaying, duration, play, pause, toggle, seek }}>
      {children}
    </PlaybackContext.Provider>
  )
}

export function usePlayback() {
  const ctx = useContext(PlaybackContext)
  if (!ctx) throw new Error('usePlayback must be used within PlaybackProvider')
  return ctx
}
