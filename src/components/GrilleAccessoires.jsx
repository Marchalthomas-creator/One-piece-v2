import Personnage from "../render/Personnage";
import { PALETTE_TENUE } from "../data/options";
import PaletteCouleur from "./PaletteCouleur";

// Accessoires cumulables : chaque vignette est un interrupteur (actif/inactif).
export default function GrilleAccessoires({ options, config, onBasculer, onCouleur }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2.5">
        {options.map((opt) => {
          const actif = config.accessoires.includes(opt.id);
          return (
            <button
              key={opt.id}
              onClick={() => onBasculer(opt.id)}
              className={`rounded-xl overflow-hidden border-2 transition-all active:scale-[0.97] ${
                actif ? "border-violet-400" : "border-white/10"
              }`}
            >
              <Personnage
                config={{ ...config, accessoires: actif ? config.accessoires : [...config.accessoires, opt.id] }}
                className="w-full aspect-[4/5]"
              />
              <p className={`text-[10px] py-1 truncate px-1 ${actif ? "bg-violet-500/30 text-white" : "bg-black/30 text-white/70"}`}>
                {opt.nom}
              </p>
            </button>
          );
        })}
      </div>

      {options
        .filter((o) => o.colorable && config.accessoires.includes(o.id))
        .map((o) => (
          <PaletteCouleur
            key={o.id}
            label={`Couleur — ${o.nom}`}
            couleurs={PALETTE_TENUE}
            valeur={config.accessoiresCouleurs[o.id]}
            onChoisir={(c) => onCouleur(o.id, c)}
          />
        ))}
    </div>
  );
}
