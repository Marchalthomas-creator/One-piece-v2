# ZAN — 斬 · Duel au sabre

Jeu de duel au sabre en un seul geste, esthétique manga plein écran, mobile-first.
Pare au dernier instant, enchaîne les parades parfaites, déchaîne ton 奥義.

Personnages **originaux** (aucune référence à une œuvre existante).

## Concept

L'adversaire (silhouette à contre-jour) télégraphie une attaque et un repère de
timing se referme. Touche l'écran au bon moment :

- **PARFAIT** → tu pares et contres : figure d'impact plein écran (traits de
  concentration, encre, kanji géant, flash, secousse, son, vibration), l'ennemi
  encaisse, ton combo monte.
- **BLOQUÉ** (bon timing) → tu pares sans dégâts.
- **TROP TÔT / TOUCHÉ** → tu prends le coup, tu perds un cœur.

Enchaîne les parfaites pour charger la jauge **奥義 (Ōgi)** et déclencher une
technique secrète dévastatrice. Les adversaires s'enchaînent, de plus en plus
rapides. Survis le plus longtemps possible et bats ton meilleur score.

## Pourquoi c'est premium sans dessin d'artiste

Tout est **dessiné géométriquement sur un canvas 2D**. Le langage visuel du
manga — trames de demi-teintes, traits de concentration (集中線), éclaboussures
d'encre, onomatopées, silhouettes à contre-jour — est graphique, pas illustratif,
donc entièrement reproductible en code. Les sons sont **synthétisés** (Web Audio),
aucun fichier audio.

## Stack

- Vite + React (menus / HUD)
- Canvas 2D + boucle `requestAnimationFrame` (scène, combat, effets)
- Web Audio API (sons synthétisés), `navigator.vibrate` (haptique)

## Démarrage local

```bash
npm install
npm run dev
```

## Structure

- `src/game/effects.js` — boîte à outils d'effets manga (trames, traits, encre, kanji, slash, flash)
- `src/game/duelists.js` — silhouettes des bretteurs
- `src/game/scene.js` — composition de la scène (fond + silhouettes)
- `src/game/audio.js` — synthèse sonore
- `src/game/engine.js` — machine à états, timing, combat, combos, Ōgi, score
- `src/components/` — canvas de jeu, HUD, écran titre, game over

## Pistes suivantes

Attaques combo multi-taps, boss avec patterns, déblocage de sabres/skins,
tableau des scores, musique de fond synthétisée.
