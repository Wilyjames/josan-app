// ============================================================
//  HOTFIX 10.12 (ordre de la propriétaire) — START ≠ WOHNADRESSE : UN GRUND.
//
//  « si le startpunkt du mitarbeiter est différent de son adresse de
//  résidence lors d'une Anfrage, il doit mettre un Grund : pourquoi l'adresse
//  diffère. Il doit pouvoir choisir s'il est dans une Unterkunft ou Sonstiges
//  (et alors il met le Grund) — et tout ça doit être visible dans le LN
//  manager. »
//
//  Wohnadresse = `me.start` du profil (« Startpunkt / Adresse », MEINE DATEN).
//  Sans Wohnadresse au profil, rien à comparer : aucune exigence.
//  La demande porte `startAbweichung: { art, grund }` (KV state:fuelreq, qui
//  porte la vérité — aucune migration). Clé `kraftstoff:start_abweichung_grund_1210` ;
//  AUS = avant (aucun choix demandé, rien d'affiché).
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const START_ABWEICHUNG_SCHALTER = "kraftstoff:start_abweichung_grund_1210";
export function startAbweichungAn() {
  try { return schalterAn(START_ABWEICHUNG_SCHALTER) === true; } catch { return false; }
}

export const START_ABWEICHUNG_ARTEN = [
  { id: "unterkunft", label: "Unterkunft" },
  { id: "sonstiges", label: "Sonstiges" },
];

/** Forme comparable d'une adresse : casse, ß, « Straße/Str. », ponctuation, espaces. */
export function adresseVergleich(s) {
  return clean(s).toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/strasse\b|str\./g, "str")
    .replace(/[^a-z0-9äöü]+/g, "");
}

/** Le départ saisi diffère-t-il de la Wohnadresse du profil ? */
export function startWeichtAb(startAdresse, wohnadresse) {
  const w = adresseVergleich(wohnadresse), s = adresseVergleich(startAdresse);
  return !!(w && s && w !== s);
}

/** Phrase de refus de l'étape ② (ou null). `an` injectable pour les bancs. */
export function startAbweichungFehler(entwurf, wohnadresse, an = startAbweichungAn()) {
  if (!an) return null;
  const e = entwurf || {};
  if (!startWeichtAb(e.startAdresse, wohnadresse)) return null;
  const sa = e.startAbweichung || {};
  if (sa.art !== "unterkunft" && sa.art !== "sonstiges")
    return "Start weicht von deiner Wohnadresse ab: bitte wählen — Unterkunft oder Sonstiges";
  if (sa.art === "sonstiges" && !clean(sa.grund))
    return "Sonstiges: bitte den Grund angeben, warum der Start von deiner Wohnadresse abweicht";
  return null;
}

/** Ce que la demande ENVOYÉE porte (null si le départ = Wohnadresse ou clé AUS). */
export function startAbweichungFuerAnfrage(entwurf, wohnadresse, an = startAbweichungAn()) {
  if (!an) return null;
  const e = entwurf || {};
  if (!startWeichtAb(e.startAdresse, wohnadresse)) return null;
  const sa = e.startAbweichung || {};
  if (sa.art !== "unterkunft" && sa.art !== "sonstiges") return null;
  return { art: sa.art, grund: clean(sa.grund) || null, wohnadresse: clean(wohnadresse) };
}

/** Texte lisible pour Leitstand / LN-Manager : « Unterkunft » · « Sonstiges: … » · "". */
export function startAbweichungText(anfrage, an = startAbweichungAn()) {
  if (!an) return "";
  const sa = anfrage && anfrage.startAbweichung;
  if (!sa || !sa.art) return "";
  const art = sa.art === "unterkunft" ? "Unterkunft" : "Sonstiges";
  return clean(sa.grund) ? `${art}: ${clean(sa.grund)}` : art;
}
