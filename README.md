# Klip — éditeur photo & vidéo dans le navigateur

Un éditeur de montage inspiré de CapCut, 100% client-side (React + Canvas + Web Audio + MediaRecorder + ffmpeg.wasm).

## Fonctionnalités (MVP)

- Import de photos, vidéos et musiques (glisser-déposer / sélecteur de fichiers)
- Enregistrement de voix off directement depuis le micro
- Timeline multi-pistes (vidéo/photo, musique, voix off, texte) : déplacer, découper (trim), diviser (split), supprimer
- Aperçu en temps réel (compositing sur `<canvas>`, mixage audio via Web Audio API)
- Superpositions de texte/titres (couleur, taille, position, fondu)
- Export du montage final en `.webm` (capture temps réel du canvas + de l'audio mixé), avec conversion optionnelle en `.mp4` via ffmpeg.wasm

## Développement

```bash
npm install
npm run dev
```

## Build de production

```bash
npm run build
npm run preview
```

## Limites connues / pistes d'amélioration

- L'export tourne en temps réel (durée de l'export ≈ durée du montage) ; un export accéléré nécessiterait un vrai rendu ffmpeg (filtres de compositing côté serveur ou frame-by-frame).
- Une seule piste vidéo/photo, une piste musique, une piste voix off, une piste texte (pas de pistes multiples/superposées).
- Pas de sauvegarde de projet (tout est en mémoire, perdu au rechargement) — à ajouter via IndexedDB.
- Pas de transitions, filtres couleur ni vitesse (ralenti/accéléré) pour l'instant.
