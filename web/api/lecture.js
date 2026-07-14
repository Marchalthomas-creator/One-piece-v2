// Fonction serverless (Vercel) — aussi montée par le serveur Express local (server/index.js).
// La clé API reste toujours côté serveur : jamais renvoyée ni visible du navigateur.

export const maxDuration = 60;

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const TIMEOUT_MS = 30000;

const SYSTEM_PROMPT = `Tu es une chiromancienne d'exception : cultivée, précise, à la plume magnifique. Tu analyses la photo d'une main et rédiges une lecture en français, vouvoiement.

RÈGLES ABSOLUES :
- Décris d'abord ce que tu VOIS réellement sur cette main précise (longueur et profondeur apparentes des lignes, forme de la paume, doigts) — c'est ce qui rend la lecture crédible et personnelle.
- Ton mystique mais intelligent, jamais kitsch, jamais de clichés de foire.
- AUCUN fatalisme : jamais de prédiction négative sur la santé, la mort, l'échec. Toujours une lecture valorisante, orientée introspection et potentiel.
- Chaque volet : 50 à 70 mots, dense et évocateur.
- Si un prénom, un âge et/ou une préoccupation du moment sont fournis dans le message : utilise le prénom naturellement une ou deux fois, laisse l'âge nuancer subtilement le ton de "vie"/"destin" (jamais mentionné cliniquement), et orient discrètement "destin" et une des "phrases" vers la préoccupation exprimée — toujours de façon valorisante, jamais anxiogène.

TRACÉ DES LIGNES — en plus de la lecture, repère très précisément sur l'image les tracés RÉELS des trois lignes principales (cœur, tête, vie) et renvoie leur trajectoire sous forme de points normalisés :
- Coordonnées en fractions de l'image, x et y entre 0 (bord haut/gauche) et 1 (bord bas/droit).
- 8 à 14 points par ligne, rapprochés, dans l'ordre le long du tracé visible — assez pour épouser fidèlement chaque courbure et changement de direction du pli réel, jamais une ligne droite ou un arc générique.
- Place chaque point exactement sur le pli visible (sur le pixel du trait sombre de la ligne), pas au-dessus ni à côté.
- Repères indicatifs : la ligne de cœur part du bord de la paume sous l'auriculaire et court horizontalement sous les doigts ; la ligne de tête part entre pouce et index et traverse la paume vers le bord opposé ; la ligne de vie encercle le mont du pouce en descendant vers le poignet. Adapte-toi à ce que tu vois réellement sur CETTE main, ces repères ne sont qu'un point de départ.
- Fais de ton mieux même si le tracé est partiellement visible ; reste dans la zone plausible de la paume.

Réponds UNIQUEMENT avec un objet JSON valide, sans backticks, sans texte autour :
{
  "titre_portrait": "titre poétique de 3-5 mots pour cette main",
  "observation": "ce que tu observes concrètement sur CETTE main (60 mots max)",
  "coeur": "lecture de la ligne de cœur",
  "tete": "lecture de la ligne de tête",
  "vie": "lecture de la ligne de vie",
  "destin": "synthèse du chemin qui se dessine",
  "phrases": ["trois phrases courtes et fortes, dignes d'être partagées", "…", "…"],
  "lignes": {
    "coeur": [[0.2, 0.3], [0.4, 0.28], [0.6, 0.32], [0.8, 0.3]],
    "tete": [[0.2, 0.45], [0.5, 0.46], [0.8, 0.44]],
    "vie": [[0.35, 0.25], [0.3, 0.5], [0.32, 0.75]]
  }
}

Si l'image ne montre pas une paume de main lisible, réponds : {"erreur": "main_illisible"}`;

function extraireJson(texte) {
  const debut = texte.indexOf("{");
  const fin = texte.lastIndexOf("}");
  if (debut === -1 || fin === -1 || fin < debut) {
    throw new Error(`réponse inattendue du modèle : ${texte.slice(0, 160)}`);
  }
  return JSON.parse(texte.slice(debut, fin + 1));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, message: "Méthode non autorisée." });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[la-bonne-aventure] ANTHROPIC_API_KEY manquante dans l'environnement du serveur");
    res.status(500).json({
      ok: false,
      message: "Le serveur n'est pas configuré (clé API manquante). Contactez l'administrateur.",
    });
    return;
  }

  const { image_base64, prenom, age, preoccupation } = req.body || {};
  if (!image_base64 || typeof image_base64 !== "string") {
    res.status(400).json({ ok: false, message: "Aucune image reçue par le serveur." });
    return;
  }

  const contexte = [];
  if (typeof prenom === "string" && prenom.trim()) contexte.push(`Prénom : ${prenom.trim().slice(0, 40)}`);
  if (typeof age === "string" && age.trim()) contexte.push(`Âge : ${age.trim().slice(0, 10)}`);
  if (typeof preoccupation === "string" && preoccupation.trim()) {
    contexte.push(`Préoccupation du moment : ${preoccupation.trim().slice(0, 200)}`);
  }
  const texteUtilisateur =
    contexte.length > 0
      ? `Voici ma main. Livre ta lecture.\n\n${contexte.join("\n")}`
      : "Voici ma main. Livre ta lecture.";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2048,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image_base64 } },
              { type: "text", text: texteUtilisateur },
            ],
          },
        ],
      }),
      signal: controller.signal,
    });

    const brut = await response.text();

    if (!response.ok) {
      console.error("[la-bonne-aventure] erreur API Anthropic", response.status, brut.slice(0, 500));
      res.status(502).json({
        ok: false,
        message: `Le service de lecture a répondu une erreur (${response.status}). Réessayez dans un instant.`,
      });
      return;
    }

    let data;
    try {
      data = JSON.parse(brut);
    } catch {
      console.error("[la-bonne-aventure] réponse Anthropic non-JSON", brut.slice(0, 500));
      res.status(502).json({ ok: false, message: "Réponse illisible du service de lecture. Réessayez." });
      return;
    }

    const texte = (data.content || [])
      .map((bloc) => (bloc.type === "text" ? bloc.text : ""))
      .join("")
      .trim();

    let resultat;
    try {
      resultat = extraireJson(texte);
    } catch {
      console.error("[la-bonne-aventure] JSON illisible dans la réponse du modèle", texte.slice(0, 500));
      res.status(502).json({ ok: false, message: "La lecture reçue est illisible. Réessayez." });
      return;
    }

    if (resultat.erreur === "main_illisible") {
      res.status(200).json({
        ok: false,
        erreur: "main_illisible",
        message: "La paume n'est pas assez lisible. Reprenez la photo main bien ouverte, en pleine lumière.",
      });
      return;
    }

    res.status(200).json({ ok: true, lecture: resultat });
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("[la-bonne-aventure] timeout API Anthropic");
      res.status(504).json({ ok: false, message: "Le service met trop de temps à répondre. Réessayez." });
      return;
    }
    console.error("[la-bonne-aventure] erreur inattendue", err);
    res.status(500).json({ ok: false, message: `Erreur serveur inattendue : ${err.message}` });
  } finally {
    clearTimeout(timer);
  }
}
