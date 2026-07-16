import { useState } from "react";
import EcranTitre from "./components/EcranTitre";
import GameCanvas from "./components/GameCanvas";

export default function App() {
  const [ecran, setEcran] = useState("titre"); // titre | jeu

  return (
    <div className="fixed inset-0 w-full h-full bg-[#0a0a0f] overflow-hidden select-none">
      <div className="mx-auto h-full" style={{ maxWidth: 520 }}>
        {ecran === "titre" && <EcranTitre onJouer={() => setEcran("jeu")} />}
        {ecran === "jeu" && <GameCanvas onQuitter={() => setEcran("titre")} />}
      </div>
    </div>
  );
}
