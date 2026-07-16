import { cheminBouche } from "../formes";

export default function Bouche({ expressionId }) {
  return <path d={cheminBouche(expressionId)} fill="#a8425a" stroke="#7a2c40" strokeWidth="1" />;
}
