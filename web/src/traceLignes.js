// Calcule des ancres anatomiques (position, taille, orientation) pour les
// trois lignes principales, à partir des repères MediaPipe Hands détectés
// sur la vraie photo de l'utilisateur.

function lerp(a, b, t) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

// Indices des repères MediaPipe Hands utiles ici :
// 0 poignet, 1 base du pouce, 2 articulation du pouce,
// 5 base index, 9 base majeur, 13 base annulaire, 17 base auriculaire.
export function calculerAncres(lm) {
  const wrist = lm[0];
  const thumbCmc = lm[1];
  const thumbMcp = lm[2];
  const indexMcp = lm[5];
  const middleMcp = lm[9];
  const ringMcp = lm[13];
  const pinkyMcp = lm[17];

  const coeur = [
    lerp(pinkyMcp, wrist, 0.12),
    lerp(ringMcp, wrist, 0.18),
    lerp(middleMcp, wrist, 0.2),
    lerp(indexMcp, wrist, 0.15),
  ];

  const departTete = lerp(thumbMcp, indexMcp, 0.5);
  const tete = [
    lerp(departTete, wrist, 0.25),
    lerp(indexMcp, wrist, 0.42),
    lerp(middleMcp, wrist, 0.48),
    lerp(pinkyMcp, wrist, 0.4),
  ];

  const vie = [
    lerp(thumbMcp, indexMcp, 0.5),
    lerp(thumbCmc, wrist, 0.35),
    lerp(thumbCmc, wrist, 0.7),
    lerp(wrist, thumbCmc, 0.05),
  ];

  return { coeur, tete, vie };
}
