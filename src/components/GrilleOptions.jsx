import Personnage from "../render/Personnage";

// Grille d'options à choix unique : chaque vignette montre un aperçu réel du
// personnage courant avec cette option appliquée (pas une icône générique).
export default function GrilleOptions({ options, cle, config, valeur, onChoisir }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onChoisir(opt.id)}
          className={`rounded-xl overflow-hidden border-2 transition-all active:scale-[0.97] ${
            valeur === opt.id ? "border-violet-400" : "border-white/10"
          }`}
        >
          <Personnage config={{ ...config, [cle]: opt.id }} className="w-full aspect-[4/5]" />
          <p className="text-[10px] text-white/70 py-1 bg-black/30 truncate px-1">{opt.nom}</p>
        </button>
      ))}
    </div>
  );
}
