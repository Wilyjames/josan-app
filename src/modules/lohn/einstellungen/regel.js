// ============================================================
//  LOHN-EINSTELLUNGEN · Tranche 1 — DIE REGEL (rein, ohne Speicher).
//  · welcher Wert gilt an einem Tag (letzte Version mit « gültig ab » ≤ Monat,
//    sonst der Standard des Codes) ;
//  · eine neue Version prüfen (Monat, Grund, Grenzen, geschlossene Monate) ;
//  · die Vorschau : zwei Ergebnisse von berechneLohnMonat vergleichen.
//  Eine Version wird NIE überschrieben : zurück = eine neue Version mit dem
//  alten Wert.
// ============================================================
import { eintragFuer } from "./katalog.js"; import { heuteIso } from "../../../lib/dates.js";

export const FEHLER = Object.freeze({
  UNBEKANNT: "Unbekannte Einstellung",
  NICHT_EINSTELLBAR: "Diese Einstellung ist hier nicht einstellbar",
  MONAT: "„Gültig ab“ braucht einen Monat (JJJJ-MM)",
  GRUND: "Ein Grund ist Pflicht",
  WERT: "Ungültiger Wert",
  UNTER: "Wert unter der Untergrenze",
  UEBER: "Wert über der Obergrenze",
  GESCHLOSSEN: "Der Monat ist geschlossen",
  VOR_OFFEN: "„Gültig ab“ liegt vor dem ersten offenen Monat",
  GLEICH: "Der Wert gilt in diesem Monat schon",
  BESTAETIGUNG: "Bitte bestätigen, dass die Änderung gelesen und gewollt ist",   // P1 P49 (14.11) : Stichtage, Bundesland, Minijob-Grenze, Hinweisgrenzen (Entscheidungen 2, 5, 7)
});

export const monatOk = (m) => typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const monatVon = (datum) => (typeof datum === "string" && /^\d{4}-\d{2}/.test(datum) ? datum.slice(0, 7) : null);
const liste = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);

/** Die gültige Version eines Schlüssels am Datum (JJJJ-MM oder JJJJ-MM-TT), oder null. */
export function versionAm(versionen, schluessel, datum) {
  const m = monatVon(datum);
  if (!m) return null;
  let best = null;
  for (const v of liste(versionen)) {
    if (v.schluessel !== schluessel || !monatOk(v.gueltigAb) || v.gueltigAb > m) continue;
    if (!best || v.gueltigAb > best.gueltigAb || (v.gueltigAb === best.gueltigAb && String(v.ts) > String(best.ts))) best = v;
  }
  return best;
}

/** Der Standard am Datum : das Gesetz kann sich ändern (`wertAm`), sonst der eine Wert des Codes. */
const standardAm = (e, datum) => (!e ? undefined : typeof e.wertAm === "function" ? e.wertAm(datum) : e.wert);

/** Der Wert am Datum : die Version, sonst der Standard des Codes (Katalog). */
export function einstellungAm(versionen, schluessel, datum) {
  const e = eintragFuer(schluessel);
  const v = versionAm(versionen, schluessel, datum);
  return v ? v.wert : standardAm(e, datum);
}

/** Der Verlauf eines Schlüssels : neueste zuerst. */
export function verlaufVon(versionen, schluessel) {
  return liste(versionen).filter((v) => v.schluessel === schluessel)
    .sort((a, b) => (a.gueltigAb === b.gueltigAb ? String(b.ts).localeCompare(String(a.ts)) : b.gueltigAb.localeCompare(a.gueltigAb)));
}

/** Den eingegebenen Wert nach Typ lesen : `{ wert }` oder `{ fehler }`. */
export function wertLesen(eintrag, roh) {
  if (eintrag.typ === "schalter") {
    if (roh === true || roh === "an" || roh === "true") return { wert: true };
    if (roh === false || roh === "aus" || roh === "false") return { wert: false };
    return { fehler: FEHLER.WERT };
  }
  if (eintrag.typ === "datum") {   // P1 P49 (14.11) : ein Stichtag JJJJ-MM-TT
    const d = String(roh ?? "").trim();
    return /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d) ? { wert: d } : { fehler: FEHLER.WERT };
  }
  if (eintrag.typ === "liste") {   // P1 P49 (14.11) : ein Wert aus `optionen` (z. B. Bundesland)
    const w = String(roh ?? "").trim();
    return (eintrag.optionen || []).includes(w) ? { wert: w } : { fehler: FEHLER.WERT };
  }
  const n = typeof roh === "number" ? roh : Number(String(roh ?? "").trim().replace(",", "."));
  if (String(roh ?? "").trim() === "" || !Number.isFinite(n)) return { fehler: FEHLER.WERT };
  if (eintrag.typ === "minuten" && !Number.isInteger(n)) return { fehler: FEHLER.WERT };
  if (eintrag.min != null && n < eintrag.min) return { fehler: `${FEHLER.UNTER} (${eintrag.min})` };
  if (eintrag.max != null && n > eintrag.max) return { fehler: `${FEHLER.UEBER} (${eintrag.max})` };
  return { wert: Math.round(n * 100) / 100 };
}

/** Eine neue Version prüfen, OHNE Speicher. `abschluesse` = { "JJJJ-MM": { status } } ; `ersterOffen` = JJJJ-MM.
 *  Rend `{ version }` (ohne id/ts/akteur) oder `{ fehler: [..] }`. */
