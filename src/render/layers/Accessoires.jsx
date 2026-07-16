import { CX, Y_YEUX } from "../formes";

const cx = CX;

function Chapeau({ couleur }) {
  return (
    <g>
      <ellipse cx={cx} cy="46" rx="88" ry="14" fill={couleur} />
      <path d={`M ${cx - 50} 46 Q ${cx - 46} -6 ${cx} -10 Q ${cx + 46} -6 ${cx + 50} 46 Z`} fill={couleur} />
      <rect x={cx - 50} y="38" width="100" height="12" fill="#00000030" />
    </g>
  );
}

function Bandana({ couleur }) {
  return (
    <g>
      <path d={`M ${cx - 92} 60 Q ${cx} 24 ${cx + 92} 60 L ${cx + 92} 40 Q ${cx} 6 ${cx - 92} 40 Z`} fill={couleur} />
      <path d={`M ${cx + 80} 50 L ${cx + 118} 62 L ${cx + 96} 70 Z`} fill={couleur} opacity="0.85" />
    </g>
  );
}

function Lunettes({ couleur }) {
  const y = Y_YEUX;
  return (
    <g stroke={couleur} strokeWidth="4" fill="none">
      <circle cx={cx - 42} cy={y} r="19" />
      <circle cx={cx + 42} cy={y} r="19" />
      <line x1={cx - 23} y1={y} x2={cx + 23} y2={y} />
      <line x1={cx - 61} y1={y - 2} x2={cx - 74} y2={y - 8} />
      <line x1={cx + 61} y1={y - 2} x2={cx + 74} y2={y - 8} />
    </g>
  );
}

function Cicatrice() {
  return (
    <path
      d={`M ${cx + 30} 95 L ${cx + 44} 150`}
      stroke="#c98a95"
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.8"
    />
  );
}

function BoucleOreille({ couleur }) {
  return <circle cx={cx + 90} cy="182" r="4.5" fill={couleur} />;
}

export default function Accessoires({ liste, couleurs }) {
  return (
    <g>
      {liste.includes("cicatrice") && <Cicatrice />}
      {liste.includes("boucle") && <BoucleOreille couleur={couleurs.boucle || "#e8c460"} />}
      {liste.includes("lunettes") && <Lunettes couleur={couleurs.lunettes || "#241a2e"} />}
      {liste.includes("bandana") && <Bandana couleur={couleurs.bandana || "#b1372f"} />}
      {liste.includes("chapeau") && <Chapeau couleur={couleurs.chapeau || "#3a3038"} />}
    </g>
  );
}
