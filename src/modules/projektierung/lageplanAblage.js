// ============================================================
//  PROJEKTIERUNG · LA PAGE DU LAGEPLAN GARDÉE AVEC LE DOSSIER
//
//  Clé `projektierung:lageplan_behalten`, ÉTEINTE par défaut.
//
//  Jusqu'ici le PDF du Sicherungsplan n'est jamais rangé (repository.js :
//  nom et empreinte, rien d'autre). Conséquence : pour dessiner dans le
//  Lageplan ou sortir une feuille avec le plan de voies, il faut re-choisir
//  le fichier à chaque réouverture du dossier.
//
//  Sous la clé, le planificateur peut garder LA PAGE DU LAGEPLAN — elle
//  seule, pas le Sicherungsplan :
//    · un extrait PDF est fabriqué : même nombre de pages que l'original,
//      les pages gardées à LEUR numéro, toutes les autres VIDES. Les numéros
//      de page du dossier (dessin, annexes) restent donc justes, sans table
//      de correspondance ;
//    · les octets vont au magasin de fichiers de la maison (`saveFile`,
//      lib/files.js), sous un id calculé du dossier : un fichier par dossier,
//      remplacé quand la page change ;
//    · le dossier n'en porte que le RENVOI (`lageplanDatei` : id, empreinte,
//      pages, taille) — jamais d'octets.
//  Rien ne se garde sans le geste du planificateur ; « Entfernen » retire le
//  fichier et le renvoi ; la suppression du dossier retire le fichier.
//
//  Les refus sont des valeurs (`{ fehler: "lageplan_…" }`).
//  Banc : src/modules/projektierung/__tests__/lageplanAblage.test.js
// ============================================================
import { sha256Hex } from "../../lib/dokument/empreinte.js";
import { DATEI_DATA_URL_MAX } from "../../lib/dateiGrenze.js";
import { pdfDatenUrl } from "./ablage.js";
import { lageplanAnlage } from "./blattLageplan.js";

export const LAGEPLAN_ABLAGE_FEHLER = Object.freeze({
  DATEI_FEHLT: "lageplan_datei_fehlt", UNLESBAR: "lageplan_datei_unlesbar", SEITE_FEHLT: "lageplan_seite_fehlt",
  ZU_GROSS: "lageplan_zu_gross", SPEICHER: "lageplan_speicher_fehler", NICHT_DA: "lageplan_nicht_gefunden",
});
const F = LAGEPLAN_ABLAGE_FEHLER;
export const LAGEPLAN_ABLAGE_TEXT = Object.freeze({
  [F.DATEI_FEHLT]: "Zum Speichern der Lageplan-Seite bitte zuerst die Datei des Sicherungsplans wählen.",
  [F.UNLESBAR]: "Die Datei des Sicherungsplans konnte nicht gelesen werden: Die Lageplan-Seite wurde nicht gespeichert.",
  [F.SEITE_FEHLT]: "Es ist keine Seite des Lageplans gewählt: Es wurde nichts gespeichert.",
  [F.ZU_GROSS]: "Die Lageplan-Seite ist zu groß zum Speichern (höchstens etwa 2,5 MB). Sie wurde nicht gespeichert.",
  [F.SPEICHER]: "Die Lageplan-Seite konnte nicht gespeichert werden.",
  [F.NICHT_DA]: "Die gespeicherte Lageplan-Seite wurde nicht gefunden. Bitte die Datei des Sicherungsplans erneut wählen.",
});

/** L'id du fichier gardé : un par dossier. */
export const lageplanDateiId = (dossierId) => `pj-lageplan-${dossierId}`;

/**
 * Les pages à garder : celles des dessins ET la page de plan de voies que reprend une feuille sans dessin
 * (blattLageplan.js). Tout ce que le dossier peut demander au fichier est ainsi dans l'extrait : aucune
 * feuille ne sort avec une page vide à la place de son plan.
 */
export function lageplanSeitenVon(dossier, modell) {
  const seiten = new Set();
  for (const z of Object.values((dossier && dossier.zeichnungen) || {})) if (z && Number.isInteger(z.seite) && z.seite >= 1) seiten.add(z.seite);
  const a = lageplanAnlage(modell || (dossier && dossier.modell) || null, null);
  if (a && Number.isInteger(a.seite)) seiten.add(a.seite);
  return [...seiten].sort((x, y) => x - y);
}

const alsBytes = (b) => (b instanceof Uint8Array ? b : b instanceof ArrayBuffer ? new Uint8Array(b) : ArrayBuffer.isView(b) ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : null);