export function versionPruefen({ schluessel, wert, gueltigAb, grund, bestaetigt = false } = {}, { versionen = [], abschluesse = {}, ersterOffen = null, eintrag = undefined } = {}) {
  const fehler = [];
  const e = eintrag === undefined ? eintragFuer(schluessel) : eintrag;   // `eintrag` : nur für die Bänke (ein angebundener Probe-Eintrag)
  if (!e) return { fehler: [FEHLER.UNBEKANNT] };
  if (!e.angebunden) return { fehler: [FEHLER.NICHT_EINSTELLBAR] };
  if (!monatOk(gueltigAb)) fehler.push(FEHLER.MONAT);
  const g = String(grund ?? "").trim();
  if (!g) fehler.push(FEHLER.GRUND);
  const w = wertLesen(e, wert);
  if (w.fehler) fehler.push(w.fehler);
  if (e.bestaetigen && bestaetigt !== true) fehler.push(FEHLER.BESTAETIGUNG);
  if (monatOk(gueltigAb)) {
    if (ersterOffen && gueltigAb < ersterOffen) fehler.push(FEHLER.VOR_OFFEN);
    const zu = Object.keys(abschluesse || {}).filter((m) => m >= gueltigAb && abschluesse[m] && abschluesse[m].status === "geschlossen").sort()[0];
    if (zu) fehler.push(`${FEHLER.GESCHLOSSEN} (${zu})`);
    const v = versionAm(versionen, schluessel, gueltigAb);
    if (!w.fehler && Object.is(v ? v.wert : standardAm(e, gueltigAb), w.wert)) fehler.push(FEHLER.GLEICH);
  }
  return fehler.length ? { fehler } : { version: { schluessel, wert: w.wert, gueltigAb, grund: g } };
}

/** Append-only : die neue Liste ist die alte plus genau eine Version. Wahr, wenn `neu` das einhält. */
export function nurAngefuegt(alt, neu) {
  const a = liste(alt), n = liste(neu);
  if (n.length !== a.length + 1) return false;
  return a.every((v, i) => JSON.stringify(v) === JSON.stringify(n[i]));
}

/** Die Vorschau : zwei Ergebnisse von berechneLohnMonat (vorher / nachher) vergleichen.
 *  Rend { betroffen, summeDelta, jeLohnart: [{ lohnart, delta }], personen: [{ name, delta }] } — Beträge auf Cent. */
export function vorschauVergleich(vorher, nachher) {
  const cent = (x) => Math.round((+x || 0) * 100) / 100;
  const jeName = (res) => new Map(((res && res.rows) || []).map((r) => [r.name, r]));
  const a = jeName(vorher), b = jeName(nachher);
  const namen = [...new Set([...a.keys(), ...b.keys()])].sort((x, y) => String(x).localeCompare(String(y), "de"));
  const lohnarten = new Map();
  const add = (la, d) => { if (la == null || !d) return; lohnarten.set(la, cent((lohnarten.get(la) || 0) + d)); };
  const linien = (r) => {
    const m = new Map();
    if (!r) return m;
    for (const z of Object.values(r.zuschlaege || {})) if (z && z.lohnart != null) m.set(z.lohnart, (m.get(z.lohnart) || 0) + (+z.eur || 0));
    if (r.mindest) m.set(r.mindestLohnart ?? 1006, (m.get(r.mindestLohnart ?? 1006) || 0) + r.mindest);
    if (r.vma) m.set(r.vmaLohnart ?? 1005, (m.get(r.vmaLohnart ?? 1005) || 0) + r.vma);
    return m;
  };
  const personen = [];
  for (const n of namen) {
    const ra = a.get(n), rb = b.get(n);
    const d = cent((rb ? +rb.brutto || 0 : 0) - (ra ? +ra.brutto || 0 : 0));
    const la = linien(ra), lb = linien(rb);
    let linieGeaendert = false;
    for (const k of new Set([...la.keys(), ...lb.keys()])) { const dl = cent((lb.get(k) || 0) - (la.get(k) || 0)); if (dl) { add(k, dl); linieGeaendert = true; } }
    if (d || linieGeaendert) personen.push({ name: n, delta: d });
  }
  return {
    betroffen: personen.length,
    summeDelta: cent(personen.reduce((s, p) => s + p.delta, 0)),
    jeLohnart: [...lohnarten.entries()].sort((x, y) => x[0] - y[0]).map(([lohnart, delta]) => ({ lohnart, delta })),
    personen,
  };
}

const vormonat = (m) => { const [j, mo] = m.split("-").map(Number); return mo === 1 ? `${j - 1}-12` : `${j}-${String(mo - 1).padStart(2, "0")}`; };

/** Der erste offene Monat : vom laufenden Monat zurück, solange der Vormonat offen ist (höchstens 12). */
export function ersterOffenerMonat(abschluesse, heute = heuteIso().slice(0, 7)) {
  const zu = (m) => !!(abschluesse && abschluesse[m] && abschluesse[m].status === "geschlossen");
  let m = heute;
  if (zu(m)) return null;
  for (let i = 0; i < 12 && !zu(vormonat(m)); i++) m = vormonat(m);
  return m;
}
