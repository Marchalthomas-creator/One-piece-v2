import { drawScene } from "./scene";
import { speedLines, inkSplat, slash, impactText, radialFlash, sparks, halftone } from "./effects";
import {
  resumeAudio,
  sfxParade,
  sfxImpact,
  sfxWhoosh,
  sfxTouche,
  sfxOgiReady,
  sfxTaiko,
  sfxOgi,
} from "./audio";

// ── Réglages du jeu ──────────────────────────────────────────────────────
const ATTAQUES = {
  rapide: { duree: 0.92, kanji: ["一閃", "疾"], telegraphe: "Rapide" },
  horizontal: { duree: 1.24, kanji: ["斬", "キン"], telegraphe: "Latéral" },
  lourd: { duree: 1.72, kanji: ["豪", "ドン"], telegraphe: "Lourd" },
};
const TYPES = ["horizontal", "rapide", "lourd", "horizontal", "rapide"];

const W_PERFECT = [0.85, 1.04];
const W_GOOD = [0.68, 0.85];
const W_EARLY = [0.5, 0.68];
const STRIKE_AT = 1.04; // progression à laquelle l'ennemi frappe si pas de parade
const OGI_SEUIL = 5;

const KANJI_PERFECT = ["斬", "一閃", "参", "討"];

function lerp(a, b, t) {
  return a + (b - a) * t;
}
function vibrer(motif) {
  if (navigator.vibrate) navigator.vibrate(motif);
}

export class DuelEngine {
  constructor(W, H) {
    this.resize(W, H);
    this.best = Number(localStorage.getItem("zan_best") || 0);
    this.reset();
  }

  resize(W, H) {
    this.W = W;
    this.H = H;
    this.clashX = W / 2;
    this.clashY = H * 0.5;
    this.ringStart = Math.min(W, H) * 0.62;
    this.ringTarget = Math.min(W, H) * 0.13;
  }

  reset() {
    this.etat = "jeu"; // jeu | gameover
    this.pv = 3;
    this.score = 0;
    this.combo = 0;
    this.comboMax = 0;
    this.ogi = 0;
    this.ogiPrete = false;
    this.enemyIndex = 0;
    this._nouvelEnnemi();
    this.phase = "intro";
    this.phaseT = 0;
    this.attaque = null;
    this.enemyPose = { bras: 0, penche: 0, decalageX: 0, vent: 0 };
    this.shake = 0;
    this.flash = null;
    this.effets = [];
    this.particules = [];
    this.libelle = null; // {texte, couleur, t}
    this.temps = 0;
  }

  _nouvelEnnemi() {
    this.enemyPvMax = 3 + Math.floor(this.enemyIndex / 2);
    this.enemyPv = this.enemyPvMax;
    const teintes = ["#0a0910", "#0d0a14", "#100a12", "#0a0d14"];
    this.enemyTeinte = teintes[this.enemyIndex % teintes.length];
    this.vitesse = Math.max(0.55, 1 - 0.055 * this.enemyIndex);
  }

  getHud() {
    return {
      pv: this.pv,
      score: this.score,
      best: this.best,
      combo: this.combo,
      enemyIndex: this.enemyIndex,
      enemyPv: this.enemyPv,
      enemyPvMax: this.enemyPvMax,
      ogi: this.ogi,
      ogiSeuil: OGI_SEUIL,
      ogiPrete: this.ogiPrete,
      etat: this.etat,
    };
  }

  // ── Transitions de phase ───────────────────────────────────────────────
  _versGarde(delai = 0.4) {
    this.phase = "garde";
    this.phaseT = 0;
    this.gardeDelai = delai * (0.7 + this.vitesse * 0.3);
  }

  _versTelegraphe() {
    const type = TYPES[Math.floor(Math.random() * TYPES.length)];
    const def = ATTAQUES[type];
    this.attaque = {
      type,
      duree: def.duree * this.vitesse,
      kanji: def.kanji,
      t: 0,
      resolu: false,
    };
    this.phase = "telegraphe";
    this.phaseT = 0;
    sfxWhoosh();
    sfxTaiko();
  }

