export default function PaletteCouleur({ label, couleurs, valeur, onChoisir }) {
  return (
    <div className="mb-4">
      <p className="text-[11px] uppercase tracking-wider text-white/40 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {couleurs.map((c) => (
          <button
            key={c}
            onClick={() => onChoisir(c)}
            aria-label={c}
            className={`w-8 h-8 rounded-full border-2 transition-transform active:scale-90 ${
              valeur === c ? "border-white scale-110" : "border-white/20"
            }`}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}
