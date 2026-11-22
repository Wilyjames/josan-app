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
import { clean, namensSchluessel } from "../../lib/format.js";
import { lohnGruppeMaIdAn, fichenMitNamen } from "./lohnGruppeMaId.js";   // M3.w10b · lohn:gruppe_maid_1122

export const DOPPELZEILE_SCHALTER = "lohn:doppelzeile_einmal_1117";
export function doppelzeileEinmalAn() { return lohnEntscheidAn(DOPPELZEILE_SCHALTER); }

const KASTEN = /^(.+_\d+_\d+)_(\d+)$/;   // Einsatz-id des Plans : `${weekTag}_${bi}_${d}_${pi}` (lib/woche.js#weekEinsaetze)

/** Die Zweitzeilen : Map `id → id der ersten Zeile` (kleinste Personenzeile desselben Kastens und Tages).
 *  `zaehlt(e)` : nur Einsätze, die die Paie überhaupt zählt, treten an. AUS : leere Map. */
export function doppelzeilenVon(einsaetze, zaehlt = null, sd = null) {
  const out = new Map();
  if (!doppelzeileEinmalAn()) return out;
  const erste = new Map(), fiche = ficheSchluessel(einsaetze, zaehlt, sd);
  for (const e of einsaetze || []) {
    const m = e && e.name && typeof e.id === "string" ? KASTEN.exec(e.id) : null;
    if (!m || (zaehlt && !zaehlt(e))) continue;
    const f = fiche ? fiche(e, m[1]) : "";
    if (f === null) continue;   // lohn:gruppe_maid_1122 AN : cellule sans maId au nom partagé — ni Zweitzeile, ni première ligne
    const k = namensSchluessel(e.name) + "|" + m[1] + f, pi = +m[2], alt = erste.get(k);
    if (!alt) { erste.set(k, { id: e.id, pi }); continue; }
    if (pi < alt.pi) { out.set(alt.id, e.id); for (const [z, ziel] of out) if (ziel === alt.id) out.set(z, e.id); erste.set(k, { id: e.id, pi }); }
    else if (e.id !== alt.id) out.set(e.id, alt.id);
  }
  return out;
}

// ============================================================
//  22.11.2026 · M3.w10b (ARGENT) — lohn:gruppe_maid_1122. La clé « nom|Kasten » était prise AVANT le regroupement par
//  fiche : deux homonymes (deux fiches) dans le même Kasten le même jour → le 2e passait pour une Zweitzeile, non payé.
//  AN, et SEULEMENT pour un nom partagé (plusieurs maId dans ce Kasten, ou plusieurs fiches dans `sd` si donné) :
//  la clé reçoit le maId de la cellule ; une cellule sans maId n'est ni Zweitzeile ni première ligne d'un autre
//  (`doppelzeilenUngeklaert` la signale). AUS, ou nom d'une seule fiche : suffixe "" — la clé d'aujourd'hui, à l'octet.
// ============================================================
function ficheSchluessel(einsaetze, zaehlt, sd) {
  if (!lohnGruppeMaIdAn()) return null;
  const ids = new Map(), geteilt = new Map();
  for (const e of einsaetze || []) {
    const m = e && e.name && typeof e.id === "string" ? KASTEN.exec(e.id) : null;
    if (!m || (zaehlt && !zaehlt(e))) continue;
    const g = namensSchluessel(e.name) + "|" + m[1], id = clean(e.maId);
    if (!ids.has(g)) ids.set(g, new Set());
    if (id) ids.get(g).add(id);
  }
  const istGeteilt = (name, g) => {
    if (ids.get(g).size > 1) return true;
    if (!sd) return false;
    const k = namensSchluessel(name);
    if (!geteilt.has(k)) geteilt.set(k, fichenMitNamen(sd, name).length > 1);
    return geteilt.get(k);
  };
  return (e, kasten) => {
    const g = namensSchluessel(e.name) + "|" + kasten;
    if (!istGeteilt(e.name, g)) return "";
    const id = clean(e.maId);
    return id ? "|#" + id : null;
  };
}

/** lohn:gruppe_maid_1122 (AN) : les ids des cellules sans maId au nom partagé, que `doppelzeilenVon` laisse de côté
 *  (jamais attribuées à un homonyme deviné). AUS (l'un ou l'autre interrupteur) : []. */
export function doppelzeilenUngeklaert(einsaetze, zaehlt = null, sd = null) {
  if (!doppelzeileEinmalAn()) return [];
  const fiche = ficheSchluessel(einsaetze, zaehlt, sd);
  if (!fiche) return [];
  const out = [];
  for (const e of einsaetze || []) {
    const m = e && e.name && typeof e.id === "string" ? KASTEN.exec(e.id) : null;
    if (!m || (zaehlt && !zaehlt(e))) continue;
    if (fiche(e, m[1]) === null) out.push(e.id);
  }
  return out;
}

/** Eine Liste ohne ihre Zweitzeilen (Druck « Lohnabrechnung », legacy/App.jsx) ; AUS oder keine Zweitzeile : DIESELBE Liste. */
export function ohneDoppelzeilen(liste) {
  const d = doppelzeilenVon(liste);
  return d.size ? liste.filter((e) => !d.has(e.id)) : liste;
}
