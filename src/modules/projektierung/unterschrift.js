// ============================================================
//  PROJEKTIERUNG · LES SIGNATURES DE LA FEUILLE (aides de l'écran)
//
//  Le nom des quatre lignes du cadre des signatures, et la mise au format
//  de la signature tracée dans le pad : rognée à son trait, réduite. À part
//  de l'écran (components/UnterschriftenAbschnitt.jsx) pour que le banc les
//  lise ; l'écriture elle-même est dans dossier.js (`unterschriftSetzen`).
// ============================================================

export const ROLLE_WORT = Object.freeze({ planer: "Planer", pruefer: "Planprüfer", montage: "Montage / Funktionsprüfung", tfa: "TFA" });
/**
 * La signature du pad, rognée à son trait et réduite (520 px de large au plus) : la feuille la pose dans
 * une case de 100 × 20 points, et le dossier reste léger. Sans canvas (banc), l'image est rendue telle quelle.
 * @param {string} dataUrl  PNG du pad
 * @returns {Promise<string>}
 */
export function signaturKlein(dataUrl, hoechstens = 520) {
  if (typeof document === "undefined" || typeof Image === "undefined" || !dataUrl) return Promise.resolve(dataUrl);
  return new Promise((fertig) => {
    const bild = new Image();
    bild.onerror = () => fertig(dataUrl);
    bild.onload = () => {
      try {
        const roh = document.createElement("canvas"); roh.width = bild.width; roh.height = bild.height;
        const g = roh.getContext("2d"); g.drawImage(bild, 0, 0);
        const d = g.getImageData(0, 0, roh.width, roh.height).data;
        let x0 = roh.width; let y0 = roh.height; let x1 = -1; let y1 = -1;
        for (let y = 0; y < roh.height; y += 1) for (let x = 0; x < roh.width; x += 1) {
          if (d[(y * roh.width + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        if (x1 < x0 || y1 < y0) { fertig(dataUrl); return; }
        const rand = 6; x0 = Math.max(0, x0 - rand); y0 = Math.max(0, y0 - rand); x1 = Math.min(roh.width - 1, x1 + rand); y1 = Math.min(roh.height - 1, y1 + rand);
        const b = x1 - x0 + 1; const h = y1 - y0 + 1; const k = Math.min(1, hoechstens / b);
        const ziel = document.createElement("canvas"); ziel.width = Math.max(1, Math.round(b * k)); ziel.height = Math.max(1, Math.round(h * k));
        ziel.getContext("2d").drawImage(roh, x0, y0, b, h, 0, 0, ziel.width, ziel.height);
        fertig(ziel.toDataURL("image/png"));
      } catch { fertig(dataUrl); }
    };
    bild.src = dataUrl;
  });
}
