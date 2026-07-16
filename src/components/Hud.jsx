export default function Hud({ hud, onQuitter }) {
  return (
    <>
      {/* haut : vies + score + adversaire */}
      <div className="absolute top-0 inset-x-0 p-4 flex items-start justify-between pointer-events-none">
        <div className="flex flex-col gap-1.5">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`text-xl leading-none transition-transform ${i < hud.pv ? "scale-100" : "scale-75 opacity-30"}`}
              >
                {i < hud.pv ? "❤️" : "🖤"}
              </span>
            ))}
          </div>
          <div className="text-white/50 text-[11px] uppercase tracking-widest">Adversaire {hud.enemyIndex + 1}</div>
          <div className="flex gap-0.5">
            {Array.from({ length: hud.enemyPvMax }).map((_, i) => (
              <span
                key={i}
                className="w-4 h-1.5 rounded-full"
                style={{ background: i < hud.enemyPv ? "#c65a5a" : "rgba(255,255,255,0.12)" }}
              />
            ))}
          </div>
        </div>

        <div className="text-right">
          <div className="text-white font-black text-2xl leading-none tabular-nums">{hud.score}</div>
          <div className="text-white/40 text-[11px] tabular-nums">meilleur {hud.best}</div>
          <button
            onClick={onQuitter}
            className="pointer-events-auto mt-2 text-white/40 text-xs border border-white/15 rounded-full px-3 py-1 active:bg-white/10"
          >
            Quitter
          </button>
        </div>
      </div>

      {/* combo */}
      {hud.combo >= 2 && (
        <div className="absolute top-20 inset-x-0 flex justify-center pointer-events-none">
          <div className="text-center">
            <span className="text-amber-300 font-black text-3xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              {hud.combo}
            </span>
            <span className="text-amber-300/70 text-sm ml-1 font-bold">COMBO</span>
          </div>
        </div>
      )}

      {/* jauge Ōgi en bas */}
      <div className="absolute bottom-0 inset-x-0 p-4 pointer-events-none">
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-bold tracking-widest ${hud.ogiPrete ? "text-amber-300 animate-pulse" : "text-white/40"}`}>
            奥義
          </span>
          <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full transition-all duration-200"
              style={{
                width: `${(hud.ogi / hud.ogiSeuil) * 100}%`,
                background: hud.ogiPrete ? "linear-gradient(90deg,#ffd95a,#ff9a3c)" : "#6b5aa8",
              }}
            />
          </div>
          {hud.ogiPrete && <span className="text-amber-300 text-[11px] font-bold animate-pulse">PRÊTE !</span>}
        </div>
      </div>
    </>
  );
}
