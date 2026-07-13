# La Bonne Aventure — prototype v1

Application web mobile-first de chiromancie par IA : l'utilisateur photographie sa paume, Claude analyse la photo et génère une lecture personnalisée (Cœur, Tête, Vie, Destin).

Positionnement assumé : divertissement et introspection, jamais de prédiction réelle.

## Stack

- `web/` — front Vite + React + Tailwind (mobile-first)
- `server/` — petit serveur Node/Express qui appelle l'API Anthropic côté serveur (la clé API ne touche jamais le navigateur)

## Démarrage local

```bash
npm run install:all

cp server/.env.example server/.env
# éditez server/.env et renseignez ANTHROPIC_API_KEY

npm run dev
```

- Front : http://localhost:5173 (proxy `/api` → serveur sur le port 3001)
- Serveur : http://localhost:3001

## Parcours

1. **Accueil** — bouton "Photographier ma main"
2. **Analyse** — mise en scène de 8s minimum (rituel), photo dans un cadre en arche avec lignes dorées animées
3. **Lecture** — observation de la main, 4 volets (Cœur/Tête/Vie/Destin), carte finale avec 3 phrases à partager

## Robustesse serveur

- Extraction du JSON entre le premier `{` et le dernier `}` (tolérant aux backticks/texte parasite)
- `{"erreur": "main_illisible"}` → message clair renvoyé au front
- Timeout (30s) et erreurs explicites — jamais d'échec silencieux

## Hors périmètre v1

Carte partageable en image, compatibilité à deux mains, guidance quotidienne, abonnement, comptes.
