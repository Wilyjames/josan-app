// ============================================================
//  M3 (08.12.2026) HOTFIX — LE TANKBELEG ROGNÉ AVANT LEXOFFICE. Ordre de la propriétaire (verbatim) :
//  « avant d'envoyer les Beleg dans Lexoffice, le Kraftstoff doit avoir la possibilité de bien rogner le PDF... la photo
//  doit être transformée en PDF au niveau du Tankbeleg... et tout doit être rogné avant d'aller sur Lexoffice ».
//
//  Clé CLIENT ET EDGE kraftstoff:beleg_zuschneiden_1208 (absente / "aus" = AUS : rien de ce fichier n'est appelé,
//  l'écran d'hier à l'octet ; l'edge lexoffice-tankbeleg ne cherche aucun Zuschnitt). AN :
//   · une pièce de Tankbeleg (photo jpg/png — HEIC si le navigateur la décode — ou PDF, chaque page) se rogne : cadre à
//     quatre poignées, rotation de 90°, détection automatique du bord du ticket ; le résultat est UN PDF (une page par
//     page rognée, à la taille du ticket, jamais plus grande qu'A4), déposé sous une id NEUVE `<id>-zuschnitt` ;
//   · l'ORIGINAL n'est jamais touché ni effacé : le Beleg le cite toujours (dateiId / dateien) ; le PDF rogné le cite
//     (`quelle`) et se retrouve par son id (`zuschnittId`) — les deux sont référencés ;
//   · « An Lexoffice freigeben » ouvre d'abord le rognage de chaque pièce pas encore rognée ; la Freigabe ne part
//     qu'une fois toutes les pièces de l'unité rognées ; l'edge envoie la pièce rognée à la place de l'original.
//  Aucune dépendance nouvelle : pdf-lib (déjà au paquet, chargé à la demande comme en Projektierung) et pdf.js (règle de
//  la maison, lib/pdfjsLaden.js). Aucun lien avec la paie.
//  Fiche : docs/schalter/kraftstoff-beleg-zuschneiden-1208.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { getFileStand, saveFile } from "../../lib/files.js";
import { sDateiMeta, sKopf } from "../../lib/storage.js";
import { pdfjsLaden } from "../../lib/pdfjsLaden.js";

export const BELEG_ZUSCHNITT_SCHALTER = "kraftstoff:beleg_zuschneiden_1208";
export function belegZuschnittAn() { try { return schalterAn(BELEG_ZUSCHNITT_SCHALTER) === true; } catch { return false; } }

/** Le suffixe de l'id du PDF rogné — le MÊME que l'edge lexoffice-tankbeleg (kern.js, ZUSCHNITT_SUFFIX). */
export const ZUSCHNITT_SUFFIX = "-zuschnitt";
export function zuschnittId(id) { return String(id || "") + ZUSCHNITT_SUFFIX; }
export function istZuschnittId(id) { return String(id || "").endsWith(ZUSCHNITT_SUFFIX); }

// ---------- géométrie pure (coordonnées normalisées 0..1 de l'image TOURNÉE) ----------
export const RAHMEN_MIN = 0.05;
export const GANZ = Object.freeze({ x: 0, y: 0, w: 1, h: 1 });
const klemm = (v, a, b) => Math.min(b, Math.max(a, v));
const r4 = (v) => Math.round(v * 10000) / 10000;

/** Un cadre valide : dans l'image, au moins RAHMEN_MIN de côté. */
export function rahmenNormal(r) {
  const o = r && typeof r === "object" ? r : GANZ;
  const w = klemm(Number(o.w) || 0, RAHMEN_MIN, 1), h = klemm(Number(o.h) || 0, RAHMEN_MIN, 1);
  const x = klemm(Number(o.x) || 0, 0, 1 - w), y = klemm(Number(o.y) || 0, 0, 1 - h);
  return { x: r4(x), y: r4(y), w: r4(w), h: r4(h) };
}

/** Tirer une poignée (nw, ne, sw, se) ou le cadre entier (mitte) de (dx, dy), en fraction de l'image. Le coin opposé
 *  reste en place ; le cadre ne sort jamais de l'image et ne passe jamais sous RAHMEN_MIN. */
