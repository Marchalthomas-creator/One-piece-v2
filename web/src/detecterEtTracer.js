import { detecterRepairesMain } from "./handDetection";
import { calculerAncres, tracerLigne } from "./traceLignes";

// Pipeline complet : repères de la main → ancres anatomiques → accrochage
// aux plis réels. Renvoie null si aucune main n'est détectée (l'appelant
// se rabat alors sur l'estimation de Claude).
export async function detecterEtTracerLignes(canvas) {
  const landmarks = await detecterRepairesMain(canvas);
  if (!landmarks) return null;

  const ancres = calculerAncres(landmarks);
  const ctx = canvas.getContext("2d");
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  return {
    coeur: tracerLigne(imageData, ancres.coeur),
    tete: tracerLigne(imageData, ancres.tete),
    vie: tracerLigne(imageData, ancres.vie),
  };
}
