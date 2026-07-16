import { tonsOmbrage } from "./couleurs";

// Dégradé diagonal à 3 tons (lumière en haut-gauche, cohérent sur tout le
// personnage) — c'est ce dégradé, plus que le tracé lui-même, qui donne le
// rendu "premium" plutôt qu'un aplat plat.
export default function Degrade({ id, base }) {
  const { ombre, lumiere } = tonsOmbrage(base);
  return (
    <linearGradient id={id} x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stopColor={lumiere} />
      <stop offset="45%" stopColor={base} />
      <stop offset="100%" stopColor={ombre} />
    </linearGradient>
  );
}
