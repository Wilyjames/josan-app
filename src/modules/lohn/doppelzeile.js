// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los C2 — EINE PERSON, EINE SCHICHT, ZWEI ZEILEN : EINMAL BEZAHLT.
//  Dieselbe Person steht am selben Tag auf zwei Zeilen desselben Kastens (zwei Funktionen). Die Zeiterfassung
//  macht daraus EINE Zeile (zeitbefund/adapter.js, Klausel 311 : « die erste Zeile gilt ») ; die Paie zählte
//  BEIDE Einsätze. Entscheid (M6, 17.11.) : einmal bezahlen — die erste Zeile gilt, wie in der Zeiterfassung —
//  und der Prüfassistent meldet die Doppelerfassung weiter (« doppelte_stunden »).
//  Schalter lohn:doppelzeile_einmal_1117 (app_config.read_from = "an") ; AUS = die Rechnung von heute.
//  Rein : keine Lesung, kein Schreiben.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { namensSchluessel } from "../../lib/format.js";

export const DOPPELZEILE_SCHALTER = "lohn:doppelzeile_einmal_1117";
export function doppelzeileEinmalAn() { return lohnEntscheidAn(DOPPELZEILE_SCHALTER); }

const KASTEN = /^(.+_\d+_\d+)_(\d+)$/;   // Einsatz-id des Plans : `${weekTag}_${bi}_${d}_${pi}` (lib/woche.js#weekEinsaetze)

/** Die Zweitzeilen : Map `id → id der ersten Zeile` (kleinste Personenzeile desselben Kastens und Tages).
 *  `zaehlt(e)` : nur Einsätze, die die Paie überhaupt zählt, treten an. AUS : leere Map. */
export function doppelzeilenVon(einsaetze, zaehlt = null) {
  const out = new Map();
  if (!doppelzeileEinmalAn()) return out;
  const erste = new Map();
  for (const e of einsaetze || []) {
    const m = e && e.name && typeof e.id === "string" ? KASTEN.exec(e.id) : null;
    if (!m || (zaehlt && !zaehlt(e))) continue;
    const k = namensSchluessel(e.name) + "|" + m[1], pi = +m[2], alt = erste.get(k);
    if (!alt) { erste.set(k, { id: e.id, pi }); continue; }
    if (pi < alt.pi) { out.set(alt.id, e.id); for (const [z, ziel] of out) if (ziel === alt.id) out.set(z, e.id); erste.set(k, { id: e.id, pi }); }
    else if (e.id !== alt.id) out.set(e.id, alt.id);
  }
  return out;
}

/** Eine Liste ohne ihre Zweitzeilen (Druck « Lohnabrechnung », legacy/App.jsx) ; AUS oder keine Zweitzeile : DIESELBE Liste. */
export function ohneDoppelzeilen(liste) {
  const d = doppelzeilenVon(liste);
  return d.size ? liste.filter((e) => !d.has(e.id)) : liste;
}
