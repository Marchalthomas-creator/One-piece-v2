import { CX } from "../formes";

const cx = CX;

// Arc de fermeture partagé : redescend jusqu'à y≈88 au niveau des tempes
// pour garantir une couverture complète du crâne, quel que soit le style.
const FERMETURE = `Q ${cx + 74} 64 ${cx} 58 Q ${cx - 74} 64 ${cx - 90} 88`;

const ARRIERE = {
  courts_ebouriffes: null,
  longs_raie_milieu: `M ${cx - 90} 70 Q ${cx - 100} 220 ${cx - 70} 400 L ${cx - 40} 400 Q ${cx - 55} 220 ${cx - 62} 70 Z
    M ${cx + 90} 70 Q ${cx + 100} 220 ${cx + 70} 400 L ${cx + 40} 400 Q ${cx + 55} 220 ${cx + 62} 70 Z`,
  bataille: `M ${cx - 86} 90 Q ${cx - 96} 180 ${cx - 78} 230 L ${cx - 58} 220 Q ${cx - 70} 160 ${cx - 60} 90 Z
    M ${cx + 86} 90 Q ${cx + 96} 180 ${cx + 78} 230 L ${cx + 58} 220 Q ${cx + 70} 160 ${cx + 60} 90 Z`,
  mi_longs_coiffes: `M ${cx - 88} 80 Q ${cx - 104} 200 ${cx - 80} 300 L ${cx - 50} 296 Q ${cx - 66} 190 ${cx - 60} 80 Z
    M ${cx + 88} 80 Q ${cx + 104} 200 ${cx + 80} 300 L ${cx + 50} 296 Q ${cx + 66} 190 ${cx + 60} 80 Z`,
  attaches: `M ${cx + 78} 120 Q ${cx + 118} 180 ${cx + 96} 280 Q ${cx + 84} 320 ${cx + 100} 360 Q ${cx + 70} 330 ${cx + 66} 270 Q ${cx + 60} 190 ${cx + 62} 130 Z`,
};

const AVANT = {
  courts_ebouriffes: `M ${cx - 90} 88
    Q ${cx - 98} 34 ${cx - 66} 16 Q ${cx - 74} 34 ${cx - 60} 46
    Q ${cx - 50} 2 ${cx - 22} 4 Q ${cx - 32} 26 ${cx - 16} 44
    Q ${cx - 4} -4 ${cx + 24} 2 Q ${cx + 12} 24 ${cx + 26} 42
    Q ${cx + 38} 0 ${cx + 66} 10 Q ${cx + 56} 30 ${cx + 62} 46
    Q ${cx + 76} 10 ${cx + 98} 30 Q ${cx + 88} 46 ${cx + 90} 88
    ${FERMETURE} Z`,
  longs_raie_milieu: `M ${cx - 90} 88
    Q ${cx - 98} 30 ${cx - 40} 16 Q ${cx - 10} 8 ${cx} 26 Q ${cx + 10} 8 ${cx + 40} 16
    Q ${cx + 98} 30 ${cx + 90} 88
    ${FERMETURE} Z
    M ${cx + 46} 46 Q ${cx + 40} 92 ${cx + 30} 132 L ${cx + 18} 128 Q ${cx + 20} 74 ${cx + 6} 32 L ${cx - 6} 32
    Q ${cx - 20} 74 ${cx - 18} 128 L ${cx - 30} 132 Q ${cx - 40} 92 ${cx - 46} 46 Z`,
  bataille: `M ${cx - 92} 88
    Q ${cx - 100} 24 ${cx - 62} 12 Q ${cx - 70} 36 ${cx - 52} 44
    Q ${cx - 48} 4 ${cx - 20} 10 Q ${cx - 28} 32 ${cx - 12} 42
    Q ${cx - 6} 2 ${cx + 22} 8 Q ${cx + 12} 30 ${cx + 24} 42
    Q ${cx + 34} 6 ${cx + 60} 14 Q ${cx + 50} 34 ${cx + 54} 48
    Q ${cx + 78} 16 ${cx + 96} 40 Q ${cx + 84} 52 ${cx + 78} 62
    Q ${cx + 92} 60 ${cx + 90} 88
    ${FERMETURE} Z`,
  mi_longs_coiffes: `M ${cx - 90} 88
    Q ${cx - 98} 26 ${cx - 30} 12 Q ${cx + 20} 4 ${cx + 70} 28
    Q ${cx + 96} 40 ${cx + 90} 88
    ${FERMETURE} Z
    M ${cx + 58} 38 Q ${cx + 88} 58 ${cx + 74} 100 L ${cx + 60} 92 Q ${cx + 66} 62 ${cx + 48} 40 Z`,
  attaches: `M ${cx - 88} 88
    Q ${cx - 96} 26 ${cx - 44} 12 Q ${cx} -2 ${cx + 44} 14
    Q ${cx + 96} 26 ${cx + 90} 88
    ${FERMETURE} Z`,
};

export default function Cheveux({ style, idGradCheveux, couche }) {
  const d = couche === "arriere" ? ARRIERE[style] : AVANT[style];
  if (!d) return null;
  return <path d={d} fill={`url(#${idGradCheveux})`} stroke="#00000020" strokeWidth="1" />;
}
