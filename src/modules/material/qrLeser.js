// ============================================================
//  K3-MATERIAL · Audit Business 30.10, 11-M5 — LE SCAN DANS L'APP SANS
//  BarcodeDetector. iOS-Safari (et Firefox) n'ont pas l'API : le bouton
//  « Kamera-Scanner öffnen » n'existait pas, et l'iPhone devait passer par
//  l'appareil photo natif — qui ouvre Safari, pas la PWA installée (autre
//  session, nouvelle connexion). Ici, un lecteur UNIQUE :
//    · `nativ` : BarcodeDetector quand le navigateur l'a (Android/Chrome) ;
//    · `js`    : jsQR, chargé à la demande (import dynamique → son propre
//                chunk, rien dans le bundle principal), sur une image de la
//                vidéo réduite à 640 px au plus.
// ============================================================

/** Quel lecteur ce navigateur aura. */
export function qrLeserArt(win = typeof window !== "undefined" ? window : undefined) {
  return win && "BarcodeDetector" in win ? "nativ" : "js";
}

/** Une image (ImageData ou {data,width,height}) → le texte du QR, ou null. */
export function dekodiereBild(jsQR, bild) {
  if (!bild || !bild.width || !bild.height) return null;
  const r = jsQR(bild.data, bild.width, bild.height, { inversionAttempts: "attemptBoth" });
  return r && r.data ? r.data : null;
}

/** Le lecteur : `{ art, lesen(video) → Promise<string|null> }`. */
export async function qrLeserErstellen(win = window, { laden = () => import("jsqr") } = {}) {
  if (qrLeserArt(win) === "nativ") {
    const d = new win.BarcodeDetector({ formats: ["qr_code"] });
    return { art: "nativ", lesen: async (video) => {
      const codes = await d.detect(video);
      return codes && codes.length ? codes[0].rawValue : null;
    } };
  }
  const mod = await laden();
  const jsQR = mod && (mod.default || mod);
  const canvas = win.document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return { art: "js", lesen: async (video) => {
    const w = video && video.videoWidth, h = video && video.videoHeight;
    if (!ctx || !w || !h) return null;
    const s = Math.min(1, 640 / Math.max(w, h));
    canvas.width = Math.round(w * s); canvas.height = Math.round(h * s);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return dekodiereBild(jsQR, ctx.getImageData(0, 0, canvas.width, canvas.height));
  } };
}
