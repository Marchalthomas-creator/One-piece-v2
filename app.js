const characters = [
  {
    id: "luffy",
    name: "Luffy",
    desc: "Capitaine élastique au grand sourire. Version dessin simplifiée, sans asset officiel.",
    hair: "#111111",
    outfit: "#d62828",
    skin: "#f0b17a",
    hat: true
  },
  {
    id: "zoro",
    name: "Zoro",
    desc: "Sabreur déterminé, parfait pour un style sérieux ou combatif.",
    hair: "#4ade80",
    outfit: "#166534",
    skin: "#e5a06b",
    scar: true
  },
  {
    id: "nami",
    name: "Nami",
    desc: "Navigatrice maligne, style vif et expressif.",
    hair: "#f97316",
    outfit: "#38bdf8",
    skin: "#f2b27c"
  },
  {
    id: "sanji",
    name: "Sanji",
    desc: "Cuisinier élégant, idéal pour costumes et coupes stylées.",
    hair: "#facc15",
    outfit: "#111827",
    skin: "#f2b27c",
    eyebrow: true
  },
  {
    id: "robin",
    name: "Robin",
    desc: "Archéologue calme, style posé et mystérieux.",
    hair: "#1f2937",
    outfit: "#7c3aed",
    skin: "#d89663"
  }
];

const expressions = ["sourire", "sérieux", "énervé", "surpris", "clin d’œil"];
const hairs = ["court", "ébouriffé", "long", "queue", "rasé"];
const outfits = ["pirate", "kimono", "costume", "manteau", "été"];

const state = {
  character: characters[0],
  expression: "sourire",
  hairStyle: "ébouriffé",
  outfit: "pirate",
  hairColor: characters[0].hair,
  outfitColor: characters[0].outfit,
  skinColor: characters[0].skin
};

const canvas = document.getElementById("avatarCanvas");
const ctx = canvas.getContext("2d");

const characterSelect = document.getElementById("characterSelect");
const heroName = document.getElementById("heroName");
const heroDesc = document.getElementById("heroDesc");

function setup() {
  characters.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.name;
    characterSelect.appendChild(opt);
  });

  renderButtons("expressionButtons", expressions, "expression");
  renderButtons("hairButtons", hairs, "hairStyle");
  renderButtons("outfitButtons", outfits, "outfit");

  characterSelect.addEventListener("change", () => {
    state.character = characters.find(c => c.id === characterSelect.value);
    state.hairColor = state.character.hair;
    state.outfitColor = state.character.outfit;
    state.skinColor = state.character.skin;
    syncInputs();
    draw();
  });

  ["hairColor", "outfitColor", "skinColor"].forEach(id => {
    document.getElementById(id).addEventListener("input", e => {
      state[id] = e.target.value;
      draw();
    });
  });

  document.getElementById("randomize").addEventListener("click", randomize);
  document.getElementById("download").addEventListener("click", downloadAvatar);

  syncInputs();
  draw();
}

function renderButtons(containerId, values, key) {
  const container = document.getElementById(containerId);
  values.forEach(value => {
    const btn = document.createElement("button");
    btn.textContent = value;
    btn.addEventListener("click", () => {
      state[key] = value;
      draw();
    });
    container.appendChild(btn);
  });
}

function syncInputs() {
  document.getElementById("hairColor").value = state.hairColor;
  document.getElementById("outfitColor").value = state.outfitColor;
  document.getElementById("skinColor").value = state.skinColor;
}

function refreshActiveButtons() {
  document.querySelectorAll("button").forEach(btn => btn.classList.remove("active"));
  [...document.querySelectorAll("#expressionButtons button")].forEach(btn => {
    btn.classList.toggle("active", btn.textContent === state.expression);
  });
  [...document.querySelectorAll("#hairButtons button")].forEach(btn => {
    btn.classList.toggle("active", btn.textContent === state.hairStyle);
  });
  [...document.querySelectorAll("#outfitButtons button")].forEach(btn => {
    btn.classList.toggle("active", btn.textContent === state.outfit);
  });
}

function draw() {
  refreshActiveButtons();
  heroName.textContent = state.character.name;
  heroDesc.textContent = state.character.desc;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawBody();
  drawHead();
  drawHair();
  drawFace();
  drawAccessories();
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#87ceeb");
  g.addColorStop(.68, "#fde68a");
  g.addColorStop(1, "#0ea5e9");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(255,255,255,.8)";
  for (const [x,y,r] of [[90,80,34],[130,78,24],[395,105,42],[435,105,28]]) {
    circle(x,y,r);
  }
}

