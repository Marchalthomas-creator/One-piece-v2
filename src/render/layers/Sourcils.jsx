import { cheminSourcil, angleSourcils } from "../formes";

export default function Sourcils({ expressionId, couleur }) {
  const angle = angleSourcils(expressionId);
  const decalageY = expressionId === "surprise" ? -6 : expressionId === "colere" ? 3 : 0;
  return (
    <g fill={couleur}>
      <path d={cheminSourcil(false, { angle, decalageY })} />
      <path d={cheminSourcil(true, { angle, decalageY })} />
    </g>
  );
}
