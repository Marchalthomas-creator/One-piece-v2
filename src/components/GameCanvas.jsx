import { useEffect, useRef, useState } from "react";
import { DuelEngine } from "../game/engine";
import Hud from "./Hud";
import GameOver from "./GameOver";

export default function GameCanvas({ onQuitter }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [hud, setHud] = useState(null);
  const [gameover, setGameover] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf;
    let dernier = performance.now();
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    function dimensionner() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (engineRef.current) engineRef.current.resize(w, h);
    }

    const engine = new DuelEngine(canvas.clientWidth, canvas.clientHeight);
    engineRef.current = engine;
    dimensionner();
    window.addEventListener("resize", dimensionner);

    let dernierHud = "";
    let etaitGameover = false;

    function boucle(now) {
      const dt = Math.min(0.05, (now - dernier) / 1000);
      dernier = now;
      engine.update(dt);

      ctx.save();
      ctx.scale(dpr, dpr);
      engine.draw(ctx);
      ctx.restore();

      // synchronise le HUD (seulement quand ça change)
      const h = engine.getHud();
      const cle = `${h.pv}|${h.score}|${h.combo}|${h.enemyIndex}|${h.enemyPv}|${h.ogi}|${h.ogiPrete}`;
      if (cle !== dernierHud) {
        dernierHud = cle;
        setHud(h);
      }
      if (h.etat === "gameover" && !etaitGameover) {
        etaitGameover = true;
        setGameover({ score: h.score, best: h.best, vagues: h.enemyIndex });
      }

      raf = requestAnimationFrame(boucle);
    }
    raf = requestAnimationFrame(boucle);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", dimensionner);
    };
  }, []);

  function tap(e) {
    e.preventDefault();
    engineRef.current?.tap();
  }

  function rejouer() {
    engineRef.current?.reset();
    setGameover(null);
  }

  return (
    <div className="relative w-full h-full" onPointerDown={tap}>
      <canvas ref={canvasRef} className="w-full h-full block" style={{ touchAction: "none" }} />
      {hud && !gameover && <Hud hud={hud} onQuitter={onQuitter} />}
      {gameover && <GameOver data={gameover} onRejouer={rejouer} onQuitter={onQuitter} />}
    </div>
  );
}
