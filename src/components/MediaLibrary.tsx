import { useRef, useState, type ChangeEvent } from 'react'
import { v4 as uuid } from 'uuid'
import { useProject } from '../state/store'
import { loadAsset } from '../utils/media'
import { formatTime } from '../utils/time'

export default function MediaLibrary() {
  const { project, dispatch } = useProject()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const visualAssets = project.assets.filter((a) => a.kind === 'video' || a.kind === 'image')

  async function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    setBusy(true)
    setError(null)
    for (const file of Array.from(files)) {
      try {
        const asset = await loadAsset(uuid(), file)
        if (asset.kind === 'audio') continue // handled in the Audio tab
        dispatch({ type: 'ADD_ASSET', asset })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Import impossible')
      }
    }
    setBusy(false)
    e.target.value = ''
  }

  return (
    <div className="flex flex-col gap-3 p-3 h-full overflow-y-auto">
      <button
        onClick={() => inputRef.current?.click()}
        className="rounded-lg bg-violet-600 hover:bg-violet-500 transition-colors text-sm font-medium py-2.5 px-3"
        disabled={busy}
      >
        {busy ? 'Import en cours…' : '+ Importer photos / vidéos'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />
      {error && <p className="text-xs text-red-400">{error}</p>}

      {visualAssets.length === 0 && (
        <p className="text-xs text-neutral-500 mt-4">
          Importe une photo ou une vidéo pour commencer ton montage.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        {visualAssets.map((asset) => (
          <button
            key={asset.id}
            onClick={() =>
              dispatch({
                type: 'ADD_MEDIA_CLIP_TO_TRACK',
                trackKind: 'main',
                assetId: asset.id,
                duration: asset.duration,
              })
            }
            className="group relative rounded-md overflow-hidden border border-neutral-800 hover:border-violet-500 bg-neutral-900 aspect-video text-left"
            title="Ajouter à la piste principale"
          >
            {asset.kind === 'image' ? (
              <img src={asset.url} className="w-full h-full object-cover" />
            ) : (
              <video src={asset.url} className="w-full h-full object-cover" muted preload="metadata" />
            )}
            <span className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-lg">
              ＋
            </span>
            <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[10px] px-1 py-0.5 truncate flex justify-between">
              <span className="truncate">{asset.name}</span>
              {asset.kind === 'video' && <span className="ml-1 shrink-0">{formatTime(asset.duration)}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