export function rahmenZiehen(r, griff, dx, dy) {
  const a = rahmenNormal(r);
  if (griff === "mitte") return rahmenNormal({ ...a, x: a.x + dx, y: a.y + dy });
  let l = a.x, t = a.y, rr = a.x + a.w, b = a.y + a.h;
  if (griff === "nw" || griff === "sw") l = klemm(l + dx, 0, rr - RAHMEN_MIN);
  if (griff === "ne" || griff === "se") rr = klemm(rr + dx, l + RAHMEN_MIN, 1);
  if (griff === "nw" || griff === "ne") t = klemm(t + dy, 0, b - RAHMEN_MIN);
  if (griff === "sw" || griff === "se") b = klemm(b + dy, t + RAHMEN_MIN, 1);
  return rahmenNormal({ x: l, y: t, w: rr - l, h: b - t });
}

/** L'image tourne de 90° dans le sens horaire : le cadre suit (le même morceau de ticket reste encadré). */
export function rahmenDrehen(r) {
  const a = rahmenNormal(r);
  return rahmenNormal({ x: 1 - a.y - a.h, y: a.x, w: a.h, h: a.w });
}
export function drehungWeiter(grad) { return (((Number(grad) || 0) + 90) % 360 + 360) % 360; }

/** Le cadre en pixels entiers d'une image de breite × hoehe. */
export function pixelRahmen(r, breite, hoehe) {
  const a = rahmenNormal(r);
  const x = Math.round(a.x * breite), y = Math.round(a.y * hoehe);
  return { x, y, w: Math.max(1, Math.min(breite - x, Math.round(a.w * breite))), h: Math.max(1, Math.min(hoehe - y, Math.round(a.h * hoehe))) };
}

/** A4 en points PDF ; la page prend la taille du ticket (150 dpi), réduite pour tenir dans A4, jamais agrandie. */
export const A4_PT = Object.freeze([595.28, 841.89]);
export const DPI = 150;
export function seitenMass(wPx, hPx) {
  const w = Math.max(1, Number(wPx) || 1) * 72 / DPI, h = Math.max(1, Number(hPx) || 1) * 72 / DPI;
  const s = Math.min(1, A4_PT[0] / w, A4_PT[1] / h);
  return [Math.round(w * s * 100) / 100, Math.round(h * s * 100) / 100];
}

/** Détection automatique du ticket : la luminance du BORD de l'image est le fond ; le cadre englobe les lignes et
 *  colonnes où assez de pixels s'en écartent. `grau` = luminances (0..255) d'une image réduite breite × hoehe.
 *  Rien de net (fond uni, ticket qui remplit tout) → l'image entière. Pure. */
export function autoRahmen(grau, breite, hoehe, { schwelle = 40, anteil = 0.03, rand = 0.015 } = {}) {
  if (!grau || breite < 8 || hoehe < 8 || grau.length < breite * hoehe) return { ...GANZ };
  const ring = [];
  const d = Math.max(1, Math.round(Math.min(breite, hoehe) * 0.03));
  for (let y = 0; y < hoehe; y++) for (let x = 0; x < breite; x++)
    if (x < d || y < d || x >= breite - d || y >= hoehe - d) ring.push(grau[y * breite + x]);
  ring.sort((p, q) => p - q);
  const fond = ring[Math.floor(ring.length / 2)];
  const zeilen = new Array(hoehe).fill(0), spalten = new Array(breite).fill(0);
  for (let y = 0; y < hoehe; y++) for (let x = 0; x < breite; x++)
    if (Math.abs(grau[y * breite + x] - fond) > schwelle) { zeilen[y]++; spalten[x]++; }
  const ersterLetzter = (arr, n) => {
    let a = -1, b = -1;
    for (let i = 0; i < arr.length; i++) if (arr[i] > n * anteil) { if (a < 0) a = i; b = i; }
    return [a, b];
  };
  const [t, b] = ersterLetzter(zeilen, breite), [l, r] = ersterLetzter(spalten, hoehe);
  if (t < 0 || l < 0) return { ...GANZ };
  const roh = rahmenNormal({ x: l / breite - rand, y: t / hoehe - rand, w: (r - l + 1) / breite + 2 * rand, h: (b - t + 1) / hoehe + 2 * rand });
  if (roh.w * roh.h < 0.1 || roh.w * roh.h > 0.97) return { ...GANZ };
  return roh;
}

