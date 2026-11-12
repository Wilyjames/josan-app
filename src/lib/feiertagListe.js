// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑤b — DIE FEIERTAGE, EINSTELLBAR (Lohn › Konditionen).
//
//  le propriétaire (Korrektur 09.11.2026) : « pas de Fronleichnam en dur — les Feiertage doivent être CONFIGURABLES dans
//  l'app : ajouter ou retirer un Feiertag, avec une date et un nom. Le FZ lit cette liste. Le calendrier actuel
//  (Hesse) sert de liste de départ : rien ne change à l'octet sans action. »
//
//  DIE LISTE GAB ES SCHON : `sd.zuschlaege.feiertage` (Stammdaten › Lohnsätze, KV) — `feiertageFuerJahr`
//  (lib/lohn.js) nimmt für ein Jahr die Daten der Liste, sobald die Liste EIN Datum dieses Jahres trägt, sonst
//  den Kalender (`deutscheFeiertage` : die neun bundesweiten + Fronleichnam ab dem Abgleich-Stichtag). Der FZ
//  (lohn.js#zuschlaegeFuer), der Nachweis und die Abwesenheiten lesen sie bereits — hier entsteht nur die
//  Bearbeitung, mit Namen :
//   · beim ERSTEN Eingriff in ein Jahr wird der Kalender dieses Jahres in die Liste geschrieben (die Startliste,
//     FEIERTAG_START_KALENDER) — dann der Tag hinzugefügt oder entfernt. Die übrigen Tage des Jahres bleiben.
//   · die Namen stehen in `sd.feiertagNamen` (« YYYY-MM-DD » → Name) ; ohne Eintrag : der Kalendername.
//   · der letzte Tag eines Jahres lässt sich nicht entfernen (sonst gälte wieder der ganze Kalender).
//  Ohne Eingriff : keine Zeile geschrieben, auf das Byte wie bisher. Keine SQL-Migration.
//  Schalter : FEIERTAG_LISTE_EINSTELLBAR (false = die Bearbeitung schreibt nichts, der Kalender bleibt).
// ============================================================
import { deutscheFeiertage, feiertageFuerJahr, ZUSCHLAG_DEF } from "./lohn.js";

