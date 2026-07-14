import { useState, useRef, useEffect } from "react";
import { parsePoints, smoothPathD, viewBoxCover } from "./lignes";
import { detecterEtTracerLignes } from "./detecterEtTracer";

// ————————————————————————————————————————————
// LA BONNE AVENTURE — prototype d'expérience de lecture de main
// Parcours : accueil → photo → analyse mise en scène → lecture
// ————————————————————————————————————————————

const PALETTE = {
  nuit: "#14101F",
  encre: "#1E1830",
  ivoire: "#EDE6D6",
  or: "#C6A15B",
  brume: "#8B7BA8",
  brumeClaire: "#B7A9D1",
};

const RATIO_ARCHE = 0.8; // toutes les arches (w-64/h-80, w-48/h-60) sont au ratio 4:5

const COULEUR_LIGNE = {
  coeur: PALETTE.or,
  tete: PALETTE.ivoire,
  vie: PALETTE.brumeClaire,
};

const ETAPES_ANALYSE = [
  "Observation de la paume…",
  "Lecture de la ligne de cœur…",
  "Lecture de la ligne de tête…",
  "Lecture de la ligne de vie…",
  "Interprétation du destin…",
];

// Photo dans son arche, avec les lignes de la main tracées en surbrillance
// (vraies coordonnées renvoyées par l'API) ou un halo discret en attendant.
function PhotoAvecLignes({ photo, imgRatio, lignes, lignesFallback, archClass, filtre }) {
  const source = lignes || lignesFallback;
  const coeur = parsePoints(source?.coeur);
  const tete = parsePoints(source?.tete);
  const vie = parsePoints(source?.vie);
  const pret = coeur.length >= 2 || tete.length >= 2 || vie.length >= 2;
  const viewBox = viewBoxCover(imgRatio, RATIO_ARCHE);

  return (
    <div
      className={`arche ${archClass} overflow-hidden relative`}
      style={{ border: `1px solid ${PALETTE.or}`, background: PALETTE.encre }}
    >
      <img src={photo} alt="Votre main" className="w-full h-full object-cover" style={{ filter: filtre }} />
      <svg className="absolute inset-0 w-full h-full" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
        {pret ? (
          <>
            {coeur.length >= 2 && (
              <path
                d={smoothPathD(coeur)}
                stroke={COULEUR_LIGNE.coeur}
                strokeWidth="3"
                fill="none"
                vectorEffect="non-scaling-stroke"
                className="ligne-or"
                style={{ filter: `drop-shadow(0 0 5px ${COULEUR_LIGNE.coeur})` }}
              />
            )}
            {tete.length >= 2 && (
              <path
                d={smoothPathD(tete)}
                stroke={COULEUR_LIGNE.tete}
                strokeWidth="3"
                fill="none"
                vectorEffect="non-scaling-stroke"
                className="ligne-or"
                style={{ animationDelay: "0.5s", filter: `drop-shadow(0 0 5px ${COULEUR_LIGNE.tete})` }}
              />
            )}
            {vie.length >= 2 && (
              <path
                d={smoothPathD(vie)}
                stroke={COULEUR_LIGNE.vie}
                strokeWidth="3"
                fill="none"
                vectorEffect="non-scaling-stroke"
                className="ligne-or"
                style={{ animationDelay: "1s", filter: `drop-shadow(0 0 5px ${COULEUR_LIGNE.vie})` }}
              />
            )}
          </>
        ) : (
          <circle
            cx="0.5"
            cy="0.5"
            r="0.28"
            fill="none"
            stroke={PALETTE.or}
            strokeWidth="1.5"
            opacity="0.5"
            vectorEffect="non-scaling-stroke"
            className="astre"
          />
        )}
      </svg>
      <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(180deg, transparent 60%, ${PALETTE.nuit}99)` }} />
    </div>
  );
}

export default function LaBonneAventure() {
  const [phase, setPhase] = useState("accueil"); // accueil | analyse | lecture | erreur
  const [photo, setPhoto] = useState(null); // dataURL affichée
  const [imgRatio, setImgRatio] = useState(RATIO_ARCHE);
  const [lecture, setLecture] = useState(null);
  const [lignesDetectees, setLignesDetectees] = useState(null);
  const [etape, setEtape] = useState(0);
  const [messageErreur, setMessageErreur] = useState("");
  const inputRef = useRef(null);

  const [prenom, setPrenom] = useState("");
  const [age, setAge] = useState("");
  const [preoccupation, setPreoccupation] = useState("");

  // Rotation des messages pendant l'analyse
  useEffect(() => {
    if (phase !== "analyse") return;
    const t = setInterval(
      () => setEtape((e) => Math.min(e + 1, ETAPES_ANALYSE.length - 1)),
      2600
    );
    return () => clearInterval(t);
  }, [phase]);

  // Redimensionne et compresse la photo (1024px max, JPEG qualité 0.85)
  const preparerImage = (file, maxDim = 1024, qualite = 0.85) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Lecture du fichier impossible."));
      reader.onload = () => {
        const dataUrlOriginal = reader.result;
        const img = new Image();
        img.onload = () => {
          const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/jpeg", qualite);
          resolve({ dataUrl, base64: dataUrl.split(",")[1], width: canvas.width, height: canvas.height, canvas });
        };
        img.onerror = () =>
          reject(
            new Error(
              `Format ${file.type || "inconnu"} non affichable par ce navigateur. Reprenez la photo directement avec l'appareil.`
            )
          );
        img.src = dataUrlOriginal;
      };
      reader.readAsDataURL(file);
    });

  const lancerLecture = async (file) => {
    try {
      setEtape(0);
      setLecture(null);
      setLignesDetectees(null);

      const img = await preparerImage(file);
      setPhoto(img.dataUrl);
      setImgRatio(img.width / img.height);
      setPhase("analyse");
      const debut = Date.now();

      // Détection des repères de la main + accrochage aux plis réels, en
      // parallèle de l'appel à l'API : n'affecte ni le rituel ni la lecture.
      detecterEtTracerLignes(img.canvas)
        .then((lignes) => lignes && setLignesDetectees(lignes))
        .catch((err) => console.error("[la-bonne-aventure] détection main indisponible", err));

      const response = await fetch("/api/lecture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_base64: img.base64, prenom, age, preoccupation }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        // data reste null → message générique ci-dessous
      }

      if (!data) {
        throw new Error(`Réponse illisible du serveur (${response.status}).`);
      }
      if (!response.ok || !data.ok) {
        throw new Error(data.message || `Le serveur a renvoyé une erreur (${response.status}).`);
      }

      // La lecture (et les lignes) arrive dès que prête : elle s'affiche
      // immédiatement sur la photo pendant le reste du rituel. Le rituel
      // dure lui au minimum 8s avant de passer à l'écran de lecture complet.
      setLecture(data.lecture);
      const restant = Math.max(0, 8000 - (Date.now() - debut));
      setTimeout(() => setPhase("lecture"), restant);
    } catch (e) {
      console.error(e);
      setMessageErreur(e.message || "Les astres sont silencieux. Réessayez dans un instant.");
      setPhase("erreur");
    }
  };

  const recommencer = () => {
    setPhase("accueil");
    setPhoto(null);
    setLecture(null);
    setLignesDetectees(null);
    setMessageErreur("");
  };

  return (
    <div className="min-h-screen w-full" style={{ background: PALETTE.nuit, color: PALETTE.ivoire }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Spectral:wght@200;300;400;500&display=swap'); .display { font-family: 'Cormorant Garamond', serif; } .corps { font-family: 'Spectral', serif; font-weight: 400; } .etiquette { font-family: 'Spectral', serif; font-weight: 500; letter-spacing: 0.35em; text-transform: uppercase; font-size: 0.65rem; color: ${PALETTE.or}; } .arche { border-radius: 999px 999px 12px 12px; } @keyframes tracer { to { stroke-dashoffset: 0; } } .ligne-or { stroke-dasharray: 600; stroke-dashoffset: 600; animation: tracer 2.4s ease-out forwards; } @keyframes apparaitre { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } } .revele { animation: apparaitre 0.9s ease both; } @keyframes pulser { 0%,100% { opacity: 0.3; transform: scale(0.94); } 50% { opacity: 0.9; transform: scale(1.04); } } .astre { animation: pulser 2.4s ease-in-out infinite; transform-origin: center; transform-box: fill-box; } @media (prefers-reduced-motion: reduce) { .ligne-or, .revele, .astre { animation: none; stroke-dashoffset: 0; opacity: 1; } } .filet { height: 1px; background: linear-gradient(90deg, transparent, ${PALETTE.or}66, transparent); } .champ { font-family: 'Spectral', serif; background: transparent; border: none; border-bottom: 1px solid ${PALETTE.or}55; color: ${PALETTE.ivoire}; padding: 8px 2px; outline: none; width: 100%; } .champ::placeholder { color: ${PALETTE.brumeClaire}; } .champ:focus { border-bottom-color: ${PALETTE.or}; } button:focus-visible, input:focus-visible { outline: 2px solid ${PALETTE.or}; outline-offset: 3px; }`}</style>

      <div className="max-w-md mx-auto px-6 py-10 flex flex-col items-center">
        {/* ——— ACCUEIL ——— */}
        {phase === "accueil" && (
          <div className="w-full flex flex-col items-center text-center revele">
            <p className="etiquette mb-6">Chiromancie</p>
            <h1 className="display text-5xl leading-tight mb-3" style={{ fontWeight: 500 }}>
              La Bonne<br />Aventure
            </h1>
            <p className="corps text-base mb-10" style={{ color: PALETTE.brumeClaire }}>
              Votre main a quelque chose à vous dire.
            </p>

            {/* Arche vide — le portail */}
            <div
              className="arche w-56 h-72 mb-8 flex items-center justify-center"
              style={{ border: `1px solid ${PALETTE.or}55`, background: PALETTE.encre }}
            >
              <svg width="120" height="160" viewBox="0 0 120 160" fill="none" aria-hidden="true">
                <path d="M30 140 Q28 90 40 55 Q46 35 52 55 L54 90" stroke={PALETTE.or} strokeWidth="1.2" opacity="0.7" className="ligne-or" style={{ animation: "tracer 2.4s ease-out infinite alternate" }} />
                <path d="M54 90 Q52 60 60 40 Q66 25 70 45 L72 88" stroke={PALETTE.or} strokeWidth="1.2" opacity="0.7" className="ligne-or" style={{ animation: "tracer 2.4s ease-out infinite alternate", animationDelay: "0.6s" }} />
                <path d="M35 105 Q60 95 88 100" stroke={PALETTE.ivoire} strokeWidth="1" opacity="0.5" className="ligne-or" style={{ animation: "tracer 2.4s ease-out infinite alternate", animationDelay: "1.2s" }} />
                <path d="M32 120 Q58 112 90 118" stroke={PALETTE.ivoire} strokeWidth="1" opacity="0.5" className="ligne-or" style={{ animation: "tracer 2.4s ease-out infinite alternate", animationDelay: "1.8s" }} />
                <circle cx="95" cy="30" r="2" fill={PALETTE.or} className="astre" />
                <circle cx="20" cy="45" r="1.5" fill={PALETTE.ivoire} className="astre" style={{ animationDelay: "1.5s" }} />
              </svg>
            </div>

            <div className="w-full flex flex-col gap-1 mb-8 text-left">
                <p className="etiquette mb-1" style={{ opacity: 0.8 }}>
                  Personnaliser ma lecture (optionnel)
                </p>
                <input
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  placeholder="Prénom"
                  maxLength={40}
                  className="corps champ"
                />
                <input
                  value={age}
                  onChange={(e) => setAge(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="Âge"
                  inputMode="numeric"
                  maxLength={3}
                  className="corps champ"
                />
                <input
                  value={preoccupation}
                  onChange={(e) => setPreoccupation(e.target.value)}
                  placeholder="Une préoccupation du moment (optionnel)"
                  maxLength={140}
                  className="corps champ"
                />
              </div>

            <button
              onClick={() => inputRef.current?.click()}
              className="corps px-10 py-4 text-base transition-transform hover:scale-[1.03]"
              style={{ background: PALETTE.or, color: PALETTE.nuit, borderRadius: "999px", fontWeight: 500 }}
            >
              Photographier ma main
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && lancerLecture(e.target.files[0])}
            />
            <p className="corps text-xs mt-6 max-w-xs" style={{ color: PALETTE.brumeClaire }}>
              Paume ouverte, en pleine lumière, doigts légèrement écartés.
            </p>
          </div>
        )}

        {/* ——— ANALYSE ——— */}
        {phase === "analyse" && (
          <div className="w-full flex flex-col items-center text-center revele">
            <p className="etiquette mb-8">Lecture en cours</p>
            <div className="mb-10">
              <PhotoAvecLignes
                photo={photo}
                imgRatio={imgRatio}
                lignes={lignesDetectees}
                lignesFallback={lecture?.lignes}
                archClass="w-64 h-80"
                filtre="saturate(0.85) brightness(0.95)"
              />
            </div>
            <p className="corps text-lg italic" style={{ color: PALETTE.ivoire }}>
              {ETAPES_ANALYSE[etape]}
            </p>
          </div>
        )}

        {/* ——— LECTURE ——— */}
        {phase === "lecture" && lecture && (
          <div className="w-full revele">
            <div className="text-center mb-10">
              <p className="etiquette mb-4">Votre portrait de destin</p>
              <h2 className="display text-4xl italic" style={{ fontWeight: 500 }}>
                {lecture.titre_portrait}
              </h2>
            </div>

            <div className="flex justify-center mb-4">
              <PhotoAvecLignes
                photo={photo}
                imgRatio={imgRatio}
                lignes={lignesDetectees}
                lignesFallback={lecture?.lignes}
                archClass="w-48 h-60"
                filtre="saturate(0.85)"
              />
            </div>

            <div className="flex justify-center gap-5 mb-10">
              {[
                ["Cœur", COULEUR_LIGNE.coeur],
                ["Tête", COULEUR_LIGNE.tete],
                ["Vie", COULEUR_LIGNE.vie],
              ].map(([titre, couleur]) => (
                <span key={titre} className="corps text-xs flex items-center gap-1.5" style={{ color: PALETTE.brumeClaire }}>
                  <span className="inline-block rounded-full" style={{ width: 8, height: 8, background: couleur, boxShadow: `0 0 4px ${couleur}` }} />
                  {titre}
                </span>
              ))}
            </div>

            <div className="mb-10">
              <p className="etiquette mb-3 text-center">Ce que révèle votre main</p>
              <p className="corps text-base leading-relaxed text-center italic" style={{ color: PALETTE.brumeClaire }}>
                {lecture.observation}
              </p>
            </div>

            {[
              ["Cœur", lecture.coeur, COULEUR_LIGNE.coeur],
              ["Tête", lecture.tete, COULEUR_LIGNE.tete],
              ["Vie", lecture.vie, COULEUR_LIGNE.vie],
              ["Destin", lecture.destin, null],
            ].map(([titre, texte, couleur]) => (
              <div key={titre} className="mb-8">
                <div className="filet mb-4" />
                <p className="etiquette mb-3 flex items-center gap-2">
                  {couleur && (
                    <span className="inline-block rounded-full" style={{ width: 7, height: 7, background: couleur, boxShadow: `0 0 4px ${couleur}` }} />
                  )}
                  {titre}
                </p>
                <p className="corps text-base leading-relaxed">{texte}</p>
              </div>
            ))}

            {/* La carte — les phrases à partager */}
            <div className="mt-12 p-8 arche text-center" style={{ background: PALETTE.encre, border: `1px solid ${PALETTE.or}66` }}>
              <p className="etiquette mb-6">À retenir</p>
              {(lecture.phrases || []).map((p, i) => (
                <p key={i} className="display text-xl italic mb-4 leading-snug" style={{ color: i === 0 ? PALETTE.or : PALETTE.ivoire }}>
                  « {p} »
                </p>
              ))}
            </div>

            <div className="flex justify-center mt-10">
              <button
                onClick={recommencer}
                className="corps px-8 py-3 text-sm"
                style={{ border: `1px solid ${PALETTE.or}`, color: PALETTE.or, borderRadius: "999px", background: "transparent" }}
              >
                Lire une autre main
              </button>
            </div>

            <p className="corps text-xs text-center mt-10" style={{ color: PALETTE.brumeClaire }}>
              La Bonne Aventure est une expérience de divertissement et d'introspection.
            </p>
          </div>
        )}

        {/* ——— ERREUR ——— */}
        {phase === "erreur" && (
          <div className="w-full flex flex-col items-center text-center revele pt-16">
            <p className="etiquette mb-6">Un instant</p>
            <p className="corps text-lg mb-10 max-w-xs">{messageErreur}</p>
            <button
              onClick={recommencer}
              className="corps px-10 py-4 text-base"
              style={{ background: PALETTE.or, color: PALETTE.nuit, borderRadius: "999px" }}
            >
              Réessayer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
