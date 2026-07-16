import { CX } from "../formes";

const Y_EPAULE = 258;
const Y_BAS = 420;

export function cheminTorse() {
  return `M ${CX - 98} ${Y_BAS}
    L ${CX - 88} ${Y_EPAULE + 28}
    Q ${CX - 74} ${Y_EPAULE + 4} ${CX - 42} ${Y_EPAULE - 4}
    L ${CX - 22} ${Y_EPAULE - 14}
    Q ${CX} ${Y_EPAULE - 20} ${CX + 22} ${Y_EPAULE - 14}
    L ${CX + 42} ${Y_EPAULE - 4}
    Q ${CX + 74} ${Y_EPAULE + 4} ${CX + 88} ${Y_EPAULE + 28}
    L ${CX + 98} ${Y_BAS}
    Z`;
}

function DetailTenue({ style, couleurAccent }) {
  const cx = CX;
  switch (style) {
    case "veste_ouverte":
      return (
        <g>
          <path d={`M ${cx} ${Y_EPAULE - 4} L ${cx - 24} ${Y_BAS} L ${cx} ${Y_BAS - 44} L ${cx + 24} ${Y_BAS} Z`} fill="#e7dcc8" />
          <path
            d={`M ${cx - 38} ${Y_EPAULE - 14} L ${cx} ${Y_EPAULE - 2} L ${cx - 10} ${Y_EPAULE + 36} L ${cx - 48} ${Y_EPAULE + 10} Z`}
            fill="#00000030"
          />
          <path
            d={`M ${cx + 38} ${Y_EPAULE - 14} L ${cx} ${Y_EPAULE - 2} L ${cx + 10} ${Y_EPAULE + 36} L ${cx + 48} ${Y_EPAULE + 10} Z`}
            fill="#00000030"
          />
          <circle cx={cx - 8} cy={Y_BAS - 60} r="3" fill={couleurAccent} />
          <circle cx={cx - 8} cy={Y_BAS - 30} r="3" fill={couleurAccent} />
        </g>
      );
    case "chemise_gilet":
      return (
        <g>
          <path d={`M ${cx - 24} ${Y_EPAULE - 10} L ${cx} ${Y_EPAULE + 20} L ${cx + 24} ${Y_EPAULE - 10} L ${cx + 14} ${Y_EPAULE - 16} L ${cx} ${Y_EPAULE - 2} L ${cx - 14} ${Y_EPAULE - 16} Z`} fill="#f4ede0" />
          <line x1={cx} y1={Y_EPAULE + 20} x2={cx} y2={Y_BAS - 20} stroke="#00000025" strokeWidth="2" />
        </g>
      );
    case "kimono":
      return (
        <g>
          <path d={`M ${cx - 88} ${Y_EPAULE + 26} L ${cx + 10} ${Y_BAS} L ${cx - 6} ${Y_BAS} L ${cx - 70} ${Y_EPAULE + 30} Z`} fill="#00000018" />
          <rect x={cx - 14} y={Y_EPAULE + 46} width="28" height="16" rx="2" fill={couleurAccent} />
        </g>
      );
    case "costume_cravate":
      return (
        <g>
          <path d={`M ${cx - 22} ${Y_EPAULE - 10} L ${cx} ${Y_EPAULE + 16} L ${cx + 22} ${Y_EPAULE - 10} L ${cx + 12} ${Y_EPAULE - 16} L ${cx} ${Y_EPAULE - 4} L ${cx - 12} ${Y_EPAULE - 16} Z`} fill="#f4ede0" />
          <path d={`M ${cx - 6} ${Y_EPAULE + 6} L ${cx + 6} ${Y_EPAULE + 6} L ${cx + 4} ${Y_EPAULE + 20} L ${cx} ${Y_EPAULE + 28} L ${cx - 4} ${Y_EPAULE + 20} Z`} fill={couleurAccent} />
        </g>
      );
    case "veste_militaire":
      return (
        <g>
          <line x1={cx} y1={Y_EPAULE - 6} x2={cx} y2={Y_BAS - 10} stroke="#00000030" strokeWidth="2.5" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={cx} cy={Y_EPAULE + 24 + i * 26} r="3.2" fill="#e8d9a0" />
          ))}
          <rect x={cx - 96} y={Y_EPAULE + 20} width="22" height="10" rx="2" fill={couleurAccent} />
          <rect x={cx + 74} y={Y_EPAULE + 20} width="22" height="10" rx="2" fill={couleurAccent} />
        </g>
      );
    case "blouse":
      return (
        <g>
          <path d={`M ${cx - 20} ${Y_EPAULE - 8} Q ${cx} ${Y_EPAULE + 12} ${cx + 20} ${Y_EPAULE - 8} L ${cx + 14} ${Y_EPAULE - 16} Q ${cx} ${Y_EPAULE - 6} ${cx - 14} ${Y_EPAULE - 16} Z`} fill="#f4ede0" />
          <rect x={cx - 60} y={Y_EPAULE + 46} width="18" height="20" rx="2" fill={couleurAccent} opacity="0.7" />
        </g>
      );
    default:
      return null;
  }
}

export default function Corps({ style, idGradTenue, couleurAccent }) {
  return (
    <g>
      <path d={cheminTorse()} fill={`url(#${idGradTenue})`} />
      <DetailTenue style={style} couleurAccent={couleurAccent} />
    </g>
  );
}

export { Y_EPAULE };
