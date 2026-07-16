import { CX, Y_YEUX } from "../formes";

function UnOeil({ miroir, ouverture, idGradIris }) {
  const signe = miroir ? -1 : 1;
  const cx = CX + signe * 42;
  const cy = Y_YEUX;
  const largeur = 30;
  const hauteur = Math.max(3, 22 * ouverture);
  const rIris = Math.min(9, hauteur / 2 + 1);
  const rPupille = Math.min(4, hauteur / 4 + 0.5);

  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={largeur / 2} ry={hauteur / 2} fill="#fdf8f0" />
      {hauteur > 5 && (
        <>
          <circle cx={cx + signe * 2} cy={cy} r={rIris} fill={`url(#${idGradIris})`} />
          <circle cx={cx + signe * 2} cy={cy} r={rPupille} fill="#221a2b" />
          <circle cx={cx + signe * 2 - 3} cy={cy - Math.min(4, hauteur / 3)} r="2.1" fill="#fff" opacity="0.95" />
          <circle cx={cx + signe * 5} cy={cy + Math.min(3, hauteur / 4)} r="1.1" fill="#fff" opacity="0.7" />
        </>
      )}
      <path
        d={`M ${cx - largeur / 2} ${cy - hauteur / 2} Q ${cx} ${cy - hauteur / 2 - 5} ${cx + largeur / 2} ${cy - hauteur / 2}`}
        stroke="#241a2e"
        strokeWidth="3.4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

export default function Yeux({ ouverture, couleurIris, idGradIris }) {
  return (
    <g>
      <UnOeil miroir={false} ouverture={ouverture} couleurIris={couleurIris} idGradIris={idGradIris} />
      <UnOeil miroir={true} ouverture={ouverture} couleurIris={couleurIris} idGradIris={idGradIris} />
    </g>
  );
}
