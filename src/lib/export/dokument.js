// ============================================================
//  Josan-Export — Dokument-Modell (REINE Funktionen, ohne I/O).
//
//  Ein „Dokument" ist eine serialisierbare Beschreibung eines Premium-
//  Exports (Kopf, Meta, Blöcke). Der PDF-Motor (pdf.js) rendert dieses
//  Modell; die Domänen-Module (Lohn, Kraftstoff, Statistik …) bauen es.
//  So bleibt der Aufbau testbar (Node, kein Canvas) — Anforderung P7 :
//  « génération sans erreur, présence en-tête ».
//
//  Blocktypen :
//   · { typ:"kpis",    kpis:[{label, wert, sub, farbe}] }
//   · { typ:"tabelle", titel?, kopf:[…], zeilen:[[…]], summe?:[…],
//                        ausrichtung?:["l"|"r"|"c", …], akzent?:hex }
//   · { typ:"text",    text, stil?:"hinweis"|"normal" }
//   · { typ:"abschnitt", titel, ebene:1|2|3, untertitel?, anker? }   (12.09.2026)
//   · { typ:"absatz",  text }                                        (12.09.2026)
//
//  12.09.2026 — LE LIVRE DE BORD (Wortlaut 195, concept KONZEPT-DOKUMENTATION-
//  2026-09-12 §9) demande deux blocs de plus : un TITRE DE SECTION (le chantier,
//  le véhicule, l'article, l'homme : le document se lit objet par objet) et un
//  PARAGRAPHE narratif (« 14:10, X hat die Schicht an Y vergeben »). Le PDF les
//  dessine, la feuille à l'écran les rend avec une ancre pour naviguer.
// ============================================================
import { FIRMA, exJetzt } from "./brand.js";

/** Baut das Dokument-Grundgerüst mit Marken-Kopf (immer vorhanden). */
export function neuesDokument({ titel, untertitel = "", meta = [], bloecke = [], querformat = false, dateiname }) {
  if (!titel) throw new Error("Dokument braucht einen Titel");
  return {
    marke: FIRMA.name,          // Präsenz des Kopfes — von Tests geprüft
    claim: FIRMA.claim,
    titel: String(titel),
    untertitel: String(untertitel || ""),
    erstelltAm: exJetzt(),
    meta: (meta || []).filter(Boolean).map(([k, v]) => [String(k), String(v == null ? "" : v)]),
    bloecke: (bloecke || []).filter(Boolean),
    querformat: !!querformat,
    dateiname: dateiname || null,
  };
}

/** KPI-Karten-Block (oben, Kennzahlen). */
export function kpiBlock(kpis) {
  return { typ: "kpis", kpis: (kpis || []).filter(Boolean) };
}

/** Tabellen-Block. `ausrichtung` je Spalte (l/r/c). `summe` = Fußzeile. */
export function tabelleBlock({ titel = "", kopf, zeilen, summe = null, ausrichtung = null, akzent = null, zeilenHoehe = null }) {
  if (!Array.isArray(kopf) || !kopf.length) throw new Error("Tabelle braucht kopf[]");
  return {
    typ: "tabelle",
    titel: String(titel || ""),
    kopf: kopf.map(String),
    zeilen: (zeilen || []).map((z) => z.map((c) => (c == null ? "" : String(c)))),
    summe: summe ? summe.map((c) => (c == null ? "" : String(c))) : null,
    ausrichtung: ausrichtung || kopf.map((_, i) => (i === 0 ? "l" : "r")),
    akzent, ...(zeilenHoehe ? { zeilenHoehe } : {}),
  };
}

/** Freitext / Hinweis-Block. */
export function textBlock(text, stil = "normal") {
  return { typ: "text", text: String(text || ""), stil };
}

/** Titre de section (12.09.2026) — `ebene` 1 = l'objet (chantier, véhicule…),
 *  2 = le jour ou la sous-partie, 3 = un détail. `anker` sert à la navigation
 *  sur la feuille à l'écran ; le PDF l'ignore. */
export function abschnittBlock({ titel, ebene = 1, untertitel = "", anker = "" } = {}) {
  if (!titel) throw new Error("Abschnitt braucht einen Titel");
  return { typ: "abschnitt", titel: String(titel), ebene: [1, 2, 3].includes(ebene) ? ebene : 1,
    untertitel: String(untertitel || ""), anker: String(anker || "") };
}

/** Paragraphe narratif (12.09.2026) — une phrase du livre, jamais une table. */
export function absatzBlock(text) {
  return { typ: "absatz", text: String(text || "") };
}

/** 12.09.2026, décision ⑭ — LES PETITES IMAGES DANS LE PDF, SUR OPTION.
 *  Un Tankbeleg photographié, une photo de remise : le lecteur les voit dans
 *  la pièce même, sous la table des Anlagen, chacune nommée et datée. Les
 *  grosses images restent dans le ZIP : une documentation n'est pas un album.
 *  @param bilder [{ datenUrl, name, untertitel }]
 */
export function bilderBlock({ titel = "", bilder = [], spalten = 3 } = {}) {
  const liste = (bilder || []).filter((b) => b && b.datenUrl);
  return { typ: "bilder", titel: String(titel || ""), spalten: [2, 3, 4].includes(spalten) ? spalten : 3,
    bilder: liste.map((b) => ({ datenUrl: String(b.datenUrl), name: String(b.name || ""), untertitel: String(b.untertitel || "") })) };
}

/** Les titres de section d'un document, dans l'ordre — le sommaire de la feuille. */
export function dokumentAbschnitte(dok) {
  return ((dok && dok.bloecke) || []).filter((b) => b && b.typ === "abschnitt")
    .map((b, i) => ({ titel: b.titel, ebene: b.ebene, anker: b.anker || `abschnitt-${i}` }));
}

/** Zählt die Datenzeilen aller Tabellen-Blöcke (für Tests/Sanity). */
export function dokumentZeilen(dok) {
  return (dok.bloecke || [])
    .filter((b) => b.typ === "tabelle")
    .reduce((s, b) => s + b.zeilen.length, 0);
}
