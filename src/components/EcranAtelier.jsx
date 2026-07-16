import { useState } from "react";
import Personnage from "../render/Personnage";
import GrilleOptions from "./GrilleOptions";
import GrilleAccessoires from "./GrilleAccessoires";
import PaletteCouleur from "./PaletteCouleur";
import {
  FORMES_VISAGE,
  EXPRESSIONS,
  COIFFURES,
  TENUES,
  ACCESSOIRES,
  PALETTE_PEAU,
  PALETTE_CHEVEUX,
  PALETTE_YEUX,
  PALETTE_TENUE,
} from "../data/options";

const ONGLETS = [
  { id: "visage", nom: "Visage" },
  { id: "expression", nom: "Expression" },
  { id: "coiffure", nom: "Coiffure" },
  { id: "tenue", nom: "Tenue" },
  { id: "accessoires", nom: "Accessoires" },
];

export default function EcranAtelier({ config, onChanger, onRetour, onTerminer }) {
  const [onglet, setOnglet] = useState("visage");

  const majChamp = (champ, valeur) => onChanger({ ...config, [champ]: valeur });

  const basculerAccessoire = (id) => {
    const present = config.accessoires.includes(id);
    onChanger({
      ...config,
      accessoires: present ? config.accessoires.filter((a) => a !== id) : [...config.accessoires, id],
    });
  };

  const majCouleurAccessoire = (id, couleur) => {
    onChanger({ ...config, accessoiresCouleurs: { ...config.accessoiresCouleurs, [id]: couleur } });
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={onRetour} className="text-sm text-white/60 active:text-white">
          ← Retour
        </button>
        <button
          onClick={onTerminer}
          className="text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 active:scale-95 transition-all px-4 py-1.5 rounded-full"
        >
          Terminé
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 pb-3 min-h-0">
        <Personnage config={config} className="h-full max-h-[42vh] drop-shadow-[0_10px_30px_rgba(124,58,237,0.25)]" />
      </div>

      <div className="flex border-b border-white/10 px-2 shrink-0 overflow-x-auto">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            onClick={() => setOnglet(o.id)}
            className={`px-3.5 py-2.5 text-sm whitespace-nowrap font-medium transition-colors ${
              onglet === o.id ? "text-white border-b-2 border-violet-400" : "text-white/40"
            }`}
          >
            {o.nom}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {onglet === "visage" && (
          <>
            <GrilleOptions options={FORMES_VISAGE} cle="formeVisage" config={config} valeur={config.formeVisage} onChoisir={(v) => majChamp("formeVisage", v)} />
            <div className="mt-4">
              <PaletteCouleur label="Teint de peau" couleurs={PALETTE_PEAU} valeur={config.teintPeau} onChoisir={(c) => majChamp("teintPeau", c)} />
              <PaletteCouleur label="Couleur des yeux" couleurs={PALETTE_YEUX} valeur={config.yeuxCouleur} onChoisir={(c) => majChamp("yeuxCouleur", c)} />
            </div>
          </>
        )}

        {onglet === "expression" && (
          <GrilleOptions options={EXPRESSIONS} cle="expression" config={config} valeur={config.expression} onChoisir={(v) => majChamp("expression", v)} />
        )}

        {onglet === "coiffure" && (
          <>
            <GrilleOptions options={COIFFURES} cle="cheveuxStyle" config={config} valeur={config.cheveuxStyle} onChoisir={(v) => majChamp("cheveuxStyle", v)} />
            <div className="mt-4">
              <PaletteCouleur label="Couleur des cheveux" couleurs={PALETTE_CHEVEUX} valeur={config.cheveuxCouleur} onChoisir={(c) => majChamp("cheveuxCouleur", c)} />
            </div>
          </>
        )}

        {onglet === "tenue" && (
          <>
            <GrilleOptions options={TENUES} cle="tenueStyle" config={config} valeur={config.tenueStyle} onChoisir={(v) => majChamp("tenueStyle", v)} />
            <div className="mt-4">
              <PaletteCouleur label="Couleur principale" couleurs={PALETTE_TENUE} valeur={config.tenueCouleur} onChoisir={(c) => majChamp("tenueCouleur", c)} />
              <PaletteCouleur label="Couleur d'accent" couleurs={PALETTE_TENUE} valeur={config.tenueAccent} onChoisir={(c) => majChamp("tenueAccent", c)} />
            </div>
          </>
        )}

        {onglet === "accessoires" && (
          <GrilleAccessoires options={ACCESSOIRES} config={config} onBasculer={basculerAccessoire} onCouleur={majCouleurAccessoire} />
        )}
      </div>
    </div>
  );
}