export const FEIERTAG_LISTE_EINSTELLBAR = true;
export const FEIERTAG_START_KALENDER = true;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const echtesDatum = (s) => { if (!ISO.test(s)) return false; const d = new Date(s + "T00:00:00Z"); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
const sauber = (x) => String(x == null ? "" : x).trim();

function osternUtc(j) {
  const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return Date.UTC(j, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
/** Die Kalendernamen eines Jahres (« YYYY-MM-DD » → Name). */
export function feiertagKalenderNamen(jahr) {
  const j = Number(jahr); if (!Number.isInteger(j) || j < 1900 || j > 2200) return {};
  const T = 86400000, o = osternUtc(j), iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  return { [iso(Date.UTC(j, 0, 1))]: "Neujahr", [iso(o - 2 * T)]: "Karfreitag", [iso(o + T)]: "Ostermontag", [iso(Date.UTC(j, 4, 1))]: "Tag der Arbeit",
    [iso(o + 39 * T)]: "Christi Himmelfahrt", [iso(o + 50 * T)]: "Pfingstmontag", [iso(o + 60 * T)]: "Fronleichnam",
    [iso(Date.UTC(j, 9, 3))]: "Tag der Deutschen Einheit", [iso(Date.UTC(j, 11, 25))]: "1. Weihnachtstag", [iso(Date.UTC(j, 11, 26))]: "2. Weihnachtstag" };
}
/** Die gespeicherte Liste (wie lohn.js sie liest : `sd.zuschlaege`, sonst der Standard). */
export function feiertagListeRoh(sd) {
  const Z = (sd && sd.zuschlaege) || ZUSCHLAG_DEF;
  return (Array.isArray(Z.feiertage) ? Z.feiertage : []).map(sauber).filter(Boolean);
}
/** Die Tage eines Jahres, wie der FZ sie sieht, mit Namen ; `eigen` : die Liste trägt dieses Jahr selbst. */
export function feiertageJahr(sd, jahr) {
  const j = Number(jahr), p = `${String(j).padStart(4, "0")}-`;
  const roh = feiertagListeRoh(sd);
  const namen = feiertagKalenderNamen(j), eigeneNamen = (sd && sd.feiertagNamen) || {};
  const tage = [...new Set(feiertageFuerJahr(roh, j, sd).filter((d) => d.startsWith(p)))].sort();
  // audit 10.11.2026 · Lohn m7 : la liste de la maison (ZUSCHLAG_DEF.feiertage, telle que 2026 a été payé) n'est pas
  // une « eigene Liste » : seule une liste qui S'EN ÉCARTE l'est. Avant, 2026 portait la puce sans aucune action.
  const imJahr = (l) => (l || []).filter((d) => String(d).startsWith(p)).sort().join("|");
  return { eigen: roh.some((d) => d.startsWith(p)) && imJahr(roh) !== imJahr(ZUSCHLAG_DEF.feiertage), tage: tage.map((datum) => ({ datum, name: sauber(eigeneNamen[datum]) || namen[datum] || "" })) };
}
function schreiben(sd, liste, namen) {
  const Z = (sd && sd.zuschlaege) || ZUSCHLAG_DEF;
  const neu = { ...(sd || {}), zuschlaege: { ...Z, feiertage: [...new Set(liste)].sort() } };
  if (Object.keys(namen).length) neu.feiertagNamen = namen; else delete neu.feiertagNamen;
  return neu;
}
function startliste(sd, jahr) {
  const roh = feiertagListeRoh(sd);
  return FEIERTAG_START_KALENDER ? feiertageFuerJahr(roh, jahr, sd) : roh;
}
/** Fügt einen Feiertag hinzu → { sd } oder { fehler }. */
export function feiertagHinzufuegen(sd, datum, name = "") {
  const d = sauber(datum), n = sauber(name).slice(0, 60);
  if (!echtesDatum(d)) return { fehler: "Bitte ein gültiges Datum (TT.MM.JJJJ) wählen" };
  if (!FEIERTAG_LISTE_EINSTELLBAR) return { sd };
  const j = Number(d.slice(0, 4));
  if (feiertageJahr(sd, j).tage.some((t) => t.datum === d)) return { fehler: "Dieser Tag ist schon ein Feiertag" };
  const namen = { ...((sd && sd.feiertagNamen) || {}) };
  if (n && n !== feiertagKalenderNamen(j)[d]) namen[d] = n; else delete namen[d];
  return { sd: schreiben(sd, [...startliste(sd, j), d], namen) };
}
/** Entfernt einen Feiertag → { sd } oder { fehler }. */
export function feiertagEntfernen(sd, datum) {
  const d = sauber(datum);
  if (!echtesDatum(d)) return { fehler: "Kein gültiges Datum" };
  if (!FEIERTAG_LISTE_EINSTELLBAR) return { sd };
  const j = Number(d.slice(0, 4)), p = `${d.slice(0, 4)}-`;
  const basis = startliste(sd, j);
  if (!basis.includes(d)) return { fehler: "Dieser Tag ist kein Feiertag" };
  const rest = basis.filter((x) => x !== d);
  if (!rest.some((x) => x.startsWith(p))) return { fehler: "Ein Jahr behält mindestens einen Feiertag" };
  const namen = { ...((sd && sd.feiertagNamen) || {}) }; delete namen[d];
  return { sd: schreiben(sd, rest, namen) };
}
/** Der Kalender eines Jahres ohne die Liste (für « Zurück zum Kalender » und die Anzeige). */
export const feiertagKalender = (jahr, sd) => deutscheFeiertage(jahr, sd);
/** « Zurück zum Kalender » : die Daten (und Namen) eines Jahres aus der Liste — das Jahr rechnet wieder nach dem Kalender. */
export function feiertagJahrZuruecksetzen(sd, jahr) {
  const p = `${String(Number(jahr)).padStart(4, "0")}-`;
  const roh = feiertagListeRoh(sd);
  if (!roh.some((d) => d.startsWith(p))) return { sd };
  const namen = Object.fromEntries(Object.entries((sd && sd.feiertagNamen) || {}).filter(([d]) => !d.startsWith(p)));
  return { sd: schreiben(sd, roh.filter((d) => !d.startsWith(p)), namen) };
}
