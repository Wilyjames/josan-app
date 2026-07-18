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
export function tabelleBlock({ titel = "", kopf, zeilen, summe = null, ausrichtung = null, akzent = null }) {
  if (!Array.isArray(kopf) || !kopf.length) throw new Error("Tabelle braucht kopf[]");
  return {
    typ: "tabelle",
    titel: String(titel || ""),
    kopf: kopf.map(String),
    zeilen: (zeilen || []).map((z) => z.map((c) => (c == null ? "" : String(c)))),
    summe: summe ? summe.map((c) => (c == null ? "" : String(c))) : null,
    ausrichtung: ausrichtung || kopf.map((_, i) => (i === 0 ? "l" : "r")),
    akzent,
  };
}

/** Freitext / Hinweis-Block. */
export function textBlock(text, stil = "normal") {
  return { typ: "text", text: String(text || ""), stil };
}

/** Zählt die Datenzeilen aller Tabellen-Blöcke (für Tests/Sanity). */
export function dokumentZeilen(dok) {
  return (dok.bloecke || [])
    .filter((b) => b.typ === "tabelle")
    .reduce((s, b) => s + b.zeilen.length, 0);
}
