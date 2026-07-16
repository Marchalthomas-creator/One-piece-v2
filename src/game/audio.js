// Effets sonores 100% synthétisés (Web Audio) — aucun fichier audio.
// Le contexte est créé/repris au premier geste de l'utilisateur.

let ctx = null;
let master = null;
let muted = false;

function ac() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  return ctx;
}

export function resumeAudio() {
  const c = ac();
  if (c.state === "suspended") c.resume();
}

export function setMuted(v) {
  muted = v;
  if (master) master.gain.value = v ? 0 : 0.9;
}
export function isMuted() {
  return muted;
}

function bruit(dur) {
  const c = ac();
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

function env(node, t0, a, d, peak = 1) {
  const g = ac().createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  node.connect(g);
  return g;
}

// Parade métallique nette (キン！)
export function sfxParade() {
  const c = ac();
  const t = c.currentTime;
  const src = bruit(0.18);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 3200;
  bp.Q.value = 6;
  src.connect(bp);
  const g = env(bp, t, 0.002, 0.16, 0.6);
  g.connect(master);
  src.start(t);
  src.stop(t + 0.2);
  // ping harmonique
  [2400, 3600].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.18);
    const og = env(o, t, 0.001, 0.2, 0.25 - i * 0.08);
    og.connect(master);
    o.start(t);
    o.stop(t + 0.24);
  });
}

// Impact grave d'un coup porté (ドン！)
export function sfxImpact() {
  const c = ac();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(180, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
  const g = env(o, t, 0.004, 0.3, 0.9);
  g.connect(master);
  o.start(t);
  o.stop(t + 0.36);
  const src = bruit(0.12);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 800;
  src.connect(lp);
  const ng = env(lp, t, 0.002, 0.12, 0.5);
  ng.connect(master);
  src.start(t);
  src.stop(t + 0.14);
}

// Sifflement d'une lame qui fend l'air
export function sfxWhoosh() {
  const c = ac();
  const t = c.currentTime;
  const src = bruit(0.3);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(600, t);
  bp.frequency.exponentialRampToValueAtTime(2600, t + 0.22);
  bp.Q.value = 1.4;
  src.connect(bp);
  const g = env(bp, t, 0.05, 0.24, 0.35);
  g.connect(master);
  src.start(t);
  src.stop(t + 0.32);
}

// Joueur touché : buzz descendant
export function sfxTouche() {
  const c = ac();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(300, t);
  o.frequency.exponentialRampToValueAtTime(70, t + 0.35);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1200;
  o.connect(lp);
  const g = env(lp, t, 0.005, 0.4, 0.5);
  g.connect(master);
  o.start(t);
  o.stop(t + 0.46);
}

// Ōgi prête : arpège brillant
export function sfxOgiReady() {
  const c = ac();
  const t = c.currentTime;
  [523, 659, 784, 1047].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    const g = env(o, t + i * 0.07, 0.01, 0.22, 0.3);
    g.connect(master);
    o.start(t + i * 0.07);
    o.stop(t + i * 0.07 + 0.3);
  });
}

// Coup de tambour taiko (rythme / tension)
export function sfxTaiko() {
  const c = ac();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.18);
  const g = env(o, t, 0.003, 0.22, 0.8);
  g.connect(master);
  o.start(t);
  o.stop(t + 0.26);
}

// Ōgi : accord puissant + descente
export function sfxOgi() {
  const c = ac();
  const t = c.currentTime;
  [130, 195, 260].forEach((f) => {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 0.5);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1800;
    o.connect(lp);
    const g = env(lp, t, 0.01, 0.6, 0.35);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.66);
  });
  sfxImpact();
}