function drawBody() {
  ctx.save();
  ctx.translate(260, 420);

  ctx.fillStyle = state.outfitColor;
  roundedRect(-110, -30, 220, 190, 36);
  ctx.fill();

  if (state.outfit === "kimono") {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-85, -20); ctx.lineTo(75, 150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(85, -20); ctx.lineTo(-75, 150); ctx.stroke();
  }

  if (state.outfit === "costume") {
    ctx.fillStyle = "#111827";
    triangle(-110, -25, -20, 160, -110, 160);
    triangle(110, -25, 20, 160, 110, 160);
    ctx.fillStyle = "#fff";
    triangle(-45, -20, 0, 80, 45, -20);
  }

  if (state.outfit === "manteau") {
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(-105, 10); ctx.lineTo(-150, 120); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(105, 10); ctx.lineTo(150, 120); ctx.stroke();
  }

  if (state.outfit === "été") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(-90, 10, 180, 16);
    ctx.fillRect(-90, 55, 180, 16);
  }

  ctx.restore();
}

function drawHead() {
  ctx.fillStyle = state.skinColor;
  circle(260, 260, 92);

  ctx.fillStyle = state.skinColor;
  roundedRect(225, 335, 70, 70, 28);
  ctx.fill();

  ctx.fillStyle = "rgba(0,0,0,.12)";
  circle(170, 265, 18);
  circle(350, 265, 18);
}

function drawHair() {
  ctx.fillStyle = state.hairColor;

  if (state.hairStyle === "court") {
    halfCircle(260, 230, 96);
  }

  if (state.hairStyle === "ébouriffé") {
    halfCircle(260, 230, 96);
    for (let i = -80; i <= 80; i += 28) {
      triangle(260+i, 155 + Math.abs(i)/5, 245+i, 225, 285+i, 225);
    }
  }

  if (state.hairStyle === "long") {
    roundedRect(150, 185, 55, 210, 28); ctx.fill();
    roundedRect(315, 185, 55, 210, 28); ctx.fill();
    halfCircle(260, 220, 104);
  }

  if (state.hairStyle === "queue") {
    halfCircle(260, 225, 96);
    roundedRect(340, 205, 55, 155, 28); ctx.fill();
  }

  if (state.hairStyle === "rasé") {
    ctx.globalAlpha = .35;
    halfCircle(260, 230, 92);
    ctx.globalAlpha = 1;
  }
}

function drawFace() {
  ctx.fillStyle = "#111827";

  if (state.expression === "clin d’œil") {
    ctx.fillRect(220, 255, 28, 6);
    circle(300, 258, 8);
  } else {
    circle(225, 258, 8);
    circle(295, 258, 8);
  }

  if (state.expression === "sourire") {
    smile(260, 292, 45, 22);
  } else if (state.expression === "sérieux") {
    ctx.fillRect(232, 300, 56, 7);
  } else if (state.expression === "énervé") {
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(208, 236); ctx.lineTo(245, 248); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(312, 236); ctx.lineTo(275, 248); ctx.stroke();
    ctx.fillRect(235, 300, 50, 8);
  } else if (state.expression === "surpris") {
    circle(260, 302, 18);
    ctx.fillStyle = state.skinColor;
    circle(260, 296, 8);
  } else if (state.expression === "clin d’œil") {
    smile(260, 292, 36, 18);
  }

  if (state.character.scar) {
    ctx.strokeStyle = "#8b1e1e";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(205, 235); ctx.lineTo(232, 283); ctx.stroke();
  }

  if (state.character.eyebrow) {
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(306, 242, 12, 0, Math.PI * 1.4);
    ctx.stroke();
  }
}

function drawAccessories() {
  if (state.character.hat) {
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.ellipse(260, 190, 135, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f59e0b";
    roundedRect(190, 125, 140, 68, 28);
    ctx.fill();

    ctx.fillStyle = "#dc2626";
    ctx.fillRect(190, 168, 140, 18);
  }

  if (state.character.id === "zoro") {
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(380, 360); ctx.lineTo(450, 190); ctx.stroke();
    ctx.fillStyle = "#111827";
    roundedRect(370, 355, 25, 65, 8); ctx.fill();
  }
}

function circle(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function halfCircle(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
}

function roundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function triangle(x1, y1, x2, y2, x3, y3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function smile(x, y, w, h) {
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, w/2, 0, Math.PI);
  ctx.stroke();
}

function randomize() {
  state.character = characters[Math.floor(Math.random() * characters.length)];
  state.expression = expressions[Math.floor(Math.random() * expressions.length)];
  state.hairStyle = hairs[Math.floor(Math.random() * hairs.length)];
  state.outfit = outfits[Math.floor(Math.random() * outfits.length)];
  state.hairColor = randomColor();
  state.outfitColor = randomColor();
  state.skinColor = ["#f2b27c", "#e5a06b", "#d89663", "#8d5524"][Math.floor(Math.random()*4)];
  characterSelect.value = state.character.id;
  syncInputs();
  draw();
}

function randomColor() {
  return "#" + Math.floor(Math.random()*16777215).toString(16).padStart(6, "0");
}

function downloadAvatar() {
  const link = document.createElement("a");
  link.download = `${state.character.name}-avatar.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

setup();