  // ── Résolution d'une parade / d'un coup ────────────────────────────────
  _resoudre(resultat) {
    this.attaque.resolu = true;
    const cx = this.clashX;
    const cy = this.clashY;

    if (resultat === "perfect" || resultat === "ogi") {
      const estOgi = resultat === "ogi";
      const degats = estOgi ? 3 : 1;
      this.enemyPv = Math.max(0, this.enemyPv - degats);
      this.combo += 1;
      this.comboMax = Math.max(this.comboMax, this.combo);
      this.score += (estOgi ? 500 : 100) * Math.max(1, this.combo);
      if (!estOgi) {
        this.ogi = Math.min(OGI_SEUIL, this.ogi + 1);
        if (this.ogi >= OGI_SEUIL && !this.ogiPrete) {
          this.ogiPrete = true;
          sfxOgiReady();
        }
      } else {
        this.ogi = 0;
        this.ogiPrete = false;
      }

      // effets d'impact plein écran
      this._flash(estOgi ? "255,230,150" : "255,255,255", estOgi ? 1 : 0.75);
      this._impactFrame(estOgi ? "奥義" : KANJI_PERFECT[Math.floor(Math.random() * KANJI_PERFECT.length)], estOgi);
      this._sparks(cx, cy, estOgi ? 46 : 26, estOgi ? "#ffe08a" : "#fff2c0");
      this.shake = estOgi ? 26 : 16;
      this._libelle(estOgi ? "奥義！ ŌGI" : "PARFAIT", estOgi ? "#ffd95a" : "#8de0ff");
      if (estOgi) sfxOgi();
      else {
        sfxParade();
        sfxImpact();
      }
      vibrer(estOgi ? [40, 30, 60] : 30);
      // ennemi recule
      this.enemyPose.reculeCible = 1;
      this.phase = "resolution";
      this.phaseT = 0;
      this.resolDuree = estOgi ? 0.9 : 0.5;
    } else if (resultat === "good") {
      this.score += 30;
      this._flash("200,220,255", 0.4);
      this._sparks(cx, cy, 12, "#bcd8ff");
      this.shake = 7;
      this._libelle("BLOQUÉ", "#bcd8ff");
      sfxParade();
      vibrer(15);
      this.phase = "resolution";
      this.phaseT = 0;
      this.resolDuree = 0.34;
    } else {
      // touché (early whiff ou pas de parade)
      this.pv -= 1;
      this.combo = 0;
      this.ogi = 0;
      this.ogiPrete = false;
      this._flash("255,60,60", 0.7);
      this.shake = 22;
      this._impactFrameRouge(resultat === "early" ? "スカ" : "痛");
      this._libelle(resultat === "early" ? "TROP TÔT" : "TOUCHÉ", "#ff6b6b");
      sfxTouche();
      vibrer([60, 40, 80]);
      this.enemyPose.bras = -1; // frappe descendante
      this.phase = "resolution";
      this.phaseT = 0;
      this.resolDuree = 0.55;
      if (this.pv <= 0) this._pendingGameover = true;
    }
  }

  // ── Entrée : tap ───────────────────────────────────────────────────────
  tap() {
    resumeAudio();
    if (this.etat === "gameover") return;
    if (this.phase === "intro") {
      this._versGarde(0.5);
      return;
    }
    if (this.phase !== "telegraphe" || this.attaque.resolu) return;
    const p = this.attaque.t / this.attaque.duree;
    if (p < W_EARLY[0]) return; // flinch ignoré
    if (p >= W_PERFECT[0] && p <= W_PERFECT[1]) {
      this._resoudre(this.ogiPrete ? "ogi" : "perfect");
    } else if (p >= W_GOOD[0] && p < W_GOOD[1]) {
      this._resoudre("good");
    } else {
      this._resoudre("early");
    }
  }

