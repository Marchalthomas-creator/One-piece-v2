// Utilitaires couleur pour un ombrage à trois tons (ombre / base / lumière)
// façon cel-shading anime, appliqué en dégradé sur chaque forme.

function hexVersRgb(hex) {
  const n = hex.replace("#", "");
  const v = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
  const num = parseInt(v, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbVersHex({ r, g, b }) {
  const c = (x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

function melanger(hexA, hexB, t) {
  const a = hexVersRgb(hexA);
  const b = hexVersRgb(hexB);
  return rgbVersHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

export function tonsOmbrage(base) {
  return {
    ombre: melanger(base, "#000000", 0.35),
    base,
    lumiere: melanger(base, "#ffffff", 0.4),
  };
}
