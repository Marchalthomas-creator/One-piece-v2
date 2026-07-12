import { useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { useProject } from '../state/store'
import { usePlayback } from '../state/playback'
import { useSelection } from '../state/selection'
import { projectDuration } from '../types'
import type { Clip, Track } from '../types'
import { formatTime } from '../utils/time'

interface Props {
  pps: number
}

const ROW_HEIGHT = 56
const RULER_HEIGHT = 28
const MIN_DURATION = 0.2

function clipLabel(clip: Clip, project: ReturnType<typeof useProject>['project']): string {
  if (clip.kind === 'text') return clip.text || 'Texte'
  const asset = project.assets.find((a) => a.id === clip.assetId)
  return asset?.name ?? '…'
}

function clipColor(clip: Clip): string {
  switch (clip.kind) {
    case 'video':
      return 'bg-violet-700/70 border-violet-400'
    case 'image':
      return 'bg-sky-700/70 border-sky-400'
    case 'audio':
      return 'bg-emerald-700/70 border-emerald-400'
    case 'voiceover':
      return 'bg-amber-700/70 border-amber-400'
    case 'text':
      return 'bg-fuchsia-700/70 border-fuchsia-400'
  }
}

export default function Timeline({ pps }: Props) {
  const { project, dispatch } = useProject()
  const { currentTime, duration, seek } = usePlayback()
  const { selectedClipId, select } = useSelection()
  const scrollRef = useRef<HTMLDivElement>(null)

  const totalWidth = Math.max(600, (Math.max(duration, projectDuration(project)) + 8) * pps)

  function handleRulerPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    const rect = target.getBoundingClientRect()
    const update = (clientX: number) => seek(Math.max(0, (clientX - rect.left) / pps))
    update(e.clientX)
    const onMove = (ev: PointerEvent) => update(ev.clientX)
    const onUp = () => {
      target.removeEventListener('pointermove', onMove)
      target.removeEventListener('pointerup', onUp)
    }
    target.addEventListener('pointermove', onMove)
    target.addEventListener('pointerup', onUp)
  }

  return (
    <div className="h-full flex bg-neutral-950">
      <div className="w-24 shrink-0 flex flex-col border-r border-neutral-800">
        <div style={{ height: RULER_HEIGHT }} className="border-b border-neutral-800" />
        {project.tracks.map((t) => (
          <div
            key={t.id}
            style={{ height: ROW_HEIGHT }}
            className="flex items-center px-2 text-[11px] text-neutral-400 border-b border-neutral-900"
          >
            {trackIcon(t.kind)} {t.name}
          </div>
        ))}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-x-auto overflow-y-hidden">
        <div style={{ width: totalWidth }} className="relative select-none">
          <div
            style={{ height: RULER_HEIGHT }}
            className="border-b border-neutral-800 relative cursor-pointer bg-neutral-950 sticky top-0 z-20"
            onPointerDown={handleRulerPointerDown}
          >
            <RulerTicks pps={pps} width={totalWidth} />
          </div>

          {project.tracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              pps={pps}
              project={project}
              dispatch={dispatch}
              selectedClipId={selectedClipId}
              select={select}
            />
          ))}

          <div
            className="absolute top-0 bottom-0 w-px bg-red-500 pointer-events-none z-30"
            style={{ left: currentTime * pps }}
          >
            <div className="w-2.5 h-2.5 -ml-[5px] -mt-0.5 rotate-45 bg-red-500" />
          </div>
        </div>
      </div>
    </div>
  )
}

function trackIcon(kind: Track['kind']): string {
  switch (kind) {
    case 'main':
      return '🎬'
    case 'music':
      return '🎵'
    case 'voiceover':
      return '🎙'
    case 'text':
      return '🅣'
  }
}

function RulerTicks({ pps, width }: { pps: number; width: number }) {
  const step = pps < 40 ? 5 : pps < 90 ? 2 : 1
  const count = Math.ceil(width / pps)
  const ticks = []
  for (let s = 0; s <= count; s += step) {
    ticks.push(
      <div key={s} className="absolute top-0 h-full flex flex-col justify-end" style={{ left: s * pps }}>
        <span className="text-[10px] text-neutral-500 pl-1">{formatTime(s).slice(0, 5)}</span>
        <div className="w-px h-1.5 bg-neutral-700" />
      </div>,
    )
  }
  return <>{ticks}</>
}

interface TrackRowProps {
  track: Track
  pps: number
  project: ReturnType<typeof useProject>['project']
  dispatch: ReturnType<typeof useProject>['dispatch']
  selectedClipId: string | null
  select: (id: string | null) => void
}

function TrackRow({ track, pps, project, dispatch, selectedClipId, select }: TrackRowProps) {
  return (
    <div style={{ height: ROW_HEIGHT }} className="relative border-b border-neutral-900">
      {track.clips.map((clip) => (
        <ClipView
          key={clip.id}
          clip={clip}
          pps={pps}
          project={project}
          dispatch={dispatch}
          selected={clip.id === selectedClipId}
          select={select}
        />
      ))}
    </div>
  )
}

interface ClipViewProps {
  clip: Clip
  pps: number
  project: ReturnType<typeof useProject>['project']
  dispatch: ReturnType<typeof useProject>['dispatch']
  selected: boolean
  select: (id: string | null) => void
}

function ClipView({ clip, pps, project, dispatch, selected, select }: ClipViewProps) {
  const dragState = useRef<{
    mode: 'move' | 'trim-start' | 'trim-end'
    startX: number
    origStart: number
    origDuration: number
  } | null>(null)

  function beginDrag(e: ReactPointerEvent<HTMLDivElement>, mode: 'move' | 'trim-start' | 'trim-end') {
    e.stopPropagation()
    select(clip.id)
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    dragState.current = { mode, startX: e.clientX, origStart: clip.start, origDuration: clip.duration }

    const onMove = (ev: PointerEvent) => {
      const st = dragState.current
      if (!st) return
      const deltaSeconds = (ev.clientX - st.startX) / pps
      if (st.mode === 'move') {
        dispatch({ type: 'MOVE_CLIP', clipId: clip.id, newStart: Math.max(0, st.origStart + deltaSeconds) })
      } else if (st.mode === 'trim-start') {
        const newTime = Math.min(st.origStart + st.origDuration - MIN_DURATION, st.origStart + deltaSeconds)
        dispatch({ type: 'TRIM_CLIP', clipId: clip.id, edge: 'start', newTime: Math.max(0, newTime) })
      } else {
        const newTime = Math.max(st.origStart + MIN_DURATION, st.origStart + st.origDuration + deltaSeconds)
        dispatch({ type: 'TRIM_CLIP', clipId: clip.id, edge: 'end', newTime })
      }
    }
    const onUp = () => {
      dragState.current = null
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
  }

  const label = clipLabel(clip, project)

  return (
    <div
      onPointerDown={(e) => beginDrag(e, 'move')}
      className={`absolute top-1 bottom-1 rounded-md border cursor-grab active:cursor-grabbing overflow-hidden ${clipColor(
        clip,
      )} ${selected ? 'ring-2 ring-white' : ''}`}
      style={{ left: clip.start * pps, width: Math.max(4, clip.duration * pps) }}
    >
      <div className="px-1.5 py-1 text-[11px] text-white/90 truncate pointer-events-none">{label}</div>
      <div
        onPointerDown={(e) => beginDrag(e, 'trim-start')}
        className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30"
      />
      <div
        onPointerDown={(e) => beginDrag(e, 'trim-end')}
        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30"
      />
    </div>
  )
}
