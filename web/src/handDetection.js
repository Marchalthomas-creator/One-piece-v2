import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

let landmarkerPromise = null;

function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      // Moteur WASM auto-hébergé (public/mediapipe-wasm) plutôt que sur un CDN tiers.
      const fileset = await FilesetResolver.forVisionTasks("/mediapipe-wasm");
      return HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: "/hand_landmarker.task",
          delegate: "CPU",
        },
        runningMode: "IMAGE",
        numHands: 1,
      });
    })().catch((err) => {
      landmarkerPromise = null; // permet de retenter au prochain appel
      throw err;
    });
  }
  return landmarkerPromise;
}

// Renvoie les 21 repères normalisés (0-1) de la main détectée, ou null si aucune main.
export async function detecterRepairesMain(imageSource) {
  try {
    const landmarker = await getLandmarker();
    const resultat = landmarker.detect(imageSource);
    if (!resultat.landmarks || resultat.landmarks.length === 0) return null;
    return resultat.landmarks[0];
  } catch (err) {
    console.error("[la-bonne-aventure] détection de main impossible", err);
    return null;
  }
}
