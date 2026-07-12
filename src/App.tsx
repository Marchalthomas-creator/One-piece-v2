import { useRef, useState } from 'react'
import { ProjectProvider, useProject } from './state/store'
import { PlaybackProvider } from './state/playback'
import { SelectionProvider } from './state/selection'
import PreviewPlayer from './components/PreviewPlayer'
import Toolbar from './components/Toolbar'
import Timeline from './components/Timeline'
import MediaLibrary from './components/MediaLibrary'
import AudioPanel from './components/AudioPanel'
import TextPanel from './components/TextPanel'
import Inspector from './components/Inspector'
import ExportPanel from './components/ExportPanel'

type Tab = 'media' | 'audio' | 'text'

function AppShell() {
  const { project, dispatch } = useProject()
  const [tab, setTab] = useState<Tab>('media')
  const [pps, setPps] = useState(70)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  return (
    <div className="h-screen w-screen flex flex-col bg-neutral-950 text-neutral-100">
      <header className="h-12 shrink-0 flex items-center gap-3 px-4 border-b border-neutral-800">
        <span className="font-semibold tracking-tight">🎬 Klip</span>
        <input
          value={project.name}
          onChange={(e) => dispatch({ type: 'RENAME_PROJECT', name: e.target.value })}
          className="bg-transparent text-sm text-neutral-400 focus:text-white outline-none border-b border-transparent focus:border-neutral-700 px-1"
        />
      </header>

      <div className="flex-1 flex min-h-0">
        <div className="w-72 shrink-0 border-r border-neutral-800 flex flex-col min-h-0">
          <div className="flex border-b border-neutral-800 text-xs shrink-0">
            {(
              [
                ['media', 'Médias'],
                ['audio', 'Audio'],
                ['text', 'Texte'],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 py-2.5 font-medium ${
                  tab === id ? 'text-white border-b-2 border-violet-500' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex-1 min-h-0">
            {tab === 'media' && <MediaLibrary />}
            {tab === 'audio' && <AudioPanel />}
            {tab === 'text' && <TextPanel />}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 flex items-center justify-center bg-black/40 p-4 min-h-0">
            <canvas
              ref={canvasRef}
              width={project.width}
              height={project.height}
              className="max-w-full max-h-full rounded-md shadow-2xl bg-black"
              style={{ aspectRatio: `${project.width} / ${project.height}` }}
            />
            <PreviewPlayer canvasRef={canvasRef} />
          </div>
          <Toolbar pps={pps} setPps={setPps} />
          <div className="h-64 shrink-0">
            <Timeline pps={pps} />
          </div>
        </div>

        <div className="w-72 shrink-0 border-l border-neutral-800 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto min-h-0">
            <Inspector />
          </div>
          <ExportPanel canvasRef={canvasRef} />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ProjectProvider>
      <PlaybackProvider>
        <SelectionProvider>
          <AppShell />
        </SelectionProvider>
      </PlaybackProvider>
    </ProjectProvider>
  )
}
