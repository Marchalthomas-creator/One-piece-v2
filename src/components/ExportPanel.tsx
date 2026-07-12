import { useEffect, useRef, useState, type RefObject } from 'react'
import { usePlayback } from '../state/playback'
import { audioEngine } from '../audio/AudioEngine'
import { getFFmpeg } from '../ffmpeg/loadFfmpeg'
import { fetchFile } from '@ffmpeg/util'

interface Props {
  canvasRef: RefObject<HTMLCanvasElement | null>
}

export default function ExportPanel({ canvasRef }: Props) {
  const { currentTime, duration, isPlaying, play, seek } = usePlayback()
  const [exporting, setExporting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [converting, setConverting] = useState(false)
  const [convertProgress, setConvertProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const wasPlayingRef = useRef(false)

  useEffect(() => {
    if (!exporting) return
    if (isPlaying) wasPlayingRef.current = true
    setProgress(duration > 0 ? Math.min(1, currentTime / duration) : 0)
    if (wasPlayingRef.current && !isPlaying) {
      wasPlayingRef.current = false
      const recorder = recorderRef.current
      if (recorder && recorder.state !== 'inactive') recorder.stop()
    }
  }, [isPlaying, currentTime, duration, exporting])

  async function handleExport() {
    const canvas = canvasRef.current
    if (!canvas || duration <= 0 || exporting) return
    setError(null)
    setResultUrl(null)
    setProgress(0)
    setExporting(true)
    audioEngine.resume()
    seek(0)
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

    const videoTrack = canvas.captureStream(30).getVideoTracks()[0]
    const audioTracks = audioEngine.recordingStream.getAudioTracks()
    const combined = new MediaStream([videoTrack, ...audioTracks])
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : 'video/webm'
    const recorder = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 6_000_000 })
    chunksRef.current = []
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }
    recorderRef.current = recorder

    const finished = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunksRef.current, { type: 'video/webm' }))
    })

    recorder.start(250)
    wasPlayingRef.current = false
    play()

    const blob = await finished
    setExporting(false)
    setProgress(1)
    setResultUrl(URL.createObjectURL(blob))
  }

  function downloadWebm() {
    if (!resultUrl) return
    const a = document.createElement('a')
    a.href = resultUrl
    a.download = 'montage.webm'
    a.click()
  }

  async function convertToMp4() {
    if (!resultUrl) return
    setConverting(true)
    setConvertProgress(0)
    setError(null)
    try {
      const ffmpeg = await getFFmpeg()
      const onProgress = ({ progress: p }: { progress: number }) => setConvertProgress(Math.min(1, Math.max(0, p)))
      ffmpeg.on('progress', onProgress)
      const data = await fetchFile(resultUrl)
      await ffmpeg.writeFile('input.webm', data)
      await ffmpeg.exec(['-i', 'input.webm', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-c:a', 'aac', 'output.mp4'])
      const output = await ffmpeg.readFile('output.mp4')
      ffmpeg.off('progress', onProgress)
      const mp4Blob = new Blob([output as unknown as BlobPart], { type: 'video/mp4' })
      const url = URL.createObjectURL(mp4Blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'montage.mp4'
      a.click()
    } catch {
      setError('Conversion MP4 indisponible (ffmpeg.wasm nécessite une connexion internet). Le WebM reste téléchargeable.')
    } finally {
      setConverting(false)
    }
  }

  return (
    <div className="flex flex-col gap-2 p-3 border-t border-neutral-800">
      <button
        onClick={handleExport}
        disabled={exporting || duration <= 0}
        className="rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 transition-colors text-sm font-medium py-2.5 px-3"
      >
        {exporting ? `Export en cours… ${Math.round(progress * 100)}%` : '⬇ Exporter le montage'}
      </button>

      {exporting && (
        <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
          <div className="h-full bg-violet-500 transition-all" style={{ width: `${progress * 100}%` }} />
        </div>
      )}

      {resultUrl && !exporting && (
        <div className="flex flex-col gap-2">
          <video src={resultUrl} controls className="w-full rounded-md border border-neutral-800" />
          <div className="flex gap-2">
            <button onClick={downloadWebm} className="flex-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-xs py-2">
              Télécharger .webm
            </button>
            <button
              onClick={convertToMp4}
              disabled={converting}
              className="flex-1 rounded-md bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-xs py-2"
            >
              {converting ? `Conversion… ${Math.round(convertProgress * 100)}%` : 'Convertir en .mp4'}
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-[11px] text-amber-400">{error}</p>}
    </div>
  )
}
