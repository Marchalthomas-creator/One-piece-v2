import "dotenv/config";
import express from "express";

const PORT = process.env.PORT || 3001;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const TIMEOUT_MS = 30000;

const SYSTEM_PROMPT = `Tu es une chiromancienne d'exception : cultivée, précise, à la plume magnifique. Tu analyses la photo d'une main et rédiges une lecture en français, vouvoiement.

RÈGLES ABSOLUES :
- Décris d'abord ce que tu VOIS réellement sur cette main précise (longueur et profondeur apparentes des lignes, forme de la paume, doigts) — c'est ce qui rend la lecture crédible et personnelle.
- Ton mystique mais intelligent, jamais kitsch, jamais de clichés de foire.
- AUCUN fatalisme : jamais de prédiction négative sur la santé, la mort, l'échec. Toujours une lecture valorisante, orientée introspection et potentiel.
- Chaque volet : 50 à 70 mots, dense et évocateur.

Réponds UNIQUEMENT avec un objet JSON valide, sans backticks, sans texte autour :
{
  "titre_portrait": "titre poétique de 3-5 mots pour cette main",
  "observation": "ce que tu observes concrètement sur CETTE main (60 mots max)",
  "coeur": "lecture de la ligne de cœur",
  "tete": "lecture de la ligne de tête",
  "vie": "lecture de la ligne de vie",
  "destin": "synthèse du chemin qui se dessine",
  "phrases": ["trois phrases courtes et fortes, dignes d'être partagées", "…", "…"]
}

Si l'image ne montre pas une paume de main lisible, réponds : {"erreur": "main_illisible"}`;

const app = express();
app.use(express.json({ limit: "8mb" }));

function extraireJson(texte) {
  const debut = texte.indexOf("{");
  const fin = texte.lastIndexOf("}");
  if (debut === -1 || fin === -1 || fin < debut) {
    throw new Error(`réponse inattendue du modèle : ${texte.slice(0, 160)}`);
  }
  return JSON.parse(texte.slice(debut, fin + 1));
}

app.post("/api/lecture", async (req, res) => {
  if (!ANTHROPIC_API_KEY) {
    console.error("[la-bonne-aventure] ANTHROPIC_API_KEY manquante dans l'environnement du serveur");
    return res.status(500).json({
      ok: false,
      message: "Le serveur n'est pas configuré (clé API manquante). Contactez l'administrateur.",
    });
  }

  const { image_base64 } = req.body || {};
  if (!image_base64 || typeof image_base64 !== "string") {
    return res.status(400).json({ ok: false, message: "Aucune image reçue par le serveur." });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image_base64 } },
              { type: "text", text: "Voici ma main. Livre ta lecture." },
            ],
          },
        ],
      }),
      signal: controller.signal,
    });

    const brut = await response.text();

    if (!response.ok) {
      console.error("[la-bonne-aventure] erreur API Anthropic", response.status, brut.slice(0, 500));
      return res.status(502).json({
        ok: false,
        message: `Le service de lecture a répondu une erreur (${response.status}). Réessayez dans un instant.`,
      });
    }

    let data;
    try {
      data = JSON.parse(brut);
    } catch {
      console.error("[la-bonne-aventure] réponse Anthropic non-JSON", brut.slice(0, 500));
      return res.status(502).json({ ok: false, message: "Réponse illisible du service de lecture. Réessayez." });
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
      return res.status(502).json({ ok: false, message: "La lecture reçue est illisible. Réessayez." });
    }

    if (resultat.erreur === "main_illisible") {
      return res.status(200).json({
        ok: false,
        erreur: "main_illisible",
        message: "La paume n'est pas assez lisible. Reprenez la photo main bien ouverte, en pleine lumière.",
      });
    }

    return res.status(200).json({ ok: true, lecture: resultat });
  } catch (err) {
    if (err.name === "AbortError") {
      console.error("[la-bonne-aventure] timeout API Anthropic");
      return res.status(504).json({ ok: false, message: "Le service met trop de temps à répondre. Réessayez." });
    }
    console.error("[la-bonne-aventure] erreur inattendue", err);
    return res.status(500).json({ ok: false, message: `Erreur serveur inattendue : ${err.message}` });
  } finally {
    clearTimeout(timer);
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`[la-bonne-aventure] serveur prêt sur http://localhost:${PORT}`);
  if (!ANTHROPIC_API_KEY) {
    console.warn("[la-bonne-aventure] ATTENTION : ANTHROPIC_API_KEY absente — /api/lecture renverra une erreur 500.");
  }
});
