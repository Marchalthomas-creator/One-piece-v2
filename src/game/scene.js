import { halftoneGradient, speedLines } from "./effects";
import { drawEnemy, drawPlayerForeground } from "./duelists";

// Décor de fond : dégradé nocturne + trame + sol.
export function drawBackground(ctx, W, H, ambiance = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#241d33");
  g.addColorStop(0.5, "#161425");
  g.addColorStop(1, "#0a0a0f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // lune / halo derrière l'ennemi
  const lune = ctx.createRadialGradient(W / 2, H * 0.34, 20, W / 2, H * 0.34, W * 0.55);
  lune.addColorStop(0, `rgba(200,180,240,${0.16 + ambiance * 0.1})`);
  lune.addColorStop(1, "rgba(200,180,240,0)");
  ctx.fillStyle = lune;
  ctx.fillRect(0, 0, W, H);

  // trame au sol
  halftoneGradient(ctx, 0, H * 0.62, W, H * 0.38, { opacite: 0.16, couleur: "#000", pas: 11 });

  // ligne d'horizon / pont du navire
  ctx.save();
  ctx.strokeStyle = "rgba(120,100,160,0.25)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const y = H * 0.7 + i * 14;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y + (i - 3) * 6);
    ctx.stroke();
  }
  ctx.restore();
}

// Compose la scène complète (hors effets d'impact plein écran).
export function drawScene(ctx, W, H, etat) {
  const { enemyPose, secousse = 0, tension = 0, teinteEnnemi } = etat;
  drawBackground(ctx, W, H, tension);

  // traits de concentration subtils quand la tension monte (télégraphe)
  if (tension > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.5, tension);
    speedLines(ctx, W / 2, H * 0.34, 150, Math.max(W, H), { n: 90, couleur: "#0a0a0f", seed: 42 });
    ctx.restore();
  }

  const echelle = Math.min(W, H) / 320;
  drawEnemy(ctx, W / 2, H * 0.36, echelle * 1.05, enemyPose, teinteEnnemi);
  drawPlayerForeground(ctx, W, H, secousse);
}
