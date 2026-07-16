import { useRef, useState } from "react";
import Personnage from "../render/Personnage";
import { exporterPersonnagePng } from "../utils/exportPng";

export default function EcranResultat({ config, nom, onRecommencer, onModifier }) {
  const conteneurRef = useRef(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  async function obtenirBlob() {
    const svg = conteneurRef.current?.querySelector("svg");
    if (!svg) throw new Error("Personnage introuvable.");
    return exporterPersonnagePng(svg);
  }

  async function exporter() {
    setEnCours(true);
    setErreur("");
    try {
      const blob = await obtenirBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nom || "mon-personnage"}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErreur(e.message || "Export impossible.");
    } finally {
      setEnCours(false);
    }
  }

  async function partager() {
    setEnCours(true);
    setErreur("");
    try {
      const blob = await obtenirBlob();
      const fichier = new File([blob], `${nom || "mon-personnage"}.png`, { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [fichier] })) {
        await navigator.share({ files: [fichier], title: nom || "Mon personnage" });
      } else {
        await exporter();
      }
    } catch (e) {
      if (e.name !== "AbortError") setErreur(e.message || "Partage impossible.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center px-6 py-8">
      <p className="text-[11px] tracking-[0.35em] uppercase text-violet-300/70 mb-2">Ton personnage</p>
      <h1 className="text-2xl font-bold text-white mb-6 text-center">{nom}</h1>

      <div ref={conteneurRef} className="w-full max-w-xs mb-8">
        <Personnage config={config} className="w-full drop-shadow-[0_20px_50px_rgba(124,58,237,0.3)]" />
      </div>

      <div className="w-full max-w-xs flex flex-col gap-3">
        <button
          onClick={partager}
          disabled={enCours}
          className="w-full py-3.5 rounded-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold transition-colors"
        >
          {enCours ? "Préparation…" : "Partager"}
        </button>
        <button
          onClick={exporter}
          disabled={enCours}
          className="w-full py-3.5 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white font-semibold transition-colors"
        >
          Exporter en PNG
        </button>
        <button onClick={onModifier} className="w-full py-3 text-sm text-white/60 active:text-white">
          Modifier
        </button>
        <button onClick={onRecommencer} className="w-full py-1 text-sm text-white/40 active:text-white">
          Recommencer
        </button>
      </div>

      {erreur && <p className="text-xs text-red-400 mt-4 text-center">{erreur}</p>}
    </div>
  );
}
