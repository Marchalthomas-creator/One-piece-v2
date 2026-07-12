import { useProject } from '../state/store'
import { useSelection } from '../state/selection'

export default function TextPanel() {
  const { project, dispatch } = useProject()
  const { select } = useSelection()
  const textTrack = project.tracks.find((t) => t.kind === 'text')

  function addText() {
    dispatch({ type: 'ADD_TEXT_CLIP' })
  }

  return (
    <div className="flex flex-col gap-3 p-3 h-full overflow-y-auto">
      <button
        onClick={addText}
        className="rounded-lg bg-violet-600 hover:bg-violet-500 transition-colors text-sm font-medium py-2.5 px-3"
      >
        + Ajouter un texte
      </button>
      <p className="text-xs text-neutral-500">
        Le texte est ajouté à la suite sur la piste texte. Sélectionne-le dans la timeline pour modifier son
        contenu, sa couleur, sa taille et sa position dans le panneau de droite.
      </p>
      <div className="flex flex-col gap-1">
        {textTrack?.clips.map((clip) =>
          clip.kind === 'text' ? (
            <button
              key={clip.id}
              onClick={() => select(clip.id)}
              className="text-left text-xs rounded-md border border-neutral-800 hover:border-violet-500 bg-neutral-900 px-2 py-1.5 truncate"
            >
              🅣 {clip.text || '(vide)'}
            </button>
          ) : null,
        )}
      </div>
    </div>
  )
}
