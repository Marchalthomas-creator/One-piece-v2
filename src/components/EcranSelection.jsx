import Personnage from "../render/Personnage";
import { ARCHETYPES } from "../data/archetypes";

export default function EcranSelection({ onChoisir }) {
  return (
    <div className="min-h-screen w-full px-5 py-8 flex flex-col items-center">
      <p className="text-[11px] tracking-[0.35em] uppercase text-violet-300/70 mb-2">Mon Équipage</p>
      <h1 className="text-3xl font-bold text-white mb-1 text-center">Choisis ton personnage</h1>
      <p className="text-sm text-white/50 mb-6 text-center max-w-xs">
        Tu pourras tout personnaliser ensuite : visage, coiffure, tenue, accessoires.
      </p>

      <div className="w-full max-w-md grid grid-cols-2 gap-3">
        {ARCHETYPES.map((a) => (
          <button
            key={a.id}
            onClick={() => onChoisir(a)}
            className="group rounded-2xl overflow-hidden bg-white/5 border border-white/10 hover:border-violet-400/60 active:scale-[0.98] transition-all text-left"
          >
            <Personnage config={a.config} className="w-full aspect-[4/5]" />
            <div className="px-3 py-2.5">
              <p className="text-sm font-semibold text-white leading-tight">{a.nom}</p>
              <p className="text-[11px] text-white/45 leading-snug mt-0.5">{a.accroche}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
