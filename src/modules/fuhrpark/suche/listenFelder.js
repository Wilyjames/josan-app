// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE (lot 2) — OÙ CHERCHE LE FILTRE DE
//  CHAQUE ÉCRAN. Les mêmes champs que la recherche du module (quellen.js),
//  ligne par ligne : un écran ne filtre pas autrement que la recherche ne
//  trouve. `k` = { mitarbeiter, fahrzeuge, dokumente } (ce que l'écran a déjà).
// ============================================================
import { tt } from "../../../i18n.js";
import { statusInfo, ereignisTypLabel, kfzKostenArtLabel } from "../logic.js";

const TYP_WORT = { auto: "Auto", bus: "Bus" };
const maName = (k, id) => (id && ((k && k.mitarbeiter) || []).find((m) => m && m.id === id)?.name) || "";
const fzVon = (k, id) => (id && ((k && k.fahrzeuge) || []).find((f) => f && f.id === id)) || null;
const fzText = (f) => (f ? [f.kennzeichen, f.name] : []);

/** Fahrzeugliste, Zuordnung, Übergabe je Fahrzeug, ADAC, Fahrten : le véhicule. */
export function fahrzeugFelder(f, k) {
  if (!f) return [];
  return [f.kennzeichen, f.name, f.modell, f.marke, TYP_WORT[f.typ], tt(statusInfo(f.status).label), f.notiz,
    f.versicherungsnummer, f.adacNummer, maName(k, f.mitarbeiterId)];
}

/** Fahrzeugpostfach : le véhicule et les titres de SES pièces. */
export function postfachFelder(f, k) {
  const doks = ((k && k.dokumente) || []).filter((d) => d && d.fahrzeugId === f.id);
  return [...fahrzeugFelder(f, k), ...doks.flatMap((d) => [d.titel, d.dateiName, d.maName])];
}

export function ereignisFelder(e, k) {
  return [e.beschreibung, ereignisTypLabel(e.typ), e.kennzeichen, ...fzText(fzVon(k, e.fahrzeugId)), e.maName];
}

export function protokollFelder(p, k) {
  return [p.kennzeichen, ...fzText(fzVon(k, p.fahrzeugId)), p.maName, p.art === "uebernahme" ? "Übernahme" : "Rückgabe", p.ort];
}

export function fuehrerscheinFelder(m, k) {
  const fs = ((k && k.fuehrerscheine) || {})[m.id];
  return [m.name, fs && fs.nummer, fs && fs.klasse];
}

export function versicherungFelder(v, k) {
  return [v.versicherungsnummer, v.kennzeichen, ...fzText(fzVon(k, v.fahrzeugId)), v.versicherer, v.status];
}

export function kostenFelder(p, k) {
  return [p.bezeichnung, tt(kfzKostenArtLabel(p.art)), p.kennzeichen, ...fzText(fzVon(k, p.fahrzeugId)), p.belegNr, p.rechnungsnummer];
}

/** Fahrten je Fahrzeug : `{ fahrzeug, fahrten }` — le véhicule et les noms des conducteurs. */
export function fahrtenFelder(x, k) {
  return [...fahrzeugFelder(x.fahrzeug, k), ...(x.fahrten || []).flatMap((fa) => [fa.name, fa.von, fa.nach, fa.zweck])];
}
