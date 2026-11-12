// ============================================================
//  09.11.2026 · KOMM-12 — LE RECADRAGE D'UNE PHOTO DE GROUPE (calcul pur).
//  le propriétaire : « on doit pouvoir bien cropper la photo de profil quand on la choisit,
//  et pourquoi quand je mets une photo ça la noircit ? »
//  ① NOIRCIE : compressImage (lib/files.js) sort un JPEG d'un canvas VIDE — un PNG
//     à fond transparent (logo, image détourée) y devenait noir (JPEG = pas d'alpha,
//     le transparent du canvas se lit noir). Ici le canvas est PEINT EN BLANC avant.
//  ② RECADRER : un carré de V px montre l'image « couverte » (au moins aussi grande
//     que le carré), zoomable (1 → ZOOM_MAX) et déplaçable ; jamais de bord vide.
// ============================================================
export const ZOOM_MAX = 4;
export const AUSGABE_PX = 256;

/** L'échelle de base : l'image COUVRE le carré V×V. */
export const deckend = (iw, ih, V) => (iw > 0 && ih > 0 ? Math.max(V / iw, V / ih) : 1);

/** Borne zoom et déplacement : l'image recouvre toujours le carré. → { zoom, dx, dy, s } */
export function begrenzen({ iw, ih, V, zoom = 1, dx = 0, dy = 0 }) {
  const z = Math.min(ZOOM_MAX, Math.max(1, Number(zoom) || 1));
  const s = deckend(iw, ih, V) * z;
  const mx = Math.max(0, (iw * s - V) / 2), my = Math.max(0, (ih * s - V) / 2);
  const klemm = (v, m) => Math.min(m, Math.max(-m, Number(v) || 0));
  return { zoom: z, dx: klemm(dx, mx), dy: klemm(dy, my), s };
}

/** La part de l'image (pixels source) que montre le carré. → { sx, sy, sw, sh } */
export function quelle({ iw, ih, V, zoom, dx, dy }) {
  const b = begrenzen({ iw, ih, V, zoom, dx, dy });
  const x0 = V / 2 + b.dx - (iw * b.s) / 2, y0 = V / 2 + b.dy - (ih * b.s) / 2;
  return { sx: -x0 / b.s, sy: -y0 / b.s, sw: V / b.s, sh: V / b.s };
}

/** Le PNG/JPEG final : un carré AUSGABE_PX, FOND BLANC (plus de noir), JPEG 0,88. */
export function zuschneiden(img, stand, { doc = typeof document !== "undefined" ? document : null, px = AUSGABE_PX } = {}) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const q = quelle({ iw, ih, V: stand.V, zoom: stand.zoom, dx: stand.dx, dy: stand.dy });
  const c = doc.createElement("canvas"); c.width = px; c.height = px;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, px, px);
  g.imageSmoothingQuality = "high";
  g.drawImage(img, q.sx, q.sy, q.sw, q.sh, 0, 0, px, px);
  return c.toDataURL("image/jpeg", 0.88);
}
