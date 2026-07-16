// Générateurs de silhouettes (tracés SVG paramétrés) pour chaque partie du
// visage/corps. Centre du visage : cx=160, repères verticaux constants pour
// que toutes les pièces (yeux, sourcils, cheveux...) s'alignent entre elles
// quelle que soit la forme de visage choisie.

export const CX = 160;
export const Y_YEUX = 168;
export const Y_SOURCILS = 145;
export const Y_BOUCHE = 210;
export const Y_MENTON_BASE = 235;

const FORMES_VISAGE = {
  ovale: { largeurFront: 88, largeurJoue: 92, largeurMachoire: 66, yMenton: 238, rondeur: 1 },
  ronde: { largeurFront: 96, largeurJoue: 100, largeurMachoire: 88, yMenton: 224, rondeur: 1.35 },
  carree: { largeurFront: 92, largeurJoue: 98, largeurMachoire: 94, yMenton: 208, rondeur: 0.85 },
  anguleuse: { largeurFront: 80, largeurJoue: 84, largeurMachoire: 54, yMenton: 250, rondeur: 0.65 },
};

export function cheminTete(formeId) {
  const f = FORMES_VISAGE[formeId] || FORMES_VISAGE.ovale;
  const cx = CX;
  const yFront = 75;
  const yJoue = 150;
  const yMachoire = 195;
  const { largeurFront, largeurJoue, largeurMachoire, yMenton, rondeur } = f;
  const demiMenton = largeurMachoire * rondeur * 0.5;
  return `M ${cx - largeurFront} ${yFront + 20}
    C ${cx - largeurFront} ${yFront - 26}, ${cx - largeurFront * 0.45} ${yFront - 40}, ${cx} ${yFront - 40}
    C ${cx + largeurFront * 0.45} ${yFront - 40}, ${cx + largeurFront} ${yFront - 26}, ${cx + largeurFront} ${yFront + 20}
    C ${cx + largeurJoue} ${yJoue}, ${cx + largeurMachoire} ${yMachoire}, ${cx + demiMenton} ${yMenton}
    Q ${cx} ${yMenton + 16}, ${cx - demiMenton} ${yMenton}
    C ${cx - largeurMachoire} ${yMachoire}, ${cx - largeurJoue} ${yJoue}, ${cx - largeurFront} ${yFront + 20}
    Z`;
}

export function cheminCou() {
  return `M ${CX - 20} 204 L ${CX - 32} 256 L ${CX + 32} 256 L ${CX + 20} 204 Z`;
}

// Sourcils : un simple trait effilé, angle/position variables selon l'expression.
export function cheminSourcil(miroir, { angle = 0, decalageY = 0, longueur = 34, epaisseur = 6 } = {}) {
  const signe = miroir ? -1 : 1;
  const cx = CX + signe * 44;
  const cy = Y_SOURCILS + decalageY;
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a) * (longueur / 2) * signe;
  const dy = Math.sin(a) * (longueur / 2);
  const x1 = cx - dx;
  const y1 = cy - dy;
  const x2 = cx + dx;
  const y2 = cy + dy;
  const nx = -dy;
  const ny = dx;
  const k = epaisseur / longueur;
  return `M ${x1} ${y1}
    Q ${(x1 + x2) / 2 + nx * k} ${(y1 + y2) / 2 + ny * k}, ${x2} ${y2}
    Q ${(x1 + x2) / 2 - nx * k * 0.3} ${(y1 + y2) / 2 - ny * k * 0.3}, ${x1} ${y1}
    Z`;
}

const BOUCHES = {
  joyeux: `M ${CX - 22} ${Y_BOUCHE} Q ${CX} ${Y_BOUCHE + 22} ${CX + 22} ${Y_BOUCHE} Q ${CX} ${Y_BOUCHE + 12} ${CX - 22} ${Y_BOUCHE} Z`,
  determine: `M ${CX - 18} ${Y_BOUCHE} L ${CX + 18} ${Y_BOUCHE} L ${CX + 18} ${Y_BOUCHE + 5} L ${CX - 18} ${Y_BOUCHE + 5} Z`,
  colere: `M ${CX - 20} ${Y_BOUCHE + 6} Q ${CX} ${Y_BOUCHE - 6} ${CX + 20} ${Y_BOUCHE + 6} Q ${CX} ${Y_BOUCHE + 2} ${CX - 20} ${Y_BOUCHE + 6} Z`,
  sournois: `M ${CX - 20} ${Y_BOUCHE + 4} Q ${CX + 6} ${Y_BOUCHE + 16} ${CX + 24} ${Y_BOUCHE - 4} Q ${CX} ${Y_BOUCHE + 6} ${CX - 20} ${Y_BOUCHE + 4} Z`,
  surprise: `M ${CX} ${Y_BOUCHE} m -11 0 a 11 13 0 1 0 22 0 a 11 13 0 1 0 -22 0 Z`,
};

export function cheminBouche(expressionId) {
  return BOUCHES[expressionId] || BOUCHES.determine;
}

const OUVERTURE_YEUX = {
  joyeux: 0.85,
  determine: 1,
  colere: 0.9,
  sournois: 0.55,
  surprise: 1.3,
};

export function ouvertureYeux(expressionId) {
  return OUVERTURE_YEUX[expressionId] ?? 1;
}

const ANGLE_SOURCILS = {
  joyeux: 6,
  determine: 10,
  colere: 22,
  sournois: 14,
  surprise: -8,
};

export function angleSourcils(expressionId) {
  return ANGLE_SOURCILS[expressionId] ?? 8;
}
