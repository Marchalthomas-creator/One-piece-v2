export default function GameOver({ data, onRejouer, onQuitter }) {
  const record = data.score > 0 && data.score >= data.best;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm px-8">
      <p className="text-red-400/80 text-sm tracking-[0.4em] uppercase mb-2">Terrassé</p>
      <h2 className="text-white font-black text-5xl mb-1" style={{ fontFamily: "system-ui" }}>
        討たれた
      </h2>
      {record && <p className="text-amber-300 text-sm font-bold mb-4 animate-pulse">✦ Nouveau record ✦</p>}

      <div className="w-full max-w-xs bg-white/5 rounded-2xl p-5 mt-4 mb-6 border border-white/10">
        <Ligne label="Score" valeur={data.score} gros />
        <Ligne label="Adversaires vaincus" valeur={data.vagues} />
        <Ligne label="Meilleur score" valeur={data.best} />
      </div>

      <button
        onClick={onRejouer}
        className="w-full max-w-xs py-3.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-black font-bold text-lg active:scale-95 transition-transform"
      >
        Rejouer
      </button>
      <button onClick={onQuitter} className="mt-3 text-white/50 text-sm active:text-white">
        Menu principal
      </button>
    </div>
  );
}

function Ligne({ label, valeur, gros }) {
  return (
    <div className="flex justify-between items-baseline py-1.5">
      <span className="text-white/50 text-sm">{label}</span>
      <span className={`text-white tabular-nums ${gros ? "font-black text-2xl" : "font-semibold"}`}>{valeur}</span>
    </div>
  );
}
