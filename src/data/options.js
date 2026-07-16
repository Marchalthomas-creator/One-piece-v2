// Catalogues d'options de personnalisation. Chaque option a un id (utilisé
// par le moteur de rendu), un nom affiché, et pour les options colorables
// une liste de couleurs proposées.

export const FORMES_VISAGE = [
  { id: "ovale", nom: "Ovale" },
  { id: "ronde", nom: "Ronde" },
  { id: "carree", nom: "Carrée" },
  { id: "anguleuse", nom: "Anguleuse" },
];

export const EXPRESSIONS = [
  { id: "joyeux", nom: "Joyeux" },
  { id: "determine", nom: "Déterminé" },
  { id: "colere", nom: "En colère" },
  { id: "sournois", nom: "Sournois" },
  { id: "surprise", nom: "Surpris" },
];

export const COIFFURES = [
  { id: "courts_ebouriffes", nom: "Courts ébouriffés" },
  { id: "longs_raie_milieu", nom: "Longs, raie au milieu" },
  { id: "bataille", nom: "En bataille" },
  { id: "mi_longs_coiffes", nom: "Mi-longs coiffés" },
  { id: "attaches", nom: "Attachés" },
];

export const TENUES = [
  { id: "veste_ouverte", nom: "Veste ouverte" },
  { id: "chemise_gilet", nom: "Chemise et gilet" },
  { id: "kimono", nom: "Kimono" },
  { id: "costume_cravate", nom: "Costume cravate" },
  { id: "veste_militaire", nom: "Veste militaire" },
  { id: "blouse", nom: "Blouse" },
];

export const ACCESSOIRES = [
  { id: "chapeau", nom: "Chapeau", colorable: true },
  { id: "bandana", nom: "Bandana", colorable: true },
  { id: "lunettes", nom: "Lunettes", colorable: true },
  { id: "cicatrice", nom: "Cicatrice", colorable: false },
  { id: "boucle", nom: "Boucle d'oreille", colorable: true },
];

export const PALETTE_PEAU = ["#f2c29b", "#e8b48a", "#d99e72", "#c98858", "#b5713f", "#f0d5b0"];
export const PALETTE_CHEVEUX = ["#1c1c22", "#3a2a1e", "#5a3ea8", "#d97b2b", "#274e3a", "#7a2c40", "#e8c460", "#a8d1e8", "#e8e4da"];
export const PALETTE_YEUX = ["#3a3a3a", "#5a3ea8", "#2f8f6d", "#8a5a2a", "#5a7ab8", "#4a9bd1", "#7a2c40"];
export const PALETTE_TENUE = ["#b1372f", "#1f3a5f", "#5c6b4a", "#1a1a22", "#7a2c40", "#e8e4da", "#f4ede0", "#3a3038"];