// ---------- état « déjà rogné » ----------
const bekannt = new Set();   // ids d'ORIGINAUX dont le PDF rogné existe (déposé ici ou lu au serveur)
export function zuschnittBekannt(id) { return bekannt.has(String(id)); }
export function zuschnittMerken(id) { bekannt.add(String(id)); }
/** Banc seulement. */
export function zuschnittVergessen() { bekannt.clear(); }

/** Les ids (originaux) dont le PDF rogné MANQUE. Ordre : le cache, puis les métadonnées au serveur en une lecture,
 *  puis l'en-tête de la clé, puis la lecture entière (démo, poste seul). Une lecture tombée compte comme MANQUANT :
 *  rien ne part sans Zuschnitt prouvé. */
export async function zuschnittFehlend(ids, { meta = sDateiMeta, kopf = sKopf, lesen = getFileStand } = {}) {
  const alle = [...new Set((Array.isArray(ids) ? ids : []).map((x) => String(x || "")).filter((x) => x && !istZuschnittId(x)))];
  let offen = alle.filter((id) => !bekannt.has(id));
  if (!offen.length) return [];
  try {
    const m = await meta(offen.map((id) => "file:" + zuschnittId(id)));
    if (m && typeof m === "object") for (const id of offen) if (m["file:" + zuschnittId(id)]) bekannt.add(id);
  } catch { /* le chemin suivant */ }
  offen = offen.filter((id) => !bekannt.has(id));
  for (const id of offen) {
    try {
      const k = await kopf("file:" + zuschnittId(id));
      if (k && k.da) { bekannt.add(id); continue; }
      if (k && !k.da) continue;
      const s = await lesen(zuschnittId(id));
      if (s && s.stand === "da" && s.datei && s.datei.data) bekannt.add(id);
    } catch { /* manquant */ }
  }
  return alle.filter((id) => !bekannt.has(id));
}

// ---------- lecture des pages (navigateur) ----------
export const MAX_SEITEN = 8;   // comme l'OCR (kraftstoff/ocr.js) : personne ne tanke 50 pages
export const MAX_KANTE = 2000;     // la vue (pages PDF rendues)
export const AUSGABE_KANTE = 1754; // le PDF : A4 à 150 dpi suffit, la pièce reste loin des 5 Mo de Lexware
export const ZUSCHNITT_UNLESBAR = "Datei konnte nicht gelesen werden — bitte als JPG/PNG oder PDF hochladen";

export function istPdf(datei) {
  return !!datei && (/pdf/i.test(String(datei.type || "")) || /^data:application\/pdf/i.test(String(datei.data || "")) || /\.pdf$/i.test(String(datei.name || "")));
}
function bildLaden(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(ZUSCHNITT_UNLESBAR)); i.src = src; });
}
function leinwand(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function freigeben(c) { try { c.width = 0; c.height = 0; } catch { /* rien */ } }

/** Les pages d'une pièce, en images : [{ src (data-URL), breite, hoehe }]. Photo : une page ; PDF : chaque page (au
 *  plus MAX_SEITEN), rendue par pdf.js. */
export async function quelleSeiten(datei) {
  if (!datei || typeof datei.data !== "string") throw new Error(ZUSCHNITT_UNLESBAR);
  if (!istPdf(datei)) {
    const img = await bildLaden(datei.data);
    return [{ src: datei.data, breite: img.naturalWidth || img.width, hoehe: img.naturalHeight || img.height }];
  }
  const pdfjs = await pdfjsLaden();
  const b64 = String(datei.data).split(",")[1] || "";
  const roh = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const doc = await pdfjs.getDocument({ data: roh }).promise;
  const seiten = [];
  for (let s = 1; s <= Math.min(doc.numPages, MAX_SEITEN); s++) {
    const page = await doc.getPage(s);
    const v1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: Math.min(2.5, MAX_KANTE / Math.max(v1.width, v1.height)) });
    const c = leinwand(vp.width, vp.height);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
    seiten.push({ src: c.toDataURL("image/jpeg", 0.92), breite: c.width, hoehe: c.height });
    freigeben(c);
  }
  return seiten;
}

