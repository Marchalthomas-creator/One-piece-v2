# Mon Équipage — prototype v1

Customizer de personnage façon manga pirate, mobile-first. Choisis un archétype original (aucune licence existante), personnalise-le entièrement (visage, expression, coiffure, tenue, accessoires), puis exporte ou partage le résultat.

## Stack

- Vite + React, rendu 100% vectoriel (SVG codé à la main, pas d'assets images)
- Ombrage à trois tons (ombre/base/lumière) en dégradé diagonal sur chaque pièce, pour un rendu plus travaillé qu'un aplat plat
- Export PNG via un `<canvas>` (le SVG est sérialisé puis redessiné dessus)

## Démarrage local

```bash
npm install
npm run dev
```

## Structure

- `src/render/` — moteur de rendu : formes géométriques (`formes.js`), dégradés (`Degrade.jsx`), calques (`layers/`), composeur final (`Personnage.jsx`)
- `src/data/` — catalogues d'options et les 6 archétypes de départ
- `src/components/` — les 3 écrans (Sélection, Atelier, Résultat) et les composants de sélection d'options

## Parcours

1. **Sélection** — 6 archétypes originaux, aperçu en direct
2. **Atelier** — personnage en grand + onglets (Visage / Expression / Coiffure / Tenue / Accessoires), chaque vignette d'option montre un aperçu réel du personnage courant
3. **Résultat** — export PNG ou partage (Web Share API si disponible), modifier ou recommencer

## Hors périmètre v1

Combats/quêtes, sauvegarde de plusieurs personnages, comptes utilisateur.
