// Utilitaires pour dessiner les lignes de la main renvoyées par l'API
// (coordonnées normalisées 0-1, relatives à l'image envoyée).

export function parsePoints(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((p) => {
      if (Array.isArray(p) && p.length >= 2) return { x: Number(p[0]), y: Number(p[1]) };
      if (p && typeof p === "object") return { x: Number(p.x), y: Number(p.y) };
      return null;
    })
    .filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))
    .map((p) => ({ x: Math.min(1, Math.max(0, p.x)), y: Math.min(1, Math.max(0, p.y)) }));
}

// Courbe lissée (quadratique par morceaux) à travers une suite de points.
export function smoothPathD(points) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${mx} ${my}`;
  }
  const dernier = points[points.length - 1];
  d += ` L ${dernier.x} ${dernier.y}`;
  return d;
}

// viewBox SVG correspondant exactement à la portion visible d'une image
// affichée en object-cover dans un conteneur de ratio différent.
export function viewBoxCover(imgRatio, containerRatio) {
  if (!imgRatio || !Number.isFinite(imgRatio) || imgRatio === containerRatio) return "0 0 1 1";
  if (imgRatio > containerRatio) {
    const largeur = containerRatio / imgRatio;
    return `${(1 - largeur) / 2} 0 ${largeur} 1`;
  }
  const hauteur = imgRatio / containerRatio;
  return `0 ${(1 - hauteur) / 2} 1 ${hauteur}`;
}
