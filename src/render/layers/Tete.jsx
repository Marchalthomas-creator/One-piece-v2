import { CX, Y_BOUCHE, cheminTete, cheminCou } from "../formes";

export default function Tete({ formeId, idGradPeau, avecJoues }) {
  return (
    <g>
      <path d={cheminCou()} fill={`url(#${idGradPeau})`} />
      <path d={cheminTete(formeId)} fill={`url(#${idGradPeau})`} stroke="#00000022" strokeWidth="1" />
      {/* petite marque de nez, style manga minimal */}
      <path d={`M ${CX - 2} ${Y_BOUCHE - 24} q -3 8 -1 12`} stroke="#00000030" strokeWidth="2" fill="none" strokeLinecap="round" />
      {avecJoues && (
        <>
          <ellipse cx={CX - 62} cy={Y_BOUCHE - 8} rx="10" ry="6" fill="#ff8fa3" opacity="0.35" />
          <ellipse cx={CX + 62} cy={Y_BOUCHE - 8} rx="10" ry="6" fill="#ff8fa3" opacity="0.35" />
        </>
      )}
    </g>
  );
}
