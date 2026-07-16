// Sérialise le <svg> du personnage et le redessine sur un canvas pour en
// exporter un PNG haute résolution (le SVG lui-même n'est jamais un fichier
// "image" exportable directement — cette étape canvas est nécessaire).
export async function exporterPersonnagePng(svgElement, { largeur = 960, hauteur = 1260 } = {}) {
  const clone = svgElement.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", largeur);
  clone.setAttribute("height", hauteur);

  const source = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    const charge = new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("Impossible de préparer l'image du personnage."));
    });
    img.src = url;
    await charge;

    const canvas = document.createElement("canvas");
    canvas.width = largeur;
    canvas.height = hauteur;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, largeur, hauteur);

    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Export impossible."))), "image/png");
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
