import { useState } from "react";
import EcranSelection from "./components/EcranSelection";
import EcranAtelier from "./components/EcranAtelier";
import EcranResultat from "./components/EcranResultat";

export default function App() {
  const [ecran, setEcran] = useState("selection"); // selection | atelier | resultat
  const [nom, setNom] = useState("");
  const [config, setConfig] = useState(null);

  function choisirArchetype(archetype) {
    setNom(archetype.nom);
    setConfig(archetype.config);
    setEcran("atelier");
  }

  function recommencer() {
    setConfig(null);
    setNom("");
    setEcran("selection");
  }

  return (
    <div className="min-h-screen w-full bg-[#0F1220]">
      {ecran === "selection" && <EcranSelection onChoisir={choisirArchetype} />}

      {ecran === "atelier" && config && (
        <EcranAtelier
          config={config}
          onChanger={setConfig}
          onRetour={recommencer}
          onTerminer={() => setEcran("resultat")}
        />
      )}

      {ecran === "resultat" && config && (
        <EcranResultat config={config} nom={nom} onRecommencer={recommencer} onModifier={() => setEcran("atelier")} />
      )}
    </div>
  );
}