/** Une page tournée de `grad` (0/90/180/270, sens horaire). */
export async function seiteDrehen(seite, grad) {
  const g = ((Number(grad) || 0) % 360 + 360) % 360;
  if (!g) return seite;
  const img = await bildLaden(seite.src);
  const quer = g === 90 || g === 270;
  const c = leinwand(quer ? seite.hoehe : seite.breite, quer ? seite.breite : seite.hoehe);
  try {
    const ctx = c.getContext("2d");
    ctx.translate(c.width / 2, c.height / 2); ctx.rotate(g * Math.PI / 180);
    ctx.drawImage(img, -seite.breite / 2, -seite.hoehe / 2, seite.breite, seite.hoehe);
    return { src: c.toDataURL("image/jpeg", 0.92), breite: c.width, hoehe: c.height };
  } finally { freigeben(c); }
}

/** Le cadre automatique d'une page (image réduite à ~160 px). */
export async function seiteAutoRahmen(seite) {
  try {
    const img = await bildLaden(seite.src);
    const s = 160 / Math.max(seite.breite, seite.hoehe);
    const c = leinwand(seite.breite * s, seite.hoehe * s);
    try {
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      const grau = new Uint8Array(c.width * c.height);
      for (let i = 0; i < grau.length; i++) grau[i] = Math.round(0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]);
      return autoRahmen(grau, c.width, c.height);
    } finally { freigeben(c); }
  } catch { return { ...GANZ }; }
}

/** La page tournée, rognée : JPEG (au plus AUSGABE_KANTE de côté). */
export async function seiteSchneiden(seite, rahmen) {
  const img = await bildLaden(seite.src);
  const p = pixelRahmen(rahmen, seite.breite, seite.hoehe);
  const s = Math.min(1, AUSGABE_KANTE / Math.max(p.w, p.h));
  const c = leinwand(p.w * s, p.h * s);
  try {
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, p.x, p.y, p.w, p.h, 0, 0, c.width, c.height);
    return { src: c.toDataURL("image/jpeg", 0.85), breite: c.width, hoehe: c.height };
  } finally { freigeben(c); }
}

/** Les pages rognées (JPEG) → UN PDF (data-URL), une page par image, à la taille du ticket (≤ A4). */
export async function pdfAusSeiten(seiten, pdfLib = null) {
  const lib = pdfLib || await import("pdf-lib");
  const doc = await lib.PDFDocument.create();
  for (const s of seiten || []) {
    const b64 = String(s.src).split(",")[1] || "";
    const bild = await doc.embedJpg(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
    const [w, h] = seitenMass(s.breite, s.hoehe);
    doc.addPage([w, h]).drawImage(bild, { x: 0, y: 0, width: w, height: h });
  }
  doc.setTitle("Tankbeleg (zugeschnitten)");
  doc.setProducer("josan-app");
  return doc.saveAsBase64({ dataUri: true });
}

/** Le nom du PDF rogné : le nom d'origine, sans extension, + « -zugeschnitten.pdf ». */
export function zuschnittName(name) {
  const basis = String(name || "Beleg").replace(/\.[A-Za-z0-9]{1,5}$/, "") || "Beleg";
  return basis + "-zugeschnitten.pdf";
}

/** Dépose le PDF rogné sous `<id>-zuschnitt` (l'original n'est ni relu ni réécrit) ; rend l'id du PDF rogné. */
export async function zuschnittSpeichern(origId, { name, pdf, seiten = 1, wer = null, jetzt = new Date() }, speichern = saveFile) {
  if (!origId || istZuschnittId(origId)) throw new Error("Keine Originaldatei");
  if (typeof pdf !== "string" || !/^data:application\/pdf;base64,/.test(pdf)) throw new Error("Datei ist leer");
  const zid = zuschnittId(origId);
  await speichern(zid, { name: zuschnittName(name), type: "application/pdf", data: pdf,
    quelle: String(origId), zugeschnittenAm: jetzt.toISOString(), zugeschnittenVon: wer || null, seiten });
  bekannt.add(String(origId));
  return zid;
}
