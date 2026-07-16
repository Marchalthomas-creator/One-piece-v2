// ────────────────────────────────────────────────────────────────────────
// Boîte à outils d'effets manga — tout est dessiné géométriquement sur un
// canvas 2D. C'est le langage visuel du manga (trames, traits de vitesse,
// encre, onomatopées) qui donne le rendu premium, sans aucun dessin d'artiste.
// ────────────────────────────────────────────────────────────────────────

// PRNG déterministe pour des motifs reproductibles image après image
export function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ── Trame de demi-teintes (screentone) ──────────────────────────────────
export function halftone(ctx, x, y, w, h, { pas = 9, rMax = 3.2, couleur = "#000", opacite = 0.18, angle = 0.5 } = {}) {
  ctx.save();
  ctx.globalAlpha = opacite;
  ctx.fillStyle = couleur;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  const diag = Math.hypot(w, h);
  for (let i = -diag / 2; i < diag / 2; i += pas) {
    for (let j = -diag / 2; j < diag / 2; j += pas) {
      ctx.beginPath();
      ctx.arc(i, j, rMax, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Trame en dégradé : les points grossissent vers le bas (ombrage cel manga)
export function halftoneGradient(ctx, x, y, w, h, { pas = 10, couleur = "#000", opacite = 0.22 } = {}) {
  ctx.save();
  ctx.globalAlpha = opacite;
  ctx.fillStyle = couleur;
  for (let j = 0; j < h; j += pas) {
    const t = j / h;
    const r = 0.6 + t * 3.6;
    for (let i = 0; i < w; i += pas) {
      ctx.beginPath();
      ctx.arc(x + i, y + j, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ── Traits de concentration (集中線) — l'effet manga signature ───────────
export function speedLines(ctx, cx, cy, rInterieur, rExterieur, { n = 120, couleur = "#0a0a0f", seed = 1, largeur = 0.05 } = {}) {
  const rand = rng(seed);
  ctx.save();
  ctx.fillStyle = couleur;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.04;
    const l = largeur * (0.4 + rand() * 1.2);
    const rIn = rInterieur * (0.85 + rand() * 0.3);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a - l) * rExterieur, cy + Math.sin(a - l) * rExterieur);
    ctx.lineTo(cx + Math.cos(a + l) * rExterieur, cy + Math.sin(a + l) * rExterieur);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Traits de vitesse horizontaux (mouvement / vitesse latérale)
export function motionLines(ctx, x, y, w, h, { n = 24, couleur = "#fff", opacite = 0.5, seed = 3 } = {}) {
  const rand = rng(seed);
  ctx.save();
  ctx.globalAlpha = opacite;
  ctx.strokeStyle = couleur;
  for (let i = 0; i < n; i++) {
    const yy = y + rand() * h;
    const lw = 0.5 + rand() * 2.5;
    const len = w * (0.3 + rand() * 0.7);
    const xx = x + rand() * (w - len);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.lineTo(xx + len, yy);
    ctx.stroke();
  }
  ctx.restore();
}

// ── Éclaboussure d'encre procédurale ────────────────────────────────────
export function inkSplat(ctx, cx, cy, taille, { couleur = "#0a0a0f", seed = 7, gouttes = 14 } = {}) {
  const rand = rng(seed);
  ctx.save();
  ctx.fillStyle = couleur;
  // masse principale : cercle déformé par bruit
  ctx.beginPath();
  const pts = 22;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const r = taille * (0.62 + rand() * 0.5);
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  // gouttes projetées
  for (let i = 0; i < gouttes; i++) {
    const a = rand() * Math.PI * 2;
    const d = taille * (0.9 + rand() * 1.9);
    const r = taille * (0.04 + rand() * 0.16);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ── Trait de sabre (slash) : bande blanche effilée aux deux bouts ────────
export function slash(ctx, x1, y1, x2, y2, epaisseur, { couleur = "#fff" } = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  ctx.save();
  ctx.fillStyle = couleur;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx + nx * epaisseur, my + ny * epaisseur, x2, y2);
  ctx.quadraticCurveTo(mx - nx * epaisseur, my - ny * epaisseur, x1, y1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ── Onomatopée / kanji d'impact ─────────────────────────────────────────
export function impactText(ctx, texte, cx, cy, taille, { rotation = -0.08, remplissage = "#fff", contour = "#0a0a0f", contourLarge = 0.14 } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${taille}px "Hiragino Sans", "Yu Gothic", "Noto Sans CJK JP", system-ui, sans-serif`;
  ctx.lineJoin = "round";
  ctx.lineWidth = taille * contourLarge;
  ctx.strokeStyle = contour;
  ctx.strokeText(texte, 0, 0);
  ctx.fillStyle = remplissage;
  ctx.fillText(texte, 0, 0);
  ctx.restore();
}

// ── Flash radial (éclat d'impact) ───────────────────────────────────────
export function radialFlash(ctx, cx, cy, r, { couleur = "255,255,255", intensite = 1 } = {}) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(${couleur},${0.9 * intensite})`);
  g.addColorStop(0.4, `rgba(${couleur},${0.35 * intensite})`);
  g.addColorStop(1, `rgba(${couleur},0)`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

// ── Étoiles / éclats projetés (particules d'étincelles) ─────────────────
export function sparks(ctx, particules, { couleur = "#ffe08a" } = {}) {
  ctx.save();
  ctx.fillStyle = couleur;
  for (const p of particules) {
    ctx.globalAlpha = p.vie;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
