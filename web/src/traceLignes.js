// Calcule des ancres anatomiques à partir des repères MediaPipe Hands,
// puis fait "accrocher" le tracé au pli le plus sombre trouvé à proximité
// (recherche perpendiculaire dans les pixels de l'image).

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

function luminance(data, w, h, x, y) {
  x = Math.max(0, Math.min(w - 1, Math.round(x)));
  y = Math.max(0, Math.min(h - 1, Math.round(y)));
  const i = (y * w + x) * 4;
  return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
}

function luminanceMoyenne(data, w, h, x, y, rayon = 1) {
  let somme = 0;
  let n = 0;
  for (let dx = -rayon; dx <= rayon; dx++) {
    for (let dy = -rayon; dy <= rayon; dy++) {
      somme += luminance(data, w, h, x + dx, y + dy);
      n++;
    }
  }
  return somme / n;
}

// Cherche, le long de la perpendiculaire à la direction du tracé, le point
// le plus sombre (un pli de la main forme une ombre locale) ; n'accroche
// que si un contraste net est trouvé, sinon garde le point d'ancrage.
function accrocherPoint(data, w, h, point, direction, rayonRecherche) {
  const luminanceDepart = luminanceMoyenne(data, w, h, point.x, point.y, 1);
  let meilleur = point;
  let meilleureLum = luminanceDepart;
  for (let d = -rayonRecherche; d <= rayonRecherche; d++) {
    const x = point.x + direction.x * d;
    const y = point.y + direction.y * d;
    const lum = luminanceMoyenne(data, w, h, x, y, 1);
    if (lum < meilleureLum) {
      meilleureLum = lum;
      meilleur = { x, y };
    }
  }
  if (luminanceDepart - meilleureLum < 8) return point;
  return meilleur;
}

// ancres : 4 points normalisés (0-1) définissant la trajectoire anatomique attendue.
// Renvoie une ligne accrochée aux pixels sombres réels, normalisée (0-1).
export function tracerLigne(imageData, ancresNormalisees, options = {}) {
  const { rayonRecherchePx = 14, nbEchantillons = 14 } = options;
  const { data, width: w, height: h } = imageData;

  const ancresPx = ancresNormalisees.map((p) => ({ x: p.x * w, y: p.y * h }));
  const segments = ancresPx.length - 1;
  const points = [];
  for (let i = 0; i < nbEchantillons; i++) {
    const t = i / (nbEchantillons - 1);
    const segF = t * segments;
    const seg = Math.min(segments - 1, Math.floor(segF));
    const localT = segF - seg;
    const a = ancresPx[seg];
    const b = ancresPx[seg + 1];
    points.push({ x: a.x + (b.x - a.x) * localT, y: a.y + (b.y - a.y) * localT });
  }

  const accroches = points.map((p, i) => {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const norme = Math.hypot(dx, dy) || 1;
    const perp = { x: -dy / norme, y: dx / norme };
    return accrocherPoint(data, w, h, p, perp, rayonRecherchePx);
  });

  const lisses = accroches.map((p, i) => {
    if (i === 0 || i === accroches.length - 1) return p;
    const prev = accroches[i - 1];
    const next = accroches[i + 1];
    return { x: (prev.x + p.x * 2 + next.x) / 4, y: (prev.y + p.y * 2 + next.y) / 4 };
  });

  return lisses.map((p) => ({ x: p.x / w, y: p.y / h }));
}
