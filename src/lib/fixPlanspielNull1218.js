// ============================================================
//  QUELLEN · 19.12.2026 — « nicht gelesen » au lieu de 0 dans les intérieurs du Planspiel (clé fix:planspiel_null_1218, AUS).
//  Relevé QUELLEN (intérieur rendu sans aucune source) : la vue générique (lesen/innen/ansicht/InnenAnsicht.jsx) écrivait
//  « 0 Objekte » / « Objekte 0 » et « Signale 0 », le Wochenplan « niemand gesperrt », alors que la source n'était pas lue.
//  Règle (COORD 19.12 00:43Z) : source non lue → « nicht gelesen » ; liste LUE et vide → 0 / « niemand » (inchangé).
//   · Objekte : liste vide ET le lecteur a déclaré une source non lue (modell.nichtGelesen, hors « signale »).
//   · Signale : liste vide ET aucune source de signaux (signale, meldungen, live) n'est « gelesen » dans stand.quellen
//     (un lecteur sans source de signaux — Mitarbeiter, Zwilling — n'a pas lu de signaux : 0 serait inventé).
//   · Abläufe laufen : aucun en cours ET une source déclarée non lue (même règle que les objets).
//   · Gesperrt : stand.quellen.sperren n'est pas « gelesen ».
//  AUS (ou clé illisible) : chaque fonction rend null → la vue écrit ce qu'elle écrivait.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const FIX_PLANSPIEL_NULL_SCHALTER = "fix:planspiel_null_1218";
export const NG = "nicht gelesen";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const an = (f) => { try { return f(FIX_PLANSPIEL_NULL_SCHALTER) === true; } catch { return false; } };
const ngIds = (I) => (Array.isArray(I && I.nichtGelesen) ? I.nichtGelesen : []).map((x) => (istObj(x) ? String(x.id || "") : String(x || ""))).filter(Boolean);
const quelle = (I, n) => (istObj(I) && istObj(I.stand) && istObj(I.stand.quellen) ? I.stand.quellen[n] : undefined);

/** « nicht gelesen » si la liste des objets est vide parce qu'une source n'a pas été lue ; sinon null. */
export function objekteNichtGelesen(I, objekte, { schalter = schalterAn } = {}) {
  if (!an(schalter) || (Array.isArray(objekte) && objekte.length > 0)) return null;
  return ngIds(I).some((id) => id !== "signale") ? NG : null;
}

/** « nicht gelesen » si aucun Ablauf ne court parce qu'une source n'a pas été lue (même règle que les objets) ; sinon null. */
export function laufendNichtGelesen(I, laufend, o = {}) { return objekteNichtGelesen(I, laufend, o); }

/** « nicht gelesen » si la liste des signaux est vide et que leur source n'est pas lue ; sinon null. */
export function signaleNichtGelesen(I, signale, { schalter = schalterAn } = {}) {
  if (!an(schalter) || (Array.isArray(signale) && signale.length > 0) || typeof (I && I.signale) === "string") return null;
  return SIGNAL_QUELLEN.some((n) => quelle(I, n) === "gelesen") ? null : NG;
}
/** Les sources d'où un lecteur tire ses signaux (la file de la Lage, les Meldungen de la Glocke, le Zwilling en direct). */
export const SIGNAL_QUELLEN = Object.freeze(["signale", "meldungen", "live"]);

/** « nicht gelesen » si la liste des personnes gesperrt n'a pas été lue ; sinon null. */
export function sperrenNichtGelesen(I, { schalter = schalterAn } = {}) {
  if (!an(schalter)) return null;
  const q = quelle(I, "sperren");
  return q !== undefined && q !== "gelesen" ? NG : null;
}
