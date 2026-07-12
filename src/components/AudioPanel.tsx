import { useRef, useState, type ChangeEvent } from 'react'
import { v4 as uuid } from 'uuid'
import { useProject } from '../state/store'
import { loadAsset } from '../utils/media'
import { formatTime } from '../utils/time'
import { audioEngine } from '../audio/AudioEngine'

export default function AudioPanel() {
  const { project, dispatch } = useProject()
  const musicInputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [recording, setRecording] = useState(false)
  const [recSeconds, setRecSeconds] = useState(0)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recTimerRef = useRef<number | null>(null)

  const audioAssets = project.assets.filter((a) => a.kind === 'audio')

  async function handleMusicFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    setBusy(true)
    setError(null)
    for (const file of Array.from(files)) {
      try {
        const asset = await loadAsset(uuid(), file)
        dispatch({ type: 'ADD_ASSET', asset })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Import impossible')
      }
    }
    setBusy(false)
    e.target.value = ''
  }

  async function startRecording() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data)
      }
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const file = new File([blob], `voix-off-${Date.now()}.webm`, { type: 'audio/webm' })
        const asset = await loadAsset(uuid(), file)
        dispatch({ type: 'ADD_ASSET', asset })
        dispatch({
          type: 'ADD_MEDIA_CLIP_TO_TRACK',
          trackKind: 'voiceover',
          assetId: asset.id,
          duration: asset.duration,
        })
      }
      recorderRef.current = recorder
      recorder.start()
      setRecording(true)
      setRecSeconds(0)
      recTimerRef.current = window.setInterval(() => setRecSeconds((s) => s + 1), 1000)
    } catch {
      setError("Impossible d'accéder au micro (autorisation refusée ?)")
    }
  }

  function stopRecording() {
    recorderRef.current?.stop()
    setRecording(false)
    if (recTimerRef.current) window.clearInterval(recTimerRef.current)
  }

  return (
    <div className="flex flex-col gap-4 p-3 h-full overflow-y-auto">
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Musique</h3>
        <div className="flex items-center gap-2">
          <label className="text-[11px] text-neutral-400 w-14">Volume</label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            defaultValue={1}
            onChange={(e) => audioEngine.setTrackVolume('music', Number(e.target.value))}
            className="flex-1"
          />
        </div>
        <button
          onClick={() => musicInputRef.current?.click()}
          disabled={busy}
          className="rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors text-sm font-medium py-2.5 px-3"
        >
          {busy ? 'Import…' : '+ Importer une musique'}
        </button>
        <input ref={musicInputRef} type="file" accept="audio/*" multiple onChange={handleMusicFiles} className="hidden" />
        <div className="flex flex-col gap-1">
          {audioAssets.map((asset) => (
            <button
              key={asset.id}
              onClick={() =>
                dispatch({
                  type: 'ADD_MEDIA_CLIP_TO_TRACK',
                  trackKind: 'music',
                  assetId: asset.id,
                  duration: asset.duration,
                })
              }
              className="text-left text-xs rounded-md border border-neutral-800 hover:border-violet-500 bg-neutral-900 px-2 py-1.5 flex justify-between items-center"
              title="Ajouter à la piste musique"
            >
              <span className="truncate">🎵 {asset.name}</span>
              <span className="text-neutral-500 ml-2 shrink-0">{formatTime(asset.duration)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-neutral-800 pt-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Voix off</h3>
        <div className="flex items-center gap-2">
          <label className="text-[11px] text-neutral-400 w-14">Volume</label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            defaultValue={1}
            onChange={(e) => audioEngine.setTrackVolume('voiceover', Number(e.target.value))}
            className="flex-1"
          />
        </div>
        {!recording ? (
          <button
            onClick={startRecording}
            className="rounded-lg bg-red-600 hover:bg-red-500 transition-colors text-sm font-medium py-2.5 px-3"
          >
            ● Enregistrer une voix off
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="rounded-lg bg-neutral-800 border border-red-500 animate-pulse text-sm font-medium py-2.5 px-3"
          >
            ■ Arrêter ({recSeconds}s)
          </button>
        )}
        <p className="text-[11px] text-neutral-500">
          L'enregistrement est ajouté automatiquement à la piste voix off à la suite du dernier clip.
        </p>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
