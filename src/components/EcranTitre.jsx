import { useEffect, useRef } from "react";
import { speedLines, halftoneGradient, impactText, slash } from "../game/effects";

export default function EcranTitre({ onJouer }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    ctx.scale(dpr, dpr);

    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#2a2038");
    g.addColorStop(0.55, "#161227");
    g.addColorStop(1, "#0a0a0f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    speedLines(ctx, w / 2, h * 0.4, 90, Math.max(w, h), { n: 100, couleur: "#0a0a0f", seed: 3 });
    halftoneGradient(ctx, 0, h * 0.55, w, h * 0.45, { opacite: 0.14, couleur: "#000" });
    slash(ctx, -20, h * 0.52, w + 20, h * 0.28, 14, {});
    impactText(ctx, "斬", w / 2, h * 0.4, Math.min(w, h) * 0.62, { rotation: -0.06, remplissage: "#fff" });
  }, []);

  return (
    <div className="relative w-full h-full">
      <canvas ref={ref} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-16 px-8">
        <div className="text-center mb-auto mt-16">
          <p className="text-amber-300/80 tracking-[0.5em] text-xs uppercase">Duel au sabre</p>
        </div>
        <p className="text-white/60 text-center text-sm mb-8 max-w-xs leading-relaxed">
          Un seul geste. Pare au dernier instant, enchaîne les parades parfaites et déchaîne ton{" "}
          <span className="text-amber-300 font-semibold">奥義</span>.
        </p>
        <button
          onClick={onJouer}
          className="w-full max-w-xs py-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-xl active:scale-95 transition-transform shadow-[0_8px_30px_rgba(255,160,60,0.35)]"
        >
          COMMENCER
        </button>
        <p className="text-white/30 text-xs mt-5">Prototype — personnages originaux</p>
      </div>
    </div>
  );
}
