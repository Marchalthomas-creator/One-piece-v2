import "dotenv/config";
import express from "express";
import lectureHandler from "../web/api/lecture.js";

const PORT = process.env.PORT || 3001;

const app = express();
app.use(express.json({ limit: "8mb" }));

app.post("/api/lecture", lectureHandler);
app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`[la-bonne-aventure] serveur prêt sur http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn("[la-bonne-aventure] ATTENTION : ANTHROPIC_API_KEY absente — /api/lecture renverra une erreur 500.");
  }
});
