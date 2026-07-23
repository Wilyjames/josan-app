// ============================================================
//  QR — génération 100 % HORS-LIGNE (PWA) d'un code QR en SVG.
//  Utilisé pour le suivi du matériel : chaque article du Bestand porte un QR
//  qui encode une URL profonde `…/?mat=<id>`. Scanné par l'appareil photo
//  natif (iPhone ET Android) → ouvre l'app sur l'écran d'action du matériel.
//  On rend un SVG (net à l'impression, sans réseau) à partir de la matrice.
// ============================================================
import QRCode from "qrcode";

/** URL profonde encodée dans le QR d'un article (base = origine courante en
 *  prod/staging, repli sur le domaine de prod hors navigateur). */
export function matDeepLink(artikelId, base, einheitNr = null) {
  const origin = base
    || (typeof window !== "undefined" && window.location && window.location.origin)
    || "https://josan-cockpit.de";
  const unit = einheitNr == null ? "" : `&unit=${encodeURIComponent(einheitNr)}`;
  return `${origin.replace(/\/$/, "")}/?mat=${encodeURIComponent(artikelId)}${unit}`;
}

/** SVG (chaîne) d'un QR pour un texte donné — synchrone, sans réseau.
 *  `ecl` (L/M/Q/H) : « Q » par défaut → tolère un badge central sans casser le scan. */
export function qrSvg(text, { margin = 2, size = 160, dark = "#101828", light = "#ffffff", ecl = "Q" } = {}) {
  const qr = QRCode.create(String(text == null ? "" : text), { errorCorrectionLevel: ecl });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const total = n + margin * 2;
  let path = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (data[y * n + x]) path += `M${x + margin} ${y + margin}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" `
    + `shape-rendering="crispEdges" role="img" aria-label="QR">`
    + `<rect width="${total}" height="${total}" fill="${light}"/>`
    + `<path d="${path}" fill="${dark}"/></svg>`;
}

/** Deep-link QR d'un FAHRZEUG (Wortlaut 23.07 — self-service Übernahme/
 *  Rückgabe sur le modèle du Material-QR) : scan → ?fz=<id>. */
export function fzDeepLink(fahrzeugId, base) {
  const origin = base
    || (typeof window !== "undefined" && window.location && window.location.origin)
    || "https://josan-cockpit.de";
  return `${origin.replace(/\/$/, "")}/?fz=${encodeURIComponent(fahrzeugId)}`;
}
