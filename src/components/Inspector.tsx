import { useProject } from '../state/store'
import { useSelection } from '../state/selection'
import { formatTime } from '../utils/time'
import type { MediaClip, TextClip } from '../types'

export default function Inspector() {
  const { project, dispatch } = useProject()
  const { selectedClipId, select } = useSelection()

  const clip = project.tracks.flatMap((t) => t.clips).find((c) => c.id === selectedClipId)

  if (!clip) {
    return (
      <div className="p-4 text-xs text-neutral-500">
        Sélectionne un clip dans la timeline pour voir ses propriétés.
      </div>
    )
  }

  function remove() {
    if (!clip) return
    dispatch({ type: 'DELETE_CLIP', clipId: clip.id })
    select(null)
  }

  if (clip.kind === 'text') {
    const t = clip as TextClip
    return (
      <div className="p-3 flex flex-col gap-3 text-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Texte</h3>
        <textarea
          value={t.text}
          onChange={(e) => dispatch({ type: 'UPDATE_CLIP', clipId: t.id, patch: { text: e.target.value } })}
          className="bg-neutral-900 border border-neutral-800 rounded-md p-2 text-sm resize-none"
          rows={2}
        />
        <label className="flex items-center justify-between text-xs text-neutral-400">
          Couleur
          <input
            type="color"
            value={t.color}
            onChange={(e) => dispatch({ type: 'UPDATE_CLIP', clipId: t.id, patch: { color: e.target.value } })}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Taille ({t.fontSize}px)
          <input
            type="range"
            min={16}
            max={120}
            value={t.fontSize}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_CLIP', clipId: t.id, patch: { fontSize: Number(e.target.value) } })
            }
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Position horizontale
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={t.x}
            onChange={(e) => dispatch({ type: 'UPDATE_CLIP', clipId: t.id, patch: { x: Number(e.target.value) } })}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Position verticale
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={t.y}
            onChange={(e) => dispatch({ type: 'UPDATE_CLIP', clipId: t.id, patch: { y: Number(e.target.value) } })}
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-neutral-400">
          <input
            type="checkbox"
            checked={t.fade}
            onChange={(e) => dispatch({ type: 'UPDATE_CLIP', clipId: t.id, patch: { fade: e.target.checked } })}
          />
          Fondu d'entrée / sortie
        </label>
        <p className="text-[11px] text-neutral-500">Durée : {formatTime(t.duration)}</p>
        <button onClick={remove} className="rounded-md bg-red-600/20 text-red-400 hover:bg-red-600/30 text-xs py-2">
          Supprimer ce texte
        </button>
      </div>
    )
  }

  const m = clip as MediaClip
  const asset = project.assets.find((a) => a.id === m.assetId)
  return (
    <div className="p-3 flex flex-col gap-3 text-sm">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Clip</h3>
      <p className="text-xs text-neutral-400 truncate">{asset?.name}</p>
      <p className="text-[11px] text-neutral-500">
        Durée : {formatTime(m.duration)} · Début : {formatTime(m.start)}
      </p>
      {(m.kind === 'video' || m.kind === 'audio' || m.kind === 'voiceover') && (
        <>
          <label className="flex flex-col gap-1 text-xs text-neutral-400">
            Volume ({Math.round(m.volume * 100)}%)
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={m.volume}
              onChange={(e) => dispatch({ type: 'UPDATE_CLIP', clipId: m.id, patch: { volume: Number(e.target.value) } })}
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-neutral-400">
            <input
              type="checkbox"
              checked={m.muted}
              onChange={(e) => dispatch({ type: 'UPDATE_CLIP', clipId: m.id, patch: { muted: e.target.checked } })}
            />
            Muet
          </label>
        </>
      )}
      <button onClick={remove} className="rounded-md bg-red-600/20 text-red-400 hover:bg-red-600/30 text-xs py-2">
        Supprimer ce clip
      </button>
    </div>
  )
}
