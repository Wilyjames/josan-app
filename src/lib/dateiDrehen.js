// ============================================================
//  HF22 · 17.11.2026 (propriétaire, via M6) — TOURNER UNE PIÈCE.
//
//  « les PDF des Leistungsnachweise viennent souvent penchés — on doit avoir
//  un outil pour tourner le Leistungsnachweis ».
//
//  CE FICHIER EST LE MOTEUR, ET RIEN D'AUTRE : il rend une pièce NEUVE, il
//  n'écrit nulle part et ne lit aucun magasin.
//   · un PDF : l'attribut /Rotate de la page (pdf-lib, `setRotation`). Les
//     flux de contenu de la page ne sont pas redessinés : la page est la même,
//     elle se présente tournée. Le fichier, lui, est réécrit par pdf-lib —
//     ce n'est donc PAS l'original octet pour octet (l'original reste rangé
//     sous son id, voir modules/ln/lnDrehen.js).
//   · une photo : le dessin tourné sur un canvas (appareil seulement).
//  pdf-lib se charge à la demande : personne ne le paie sans tourner.
// ============================================================

/** Un angle ramené à 0, 90, 180 ou 270 (sens horaire). */
export function gradNorm(grad) {
  const n = Math.round((Number(grad) || 0) / 90) * 90;
  return ((n % 360) + 360) % 360;
}

/** `{ "1": 90, "2": 0 }` → `[{ seite: 1, grad: 90 }]` — sans les tours nuls. */
export function schritteListe(schritte) {
  return Object.keys(schritte || {})
    .map((s) => ({ seite: Number(s), grad: gradNorm(schritte[s]) }))
    .filter((s) => Number.isInteger(s.seite) && s.seite >= 1 && s.grad !== 0)
    .sort((a, b) => a.seite - b.seite);
}

/** « 90°, Seite 2 » · « 90°, Seiten 1–3 » · « Seite 1: 90°, Seite 2: 180° ». */
export function drehungText(liste) {
  const l = Array.isArray(liste) ? liste : schritteListe(liste);
  if (!l.length) return "";
  const gleich = l.every((s) => s.grad === l[0].grad);
  if (l.length === 1) return `${l[0].grad}°, Seite ${l[0].seite}`;
  if (gleich) return `${l[0].grad}°, Seiten ${l.map((s) => s.seite).join(", ")}`;
  return l.map((s) => `Seite ${s.seite}: ${s.grad}°`).join(", ");
}

export function istPdfDatei(datei) {
  const typ = String((datei && datei.type) || "").toLowerCase();
  return typ.includes("pdf") || /^data:application\/pdf/i.test(String((datei && datei.data) || ""));
}
export function istBildDatei(datei) {
  const typ = String((datei && datei.type) || "").toLowerCase();
  return typ.startsWith("image/") || /^data:image\//i.test(String((datei && datei.data) || ""));
}

/** Le nombre de pages d'un PDF et leur /Rotate actuel. */
export async function pdfSeitenDrehung(dataUrl) {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(String(dataUrl), { updateMetadata: false, ignoreEncryption: true });
  return doc.getPages().map((p, i) => ({ seite: i + 1, grad: gradNorm(p.getRotation().angle) }));
}

/** Rend la data-URL d'un PDF dont les pages nommées sont tournées de `grad`
 *  EN PLUS de leur rotation actuelle. Une page absente du PDF est un refus. */
export async function pdfDrehen(dataUrl, schritte) {
  const liste = schritteListe(schritte);
  if (!liste.length) return String(dataUrl);
  const { PDFDocument, degrees } = await import("pdf-lib");
  const doc = await PDFDocument.load(String(dataUrl), { updateMetadata: false, ignoreEncryption: true });
  const seiten = doc.getPages();
  for (const s of liste) {
    const p = seiten[s.seite - 1];
    if (!p) throw new Error(`Seite ${s.seite} gibt es in dieser Datei nicht`);
    p.setRotation(degrees(gradNorm(p.getRotation().angle + s.grad)));
  }
  return doc.saveAsBase64({ dataUri: true });
}

/** Une photo tournée, redessinée (appareil : il faut un canvas). */
export async function bildDrehen(dataUrl, grad) {
  const g = gradNorm(grad);
  if (!g) return String(dataUrl);
  if (typeof document === "undefined" || typeof Image === "undefined") throw new Error("Foto kann auf diesem Gerät nicht gedreht werden");
  const bild = await new Promise((ok, nein) => {
    const i = new Image();
    i.onload = () => ok(i); i.onerror = () => nein(new Error("Foto nicht lesbar"));
    i.src = String(dataUrl);
  });
  const quer = g === 90 || g === 270;
  const canvas = document.createElement("canvas");
  canvas.width = quer ? bild.naturalHeight : bild.naturalWidth;
  canvas.height = quer ? bild.naturalWidth : bild.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Foto kann auf diesem Gerät nicht gedreht werden");
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((g * Math.PI) / 180);
  ctx.drawImage(bild, -bild.naturalWidth / 2, -bild.naturalHeight / 2);
  const png = /^data:image\/png/i.test(String(dataUrl));
  return png ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.92);
}

/** LA PIÈCE TOURNÉE : `{ datei, liste }`. Le nom et le type restent ; une
 *  photo n'a qu'une « page », la 1. `bild` n'existe que pour le banc. */
export async function dateiDrehen(datei, schritte, { bild = bildDrehen } = {}) {
  if (!datei || !datei.data) throw new Error("Datei ist leer");
  const liste = schritteListe(schritte);
  if (!liste.length) throw new Error("Keine Drehung gewählt");
  if (istPdfDatei(datei)) {
    return { datei: { name: datei.name || "", type: "application/pdf", data: await pdfDrehen(datei.data, schritte) }, liste };
  }
  if (istBildDatei(datei)) {
    const eins = liste.filter((s) => s.seite === 1);
    if (!eins.length) throw new Error("Seite 1 fehlt");
    const data = await bild(datei.data, eins[0].grad);
    const typ = (/^data:([^;,]+)/i.exec(data) || [])[1] || datei.type || "image/jpeg";
    return { datei: { name: datei.name || "", type: typ, data }, liste: eins };
  }
  throw new Error("Nur PDF oder Foto lassen sich drehen");
}
