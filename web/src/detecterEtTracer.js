import { detecterRepairesMain } from "./handDetection";
import { calculerAncres } from "./traceLignes";

// Pipeline : repères de la main → ancres anatomiques (position, taille et
// orientation de CETTE main réelle). On n'accroche plus au pixel le plus
// sombre : sur une paume réelle, trop de plis secondaires et de texture de
// peau rendent cet accrochage erratique (il attrape parfois la mauvaise
// ligne). On garde donc une courbe lisse mais ancrée sur la vraie main
// détectée, plutôt qu'un tracé bruité qui prétendrait suivre chaque pli.
// Renvoie null si aucune main n'est détectée (repli sur l'estimation de Claude).
export async function detecterEtTracerLignes(canvas) {
  const landmarks = await detecterRepairesMain(canvas);
  if (!landmarks) return null;
  return calculerAncres(landmarks);
}
