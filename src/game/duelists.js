// Silhouettes des bretteurs, à contre-jour (le style silhouette + effets
// d'encre se lit comme du vrai manga et évite tout dessin de visage détaillé).
// L'ennemi est un bretteur pirate : long manteau qui flotte, tricorne, sabre
// courbe. Le tout composé de courbes pour un rendu vivant, pas géométrique.

function silhouetteEnnemi(ctx, x, y, s, poseBras, vent) {
  // vent : phase d'ondulation du manteau/pans (0..1) pour l'animation
  const fl = Math.sin(vent * Math.PI * 2) * 6 * s;

  // ── Manteau : buste large aux épaules, taille marquée, bas évasé + pans ──
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y - 36 * s); // épaule gauche
  ctx.quadraticCurveTo(x - 40 * s, y - 6 * s, x - 22 * s, y + 18 * s); // flanc gauche
  // pan de manteau gauche qui vole
  ctx.quadraticCurveTo(x - 40 * s - fl, y + 60 * s, x - 30 * s - fl, y + 104 * s);
  ctx.lineTo(x - 12 * s, y + 96 * s);
  ctx.quadraticCurveTo(x - 6 * s, y + 60 * s, x - 8 * s, y + 30 * s);
  ctx.lineTo(x + 8 * s, y + 30 * s);
  ctx.quadraticCurveTo(x + 6 * s, y + 62 * s, x + 14 * s, y + 100 * s);
  // pan droit qui vole
  ctx.lineTo(x + 34 * s + fl, y + 106 * s);
  ctx.quadraticCurveTo(x + 40 * s + fl, y + 56 * s, x + 22 * s, y + 18 * s);
  ctx.quadraticCurveTo(x + 40 * s, y - 6 * s, x + 30 * s, y - 36 * s); // flanc droit
  ctx.quadraticCurveTo(x, y - 48 * s, x - 30 * s, y - 36 * s); // épaules (col)
  ctx.closePath();
  ctx.fill();

  // jambes (bottes) sous le manteau
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y + 60 * s);
  ctx.lineTo(x - 20 * s, y + 118 * s);
  ctx.lineTo(x - 6 * s, y + 118 * s);
  ctx.lineTo(x - 2 * s, y + 66 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 14 * s, y + 60 * s);
  ctx.lineTo(x + 24 * s, y + 118 * s);
  ctx.lineTo(x + 38 * s, y + 116 * s);
  ctx.lineTo(x + 22 * s, y + 62 * s);
  ctx.closePath();
  ctx.fill();

  // ── Cou + tête ──
  ctx.beginPath();
  ctx.arc(x + 2 * s, y - 54 * s, 13 * s, 0, Math.PI * 2);
  ctx.fill();

  // ── Tricorne (chapeau de pirate) ──
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, y - 62 * s);
  ctx.quadraticCurveTo(x - 6 * s, y - 88 * s, x + 26 * s, y - 74 * s);
  ctx.quadraticCurveTo(x + 12 * s, y - 70 * s, x + 14 * s, y - 62 * s);
  ctx.quadraticCurveTo(x - 4 * s, y - 72 * s, x - 22 * s, y - 62 * s);
  ctx.closePath();
  ctx.fill();

  // ── Bras + sabre courbe ──
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ctx.fillStyle;
  const epX = x + 26 * s;
  const epY = y - 30 * s;
  let mainX, mainY, angLame;
  if (poseBras > 0.5) {
    // armé au-dessus de la tête
    mainX = x + 10 * s;
    mainY = y - 82 * s;
    angLame = -1.15;
  } else if (poseBras < -0.5) {
    // frappe descendante
    mainX = x + 34 * s;
    mainY = y + 18 * s;
    angLame = 0.9;
  } else {
    // garde
    mainX = x + 46 * s;
    mainY = y - 14 * s;
    angLame = -0.5;
  }
  // bras (deux segments)
  ctx.lineWidth = 9 * s;
  ctx.beginPath();
  ctx.moveTo(epX, epY);
  ctx.quadraticCurveTo((epX + mainX) / 2 + 6 * s, (epY + mainY) / 2, mainX, mainY);
  ctx.stroke();

  // sabre courbe (cutlass) : arc effilé
  ctx.lineWidth = 5 * s;
  const L = 78 * s;
  const bx = mainX + Math.cos(angLame) * L;
  const by = mainY + Math.sin(angLame) * L;
  const cbx = mainX + Math.cos(angLame - 0.4) * L * 0.6;
  const cby = mainY + Math.sin(angLame - 0.4) * L * 0.6;
  ctx.beginPath();
  ctx.moveTo(mainX, mainY);
  ctx.quadraticCurveTo(cbx, cby, bx, by);
  ctx.stroke();
  // garde du sabre
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(mainX, mainY, 6 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  return { mainX, mainY, bx, by };
}

export function drawEnemy(ctx, cx, cy, echelle, pose, teinte = "#08080d") {
  ctx.save();
  ctx.translate((pose.decalageX || 0), 0);
  ctx.translate(cx, cy);
  ctx.rotate(pose.penche || 0);
  ctx.translate(-cx, -cy);

  // rim light derrière la silhouette
  const g = ctx.createRadialGradient(cx, cy - 10 * echelle, 8, cx, cy - 10 * echelle, 150 * echelle);
  g.addColorStop(0, "rgba(170,140,220,0.4)");
  g.addColorStop(1, "rgba(170,140,220,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - 180 * echelle, cy - 180 * echelle, 360 * echelle, 360 * echelle);

  ctx.fillStyle = teinte;
  const info = silhouetteEnnemi(ctx, cx, cy, echelle, pose.bras, pose.vent || 0);
  ctx.restore();
  return info;
}

// Joueur : grande silhouette au premier plan en bas, vue de dos (plan
// par-dessus l'épaule), avec la garde du sabre tenue devant.
export function drawPlayerForeground(ctx, W, H, secousse = 0) {
  ctx.save();
  ctx.fillStyle = "#040406";
  ctx.beginPath();
  ctx.moveTo(-20, H + 20);
  ctx.quadraticCurveTo(W * 0.18, H * 0.84 + secousse, W * 0.38, H * 0.92);
  ctx.quadraticCurveTo(W * 0.46, H * 0.98, W * 0.5, H * 0.9);
  ctx.quadraticCurveTo(W * 0.54, H * 0.98, W * 0.64, H * 0.9);
  ctx.quadraticCurveTo(W * 0.84, H * 0.82 + secousse, W + 20, H + 20);
  ctx.closePath();
  ctx.fill();

  // épaule saillante (relief)
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.9, W * 0.16, H * 0.05, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // manche + garde du sabre tenu, remontant dans le cadre
  ctx.strokeStyle = "#040406";
  ctx.lineCap = "round";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(W * 0.72, H + 10);
  ctx.lineTo(W * 0.6, H * 0.8 + secousse);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(W * 0.53, H * 0.83 + secousse);
  ctx.lineTo(W * 0.67, H * 0.81 + secousse);
  ctx.stroke();
  ctx.restore();
}