/**
 * L'extrait : même nombre de pages, les pages gardées à leur numéro, les autres vides.
 * @param {object} pdfLib          le module pdf-lib déjà chargé
 * @param {Uint8Array|ArrayBuffer} planBytes  le Sicherungsplan
 * @param {number[]} seiten        numéros de page à garder (1 = première)
 * @returns {Promise<{bytes:Uint8Array, seiten:number[], seitenzahl:number}|{fehler:string}>}
 */
export async function lageplanAuszug(pdfLib, planBytes, seiten) {
  const bytes = alsBytes(planBytes);
  if (!bytes || !bytes.length) return { fehler: F.DATEI_FEHLT };
  let quelle;
  try { quelle = await pdfLib.PDFDocument.load(bytes, { updateMetadata: false }); } catch { return { fehler: F.UNLESBAR }; }
  const seitenzahl = quelle.getPageCount();
  const wahl = [...new Set((seiten || []).filter((n) => Number.isInteger(n) && n >= 1 && n <= seitenzahl))].sort((a, b) => a - b);
  if (!wahl.length) return { fehler: F.SEITE_FEHLT };
  try {
    const doc = await pdfLib.PDFDocument.create();
    const kopien = await doc.copyPages(quelle, wahl.map((n) => n - 1));
    for (let n = 1; n <= seitenzahl; n += 1) {
      const i = wahl.indexOf(n);
      if (i >= 0) doc.addPage(kopien[i]);
      else { const { width, height } = quelle.getPage(n - 1).getSize(); doc.addPage([width, height]); }
    }
    return { bytes: await doc.save(), seiten: wahl, seitenzahl };
  } catch { return { fehler: F.UNLESBAR }; }
}

/** Les portes du magasin de fichiers, chargées à la demande. */
export async function lageplanTueren() {
  const dateien = await import("../../lib/files.js");
  return { saveFile: dateien.saveFile, getFileStand: dateien.getFileStand, dateiEntfernen: dateien.dateiEntfernen };
}

/**
 * Garde la page du Lageplan. Rend le renvoi à poser dans le dossier (dossier.js `lageplanDateiSetzen`).
 * @returns {Promise<{zeiger:{dateiId:string, sha256:string|null, seiten:number[], seitenzahl:number, groesse:number, name:string, zeit:string}}|{fehler:string}>}
 */
export async function lageplanBehalten({ pdfLib, planBytes, dossier, seiten, zeit = new Date().toISOString() } = {}, tueren = null) {
  if (!dossier || !dossier.id) return { fehler: F.DATEI_FEHLT };
  const auszug = await lageplanAuszug(pdfLib, planBytes, seiten);
  if (auszug.fehler) return auszug;
  const data = pdfDatenUrl(auszug.bytes);
  if (data.length > DATEI_DATA_URL_MAX) return { fehler: F.ZU_GROSS, groesse: auszug.bytes.length };
  const name = `Lageplan ${dossier.nummer || ""}.pdf`.replace(/\s+/g, " ").trim();
  const dateiId = lageplanDateiId(dossier.id);
  try {
    const t = tueren || await lageplanTueren();
    await t.saveFile(dateiId, { name, type: "application/pdf", size: auszug.bytes.length, data });
  } catch (e) { return { fehler: F.SPEICHER, grund: String((e && e.message) || e || "") }; }
  let sha256;
  try { sha256 = await sha256Hex(auszug.bytes); } catch { sha256 = null; }
  return { zeiger: { dateiId, sha256, seiten: auszug.seiten, seitenzahl: auszug.seitenzahl, groesse: auszug.bytes.length, name, zeit } };
}

/** Les octets de la page gardée. */
export async function lageplanHolen(zeiger, tueren = null) {
  if (!zeiger || !zeiger.dateiId) return { fehler: F.NICHT_DA };
  try {
    const t = tueren || await lageplanTueren();
    const { datei, stand } = await t.getFileStand(zeiger.dateiId);
    if (stand !== "da" || !datei || typeof datei.data !== "string") return { fehler: F.NICHT_DA };
    const b64 = datei.data.slice(datei.data.indexOf(",") + 1);
    const bin = globalThis.atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return { bytes, name: datei.name || zeiger.name || "Lageplan.pdf", seiten: zeiger.seiten || [], seitenzahl: zeiger.seitenzahl || 0 };
  } catch { return { fehler: F.NICHT_DA }; }
}

/** Retire le fichier gardé d'un dossier (« Entfernen », suppression du dossier). Ne lève jamais. */
export async function lageplanVergessen(dossierId, tueren = null) {
  if (!dossierId) return { entfernt: false };
  try {
    const t = tueren || await lageplanTueren();
    const { stand } = await t.getFileStand(lageplanDateiId(dossierId));
    if (stand !== "da") return { entfernt: false };
    await t.dateiEntfernen(lageplanDateiId(dossierId));
    return { entfernt: true };
  } catch { return { entfernt: false }; }
}
