import { usePlayback } from '../state/playback'
import { useSelection } from '../state/selection'
import { useProject } from '../state/store'
import { formatTime } from '../utils/time'

interface Props {
  pps: number
  setPps: (v: number) => void
}

export default function Toolbar({ pps, setPps }: Props) {
  const { currentTime, duration, isPlaying, toggle, seek } = usePlayback()
  const { selectedClipId, select } = useSelection()
  const { dispatch } = useProject()

  function split() {
    if (!selectedClipId) return
    dispatch({ type: 'SPLIT_CLIP', clipId: selectedClipId, atTime: currentTime })
  }

  function del() {
    if (!selectedClipId) return
    dispatch({ type: 'DELETE_CLIP', clipId: selectedClipId })
    select(null)
  }

  return (
    <div className="flex items-center gap-3 px-3 py-2 border-b border-neutral-800 bg-neutral-950 text-sm">
      <button
        onClick={toggle}
        className="w-9 h-9 flex items-center justify-center rounded-full bg-violet-600 hover:bg-violet-500 transition-colors shrink-0"
        title={isPlaying ? 'Pause' : 'Lecture'}
      >
        {isPlaying ? '❚❚' : '▶'}
      </button>
      <button onClick={() => seek(0)} className="text-neutral-400 hover:text-white text-xs" title="Retour au début">
        ⏮
      </button>
      <span className="font-mono text-xs text-neutral-400 w-28 tabular-nums">
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>

      <div className="w-px h-5 bg-neutral-800" />

      <button
        onClick={split}
        disabled={!selectedClipId}
        className="text-xs px-2 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30 disabled:hover:bg-neutral-800"
        title="Diviser le clip sélectionné au niveau du curseur"
      >
        ✂ Diviser
      </button>
      <button
        onClick={del}
        disabled={!selectedClipId}
        className="text-xs px-2 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30 disabled:hover:bg-neutral-800"
        title="Supprimer le clip sélectionné"
      >
        🗑 Supprimer
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        <button onClick={() => setPps(Math.max(20, pps - 20))} className="text-xs px-2 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700">
          −
        </button>
        <span className="text-[11px] text-neutral-500 w-10 text-center">Zoom</span>
        <button onClick={() => setPps(Math.min(300, pps + 20))} className="text-xs px-2 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700">
          +
        </button>
      </div>
    </div>
  )
}