  // ── Effets ─────────────────────────────────────────────────────────────
  _flash(couleur, a) {
    this.flash = { couleur, a };
  }
  _libelle(texte, couleur) {
    this.libelle = { texte, couleur, t: 0 };
  }
  _sparks(x, y, n, couleur) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 120 + Math.random() * 380;
      this.particules.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 60,
        r: 1.5 + Math.random() * 3,
        vie: 1,
        couleur,
      });
    }
  }
  _impactFrame(kanji, gros) {
    this.effets.push({ kind: "impact", kanji, gros, t: 0, life: gros ? 0.9 : 0.5, seed: Math.floor(Math.random() * 9999) });
  }
  _impactFrameRouge(kanji) {
    this.effets.push({ kind: "impactRouge", kanji, t: 0, life: 0.5, seed: Math.floor(Math.random() * 9999) });
  }

  // ── Mise à jour ────────────────────────────────────────────────────────
  update(dt) {
    this.temps += dt;
    this.phaseT += dt;
    // amortissement secousse / flash
    this.shake *= Math.pow(0.001, dt);
    if (this.shake < 0.3) this.shake = 0;
    if (this.flash) {
      this.flash.a -= dt * 2.6;
      if (this.flash.a <= 0) this.flash = null;
    }
    if (this.libelle) {
      this.libelle.t += dt;
      if (this.libelle.t > 0.9) this.libelle = null;
    }
    // particules
    for (const p of this.particules) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.vie -= dt * 1.7;
    }
    this.particules = this.particules.filter((p) => p.vie > 0);
    // effets
    for (const e of this.effets) e.t += dt;
    this.effets = this.effets.filter((e) => e.t < e.life);
    // vent (ondulation manteau)
    this.enemyPose.vent = (this.temps * 0.35) % 1;

    if (this.etat === "gameover") return;

    switch (this.phase) {
      case "intro":
        this.enemyPose.bras = 0;
        break;

      case "garde":
        this.enemyPose.bras = lerp(this.enemyPose.bras, 0, Math.min(1, dt * 8));
        this.enemyPose.penche = lerp(this.enemyPose.penche, 0, Math.min(1, dt * 8));
        this.enemyPose.decalageX = lerp(this.enemyPose.decalageX, 0, Math.min(1, dt * 8));
        if (this.phaseT >= this.gardeDelai) this._versTelegraphe();
        break;

      case "telegraphe": {
        this.attaque.t += dt;
        const p = this.attaque.t / this.attaque.duree;
        // l'ennemi arme son coup au fur et à mesure
        this.enemyPose.bras = Math.min(1, p * 1.15);
        this.enemyPose.penche = -0.05 * Math.min(1, p);
        if (p >= STRIKE_AT && !this.attaque.resolu) {
          this._resoudre("hit"); // pas de parade → touché
        }
        break;
      }

      case "resolution": {
        // recul de l'ennemi si paré
        if (this.enemyPose.reculeCible) {
          this.enemyPose.decalageX = lerp(this.enemyPose.decalageX, 0, Math.min(1, dt * 6));
          this.enemyPose.penche = lerp(this.enemyPose.penche, 0.12, Math.min(1, dt * 6));
        }
        if (this.phaseT >= this.resolDuree) {
          this.enemyPose.reculeCible = 0;
          if (this._pendingGameover) {
            this._gameover();
          } else if (this.enemyPv <= 0) {
            this._koEnnemi();
          } else {
            this._versGarde(0.42);
          }
        }
        break;
      }

      case "ko": {
        if (this.phaseT >= 1.3) {
          this.enemyIndex += 1;
          this.score += 1000;
          this._nouvelEnnemi();
          this._versGarde(0.7);
        }
        break;
      }
      default:
        break;
    }
  }

  _koEnnemi() {
    this.phase = "ko";
    this.phaseT = 0;
    this._flash("255,255,255", 1);
    this._impactFrame("討", true);
    this._sparks(this.clashX, this.clashY, 60, "#ffe08a");
    this.shake = 30;
    this._libelle("VAINCU !", "#ffd95a");
    sfxOgi();
    vibrer([50, 40, 80]);
  }

  _gameover() {
    this.etat = "gameover";
    this.phase = "gameover";
    if (this.score > this.best) {
      this.best = this.score;
      localStorage.setItem("zan_best", String(this.best));
    }
  }

  // ── Rendu ──────────────────────────────────────────────────────────────
  draw(ctx) {
    const { W, H } = this;
    const sx = this.shake ? (Math.random() * 2 - 1) * this.shake : 0;
    const sy = this.shake ? (Math.random() * 2 - 1) * this.shake : 0;
    ctx.save();
    ctx.translate(sx, sy);

    const tension = this.phase === "telegraphe" ? this.attaque.t / this.attaque.duree : 0;
    drawScene(ctx, W, H, {
      enemyPose: this.enemyPose,
      secousse: this.shake * 0.3,
      tension: tension * 0.7,
      teinteEnnemi: this.enemyTeinte,
    });

    // repère de timing pendant le télégraphe
    if (this.phase === "telegraphe" && !this.attaque.resolu) {
      this._drawTiming(ctx, tension);
    }

    // particules
    sparks(ctx, this.particules.map((p) => ({ x: p.x, y: p.y, r: p.r, vie: Math.max(0, p.vie) })));

    // effets plein écran
    for (const e of this.effets) this._drawEffet(ctx, e);

    ctx.restore();

    // flash plein écran (hors secousse)
    if (this.flash) {
      ctx.save();
      ctx.fillStyle = `rgba(${this.flash.couleur},${Math.max(0, this.flash.a)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // libellé de jugement
    if (this.libelle) {
      const l = this.libelle;
      const k = Math.min(1, l.t * 6);
      const yy = H * 0.62 - l.t * 30;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - l.t / 0.9);
      ctx.textAlign = "center";
      ctx.font = `900 ${34 + k * 8}px system-ui, sans-serif`;
      ctx.lineWidth = 6;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#0a0a0f";
      ctx.strokeText(l.texte, W / 2, yy);
      ctx.fillStyle = l.couleur;
      ctx.fillText(l.texte, W / 2, yy);
      ctx.restore();
    }

    // consigne d'intro
    if (this.phase === "intro") {
      ctx.save();
      ctx.textAlign = "center";
      ctx.globalAlpha = 0.7 + Math.sin(this.temps * 4) * 0.3;
      ctx.fillStyle = "#e8e2d0";
      ctx.font = "600 18px system-ui, sans-serif";
      ctx.fillText("Touche pour parer au bon moment", W / 2, H * 0.72);
      ctx.font = "400 13px system-ui, sans-serif";
      ctx.globalAlpha = 0.5;
      ctx.fillText("Touche l'écran pour commencer", W / 2, H * 0.76);
      ctx.restore();
    }
  }

  _drawTiming(ctx, p) {
    const cx = this.clashX;
    const cy = this.clashY;
    const r = lerp(this.ringStart, this.ringTarget, Math.min(1, p));
    const proche = p >= W_GOOD[0];
    const parfait = p >= W_PERFECT[0];
    // anneau cible fixe
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, this.ringTarget, 0, Math.PI * 2);
    ctx.stroke();
    // zone parfaite (liseré doré)
    ctx.strokeStyle = "rgba(255,216,90,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, this.ringTarget + 8, 0, Math.PI * 2);
    ctx.stroke();
    // anneau mobile
    ctx.strokeStyle = parfait ? "#ffd95a" : proche ? "#8de0ff" : "rgba(255,255,255,0.85)";
    ctx.lineWidth = parfait ? 6 : 4;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = parfait ? 18 : 8;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawEffet(ctx, e) {
    const { W, H } = this;
    const k = e.t / e.life; // 0..1
    if (e.kind === "impact") {
      const inten = 1 - k;
      speedLines(ctx, W / 2, H * 0.42, this.ringTarget * 1.4, Math.max(W, H) * 1.1, {
        n: e.gros ? 150 : 110,
        couleur: "#0a0a0f",
        seed: e.seed,
      });
      radialFlash(ctx, W / 2, H * 0.42, W * (0.4 + k * 0.3), { intensite: inten * 0.8 });
      // slash traversant
      const off = (1 - inten) * 40;
      slash(ctx, -20, H * 0.6 + off, W + 20, H * 0.28 - off, (e.gros ? 16 : 11) * inten + 2, {});
      if (e.gros) slash(ctx, W + 20, H * 0.62, -20, H * 0.34, 8 * inten + 1, {});
      // encre projetée
      inkSplat(ctx, W * 0.28, H * 0.5, 30 * (0.6 + inten), { seed: e.seed + 1 });
      inkSplat(ctx, W * 0.74, H * 0.44, 22 * (0.6 + inten), { seed: e.seed + 2 });
      // kanji
      const sc = e.gros ? 1 : 0.7;
      impactText(ctx, e.kanji, W / 2, H * 0.4, (170 + k * 40) * sc, {
        rotation: -0.08,
        remplissage: e.gros ? "#ffe9b0" : "#ffffff",
      });
    } else if (e.kind === "impactRouge") {
      const inten = 1 - k;
      ctx.save();
      ctx.globalAlpha = inten * 0.5;
      halftone(ctx, 0, 0, W, H, { couleur: "#ff2020", opacite: 0.5, pas: 10, rMax: 3 });
      ctx.restore();
      slash(ctx, -20, H * 0.3, W + 20, H * 0.66, 9 * inten + 2, { couleur: "#ff5555" });
      impactText(ctx, e.kanji, W / 2, H * 0.42, 130 + k * 30, {
        rotation: 0.06,
        remplissage: "#ff5555",
        contour: "#2a0505",
      });
    }
  }
}
