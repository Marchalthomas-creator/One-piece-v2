import { useId } from "react";
import Degrade from "./Degrade";
import Tete from "./layers/Tete";
import Sourcils from "./layers/Sourcils";
import Yeux from "./layers/Yeux";
import Bouche from "./layers/Bouche";
import Cheveux from "./layers/Cheveux";
import Corps from "./layers/Corps";
import Accessoires from "./layers/Accessoires";
import { ouvertureYeux } from "./formes";

export default function Personnage({ config, className }) {
  // Préfixe unique par instance : plusieurs personnages peuvent être affichés
  // en même temps (écran de sélection) et les <linearGradient id="..."> d'un
  // <svg> sont résolus au niveau du document entier, pas par élément — sans
  // préfixe, tous les personnages afficheraient les couleurs du premier.
  const prefixe = useId();
  const idPeau = `${prefixe}-peau`;
  const idCheveux = `${prefixe}-cheveux`;
  const idTenue = `${prefixe}-tenue`;
  const idIris = `${prefixe}-iris`;
  const idFond = `${prefixe}-fond`;

  return (
    <svg viewBox="0 0 320 420" className={className} role="img" aria-label="Aperçu du personnage">
      <defs>
        <Degrade id={idPeau} base={config.teintPeau} />
        <Degrade id={idCheveux} base={config.cheveuxCouleur} />
        <Degrade id={idTenue} base={config.tenueCouleur} />
        <Degrade id={idIris} base={config.yeuxCouleur} />
        <radialGradient id={idFond} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#2a2440" />
          <stop offset="100%" stopColor="#14101f" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="320" height="420" fill={`url(#${idFond})`} />

      <Cheveux style={config.cheveuxStyle} idGradCheveux={idCheveux} couche="arriere" />
      <Corps style={config.tenueStyle} idGradTenue={idTenue} couleurAccent={config.tenueAccent} />
      <Tete formeId={config.formeVisage} idGradPeau={idPeau} avecJoues={config.expression === "joyeux"} />
      <Sourcils expressionId={config.expression} couleur={config.cheveuxCouleur} />
      <Yeux ouverture={ouvertureYeux(config.expression)} couleurIris={config.yeuxCouleur} idGradIris={idIris} />
      <Bouche expressionId={config.expression} />
      <Cheveux style={config.cheveuxStyle} idGradCheveux={idCheveux} couche="avant" />
      <Accessoires liste={config.accessoires} couleurs={config.accessoiresCouleurs} />
    </svg>
  );
}
